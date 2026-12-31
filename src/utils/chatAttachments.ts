import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { db, logFirestoreError, OperationType, storage } from '../firebase';
import type { ChatAttachmentKind, ChatMessage, ChatMessageAttachment } from '../types';

export const MAX_STORAGE_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_STORAGE_FILE_BYTES = 20 * 1024 * 1024; // 20 MB
export const MAX_STORAGE_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_FIRESTORE_FALLBACK_BYTES = 340 * 1024; // 340 KB (strict rule cap: 350,000)
export const MAX_FIRESTORE_DATAURL_LEN = 475_000; // Strict rule cap: 480,000

const FIRESTORE_ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/webp',
  'image/png',
  'application/pdf',
  'text/plain',
]);

// Caches unavailable Storage status per session to avoid repeated 404 delays; resets on page reload.
let storageUnavailableForSession = false;

// In-memory cache of already-fetched Firestore fallback attachments.
const attachmentCache = new Map<string, string>();
const inflightRequests = new Map<string, Promise<string | null>>();

export class ChatUploadError extends Error {
  code: 'NEEDS_STORAGE_OR_LINK' | 'FILE_TOO_LARGE' | 'UNSUPPORTED_TYPE' | 'UPLOAD_FAILED';
  constructor(
    code: 'NEEDS_STORAGE_OR_LINK' | 'FILE_TOO_LARGE' | 'UNSUPPORTED_TYPE' | 'UPLOAD_FAILED',
    message?: string
  ) {
    super(message || code);
    this.name = 'ChatUploadError';
    this.code = code;
  }
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = u.pathname.slice(1).split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (u.pathname === '/watch') {
        videoId = u.searchParams.get('v') ?? '';
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.slice(8).split('/')[0] ?? '';
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.slice(7).split('/')[0] ?? '';
      }
    }
    if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function isDirectVideoUrl(rawUrl?: string): boolean {
  if (!rawUrl) return false;
  try {
    const u = new URL(rawUrl);
    const lowerPath = u.pathname.toLowerCase();
    if (/\.(mp4|webm|mov|m4v|ogg)$/.test(lowerPath)) return true;
    if (u.hostname.includes('firebasestorage.googleapis.com')) return true;
    return false;
  } catch {
    return false;
  }
}

export function detectKindFromFile(file: File): ChatAttachmentKind {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'].includes(ext)) return 'image';
  if (['mp4', 'webm', 'mov', 'm4v', 'avi', 'mkv', '3gp'].includes(ext)) return 'video';
  return 'file';
}

export function detectKindFromUrl(rawUrl: string): ChatAttachmentKind {
  if (getYouTubeEmbedUrl(rawUrl)) return 'video';
  try {
    const u = new URL(rawUrl);
    const path = u.pathname.toLowerCase();
    if (/\.(jpg|jpeg|png|webp|gif|svg|avif)$/.test(path)) return 'image';
    if (/\.(mp4|webm|mov|m4v|ogg)$/.test(path)) return 'video';
    const host = u.hostname.toLowerCase();
    if (host.includes('vimeo.com') || host.includes('dailymotion.com')) return 'video';
  } catch {
    // Ignore parse failure
  }
  return 'file';
}

export function inferNameFromUrl(rawUrl: string, kind: ChatAttachmentKind): string {
  if (getYouTubeEmbedUrl(rawUrl)) return 'YouTube Video';
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, '');
    if (host.includes('drive.google.com')) return 'Google Drive';
    const seg = u.pathname.split('/').filter(Boolean).pop();
    if (seg && seg.length <= 120) {
      return decodeURIComponent(seg).slice(0, 120);
    }
    return host.slice(0, 80);
  } catch {
    return kind === 'image' ? 'Image' : kind === 'video' ? 'Video' : 'File';
  }
}

function makeAttachmentId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `att_${Date.now()}_${rand}`;
}

function sanitizeFileName(name: string): string {
  const cleaned = name
    .replace(/[^\w.\-\u0600-\u06FF ]+/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 100);
  return cleaned || 'file';
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(1, Math.floor((b64.length * 3) / 4) - padding);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Invalid file data'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Read failed'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = src;
  });
}

/**
 * Compresses an image file client-side to fit cleanly inside the Firestore fallback cap
 * while keeping AC display codes, labels, and PCB markings readable.
 */
export async function compressImageForChat(
  file: File
): Promise<{ dataUrl: string; mimeType: string; sizeBytes: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const maxDims = [1280, 1024, 800, 640];
    const qualities = [0.76, 0.62, 0.5, 0.38];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    for (const maxDim of maxDims) {
      const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round((img.width || 1) * ratio));
      const h = Math.max(1, Math.round((img.height || 1) * ratio));
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      for (const quality of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const sizeBytes = estimateBase64Bytes(dataUrl);
        if (sizeBytes <= MAX_FIRESTORE_FALLBACK_BYTES && dataUrl.length <= MAX_FIRESTORE_DATAURL_LEN) {
          return { dataUrl, mimeType: 'image/jpeg', sizeBytes };
        }
      }
    }

    throw new ChatUploadError('FILE_TOO_LARGE', 'Image could not be compressed below limit');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function isStorageNotConfiguredError(err: unknown): boolean {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
  const message = err instanceof Error ? err.message : String(err);
  return (
    code === 'storage/bucket-not-found' ||
    code === 'storage/project-not-found' ||
    code === 'storage/unauthorized' ||
    code === 'storage/unauthenticated' ||
    code === 'storage/retry-limit-exceeded' ||
    code === 'storage/unknown' ||
    message.includes('404') ||
    message.toLowerCase().includes('not found') ||
    message.toLowerCase().includes('cors')
  );
}

async function tryUploadToStorage(
  file: File,
  ownerId: string,
  kind: ChatAttachmentKind,
  onProgress?: (percent: number) => void
): Promise<ChatMessageAttachment> {
  const storagePath = `chat/${ownerId}/${Date.now()}_${sanitizeFileName(file.name)}`;
  const storageRef = ref(storage, storagePath);

  return new Promise<ChatMessageAttachment>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || undefined,
    });

    const timeout = window.setTimeout(() => {
      task.cancel();
      reject(new Error('storage/retry-limit-exceeded'));
    }, 15_000);

    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (error) => {
        window.clearTimeout(timeout);
        reject(error);
      },
      async () => {
        window.clearTimeout(timeout);
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            kind,
            name: file.name.slice(0, 140),
            mime: (file.type || '').slice(0, 100) || undefined,
            size: file.size,
            source: 'storage',
            url,
            storagePath,
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

async function saveFallbackToFirestore(
  file: File,
  ownerId: string,
  kind: ChatAttachmentKind
): Promise<ChatMessageAttachment> {
  let mimeType = file.type;
  let dataUrl: string;
  let sizeBytes: number;
  let fileName = file.name.slice(0, 140);

  if (kind === 'image') {
    const compressed = await compressImageForChat(file);
    mimeType = compressed.mimeType;
    dataUrl = compressed.dataUrl;
    sizeBytes = compressed.sizeBytes;
    if (!/\.jpe?g$/i.test(fileName)) {
      fileName = `${fileName.replace(/\.[^.]+$/, '')}.jpg`.slice(0, 140);
    }
  } else if (kind === 'file' && FIRESTORE_ALLOWED_MIMES.has(mimeType)) {
    if (file.size > MAX_FIRESTORE_FALLBACK_BYTES) {
      throw new ChatUploadError('NEEDS_STORAGE_OR_LINK');
    }
    dataUrl = await readFileAsDataUrl(file);
    sizeBytes = estimateBase64Bytes(dataUrl);
    if (sizeBytes > MAX_FIRESTORE_FALLBACK_BYTES || dataUrl.length > MAX_FIRESTORE_DATAURL_LEN) {
      throw new ChatUploadError('NEEDS_STORAGE_OR_LINK');
    }
  } else {
    // Videos and larger/unsupported files require Firebase Storage or an external link
    throw new ChatUploadError('NEEDS_STORAGE_OR_LINK');
  }

  const attachmentId = makeAttachmentId();
  await setDoc(doc(db, 'chatAttachments', attachmentId), {
    ownerId,
    mimeType,
    fileName,
    sizeBytes,
    dataUrl,
    createdAt: serverTimestamp(),
  });

  // Prime in-memory cache immediately so sender sees instant preview
  attachmentCache.set(attachmentId, dataUrl);

  return {
    kind,
    name: fileName,
    mime: mimeType,
    size: sizeBytes,
    source: 'firestore',
    attachmentId,
  };
}

export async function uploadChatFile(
  file: File,
  ownerId: string,
  onProgress?: (percent: number) => void
): Promise<ChatMessageAttachment> {
  const kind = detectKindFromFile(file);

  if (kind === 'image' && file.size > MAX_STORAGE_IMAGE_BYTES) {
    throw new ChatUploadError('FILE_TOO_LARGE');
  }
  if (kind === 'video' && file.size > MAX_STORAGE_VIDEO_BYTES) {
    throw new ChatUploadError('FILE_TOO_LARGE');
  }
  if (kind === 'file' && file.size > MAX_STORAGE_FILE_BYTES) {
    throw new ChatUploadError('FILE_TOO_LARGE');
  }

  // Try Firebase Storage first if not already detected as disabled in this session
  if (!storageUnavailableForSession) {
    try {
      return await tryUploadToStorage(file, ownerId, kind, onProgress);
    } catch (err) {
      if (isStorageNotConfiguredError(err)) {
        storageUnavailableForSession = true;
      } else {
        throw new ChatUploadError('UPLOAD_FAILED', err instanceof Error ? err.message : undefined);
      }
    }
  }

  // Seamless fallback for images (compressed) and small PDF/TXT files
  onProgress?.(60);
  const res = await saveFallbackToFirestore(file, ownerId, kind);
  onProgress?.(100);
  return res;
}

export async function loadFirestoreAttachment(attachmentId: string): Promise<string | null> {
  if (!attachmentId) return null;
  const cached = attachmentCache.get(attachmentId);
  if (cached) return cached;

  const existing = inflightRequests.get(attachmentId);
  if (existing) return existing;

  const req = getDoc(doc(db, 'chatAttachments', attachmentId))
    .then((snap) => {
      if (!snap.exists()) return null;
      const dataUrl = snap.data()?.dataUrl;
      if (
        typeof dataUrl === 'string' &&
        /^data:(image\/(jpeg|webp|png)|application\/pdf|text\/plain);base64,/.test(dataUrl)
      ) {
        attachmentCache.set(attachmentId, dataUrl);
        return dataUrl;
      }
      return null;
    })
    .catch((err) => {
      logFirestoreError(err, OperationType.GET, `chatAttachments/${attachmentId}`);
      return null;
    })
    .finally(() => {
      inflightRequests.delete(attachmentId);
    });

  inflightRequests.set(attachmentId, req);
  return req;
}

export async function cleanupChatAttachment(msg: ChatMessage): Promise<void> {
  if (msg.attachmentId) {
    attachmentCache.delete(msg.attachmentId);
    try {
      await deleteDoc(doc(db, 'chatAttachments', msg.attachmentId));
    } catch (err) {
      logFirestoreError(err, OperationType.DELETE, `chatAttachments/${msg.attachmentId}`);
    }
  }
  if (msg.attachmentStoragePath) {
    try {
      await deleteObject(ref(storage, msg.attachmentStoragePath));
    } catch {
      // Ignore if already deleted or Storage unavailable
    }
  }
}

export function triggerDataUrlDownload(dataUrl: string, fileName: string): void {
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName || 'attachment';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    // Ignore restricted environments
  }
}
