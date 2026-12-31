import { useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  X,
} from 'lucide-react';
import type { ChatMessage } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import {
  formatFileSize,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
  loadFirestoreAttachment,
  sanitizeExternalUrl,
  triggerDataUrlDownload,
} from '../utils/chatAttachments';

interface ChatAttachmentViewProps {
  message: ChatMessage;
}

export function ChatAttachmentView({ message }: ChatAttachmentViewProps) {
  const { t } = useLanguage();
  const kind = message.attachmentKind;
  const safeExternalUrl = message.attachmentUrl
    ? sanitizeExternalUrl(message.attachmentUrl)
    : null;
  const attachmentId = message.attachmentId;

  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(attachmentId && !safeExternalUrl));
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!attachmentId || safeExternalUrl) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void loadFirestoreAttachment(attachmentId).then((loaded) => {
      if (!cancelled) {
        setDataUrl(loaded);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [attachmentId, safeExternalUrl]);

  if (!kind || (!safeExternalUrl && !attachmentId)) return null;

  const resolvedUrl = safeExternalUrl ?? dataUrl;
  const fileName = message.attachmentName || (kind === 'image' ? 'image' : kind === 'video' ? 'video' : 'file');
  const sizeLabel = formatFileSize(message.attachmentSize);
  const isDataUrl = Boolean(dataUrl && !safeExternalUrl);

  if (loading) {
    return (
      <div className="mb-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin text-[#0b63ce]" />
        <span>{t('جاري تحميل المرفق...', 'Chargement de la pièce jointe...', 'Loading attachment...')}</span>
      </div>
    );
  }

  if (!resolvedUrl) {
    return (
      <div className="mb-2 flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
        <ImageIcon className="h-4 w-4 shrink-0" />
        <span>{t('المرفق غير متوفر', 'Pièce jointe indisponible', 'Attachment unavailable')}</span>
      </div>
    );
  }

  // Image attachment with click-to-zoom lightbox
  if (kind === 'image') {
    return (
      <div className="mb-2">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative block max-w-full overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100 text-start dark:border-slate-700 dark:bg-slate-900"
          aria-label={t('تكبير الصورة', 'Agrandir l’image', 'Zoom image')}
        >
          <img
            src={resolvedUrl}
            alt={fileName}
            loading="lazy"
            className="max-h-72 w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </button>
        <div className="mt-1 flex items-center justify-between gap-2 px-0.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="truncate">{fileName}{sizeLabel ? ` · ${sizeLabel}` : ''}</span>
          {isDataUrl ? (
            <button
              type="button"
              onClick={() => triggerDataUrlDownload(resolvedUrl, fileName)}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
            >
              <Download className="h-3 w-3" />
              {t('تحميل', 'Télécharger', 'Download')}
            </button>
          ) : (
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
            >
              <ExternalLink className="h-3 w-3" />
              {t('فتح', 'Ouvrir', 'Open')}
            </a>
          )}
        </div>

        {lightboxOpen && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          >
            <div className="mb-3 flex w-full max-w-4xl items-center justify-between gap-3 text-white">
              <span className="truncate text-sm font-semibold">{fileName}</span>
              <div className="flex shrink-0 items-center gap-2">
                {isDataUrl ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerDataUrlDownload(resolvedUrl, fileName);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t('تحميل', 'Télécharger', 'Download')}
                  </button>
                ) : (
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t('فتح الأصلية', 'Ouvrir', 'Open')}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                  aria-label={t('إغلاق', 'Fermer', 'Close')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <img
              src={resolvedUrl}
              alt={fileName}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
          </div>
        )}
      </div>
    );
  }

  // Video attachment: YouTube embed, direct HTML5 video, or external video link card
  if (kind === 'video') {
    const youtubeEmbed = getYouTubeEmbedUrl(safeExternalUrl ?? undefined);
    if (youtubeEmbed) {
      return (
        <div className="mb-2 overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-slate-700">
          <div className="aspect-video w-full">
            <iframe
              src={youtubeEmbed}
              title={fileName}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      );
    }

    if (isDirectVideoUrl(safeExternalUrl ?? undefined)) {
      return (
        <div className="mb-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-slate-700">
            <video
              src={resolvedUrl}
              controls
              playsInline
              preload="metadata"
              className="max-h-72 w-full"
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 px-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="truncate">{fileName}{sizeLabel ? ` · ${sizeLabel}` : ''}</span>
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
            >
              <ExternalLink className="h-3 w-3" />
              {t('فتح', 'Ouvrir', 'Open')}
            </a>
          </div>
        </div>
      );
    }

    return (
      <a
        href={resolvedUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition-colors hover:border-[#0b63ce]/50 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-blue-500/60"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
          <Film className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{fileName}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('رابط فيديو', 'Lien vidéo', 'Video link')}{sizeLabel ? ` · ${sizeLabel}` : ''}
          </p>
        </div>
        <ExternalLink className="h-4 w-4 shrink-0 text-[#0b63ce] dark:text-blue-400" />
      </a>
    );
  }

  // Generic file attachment (PDF, TXT, DOC, XLS, Drive link, etc.)
  const cardContent = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0b63ce] dark:bg-blue-950/50 dark:text-blue-400">
        <FileText className="h-4.5 w-4.5" />
      </span>
      <div className="min-w-0 flex-1 text-start">
        <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{fileName}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {sizeLabel || t('ملف مرفق', 'Pièce jointe', 'Attachment')}
        </p>
      </div>
      {isDataUrl ? (
        <Download className="h-4 w-4 shrink-0 text-[#0b63ce] dark:text-blue-400" />
      ) : (
        <ExternalLink className="h-4 w-4 shrink-0 text-[#0b63ce] dark:text-blue-400" />
      )}
    </>
  );

  if (isDataUrl) {
    return (
      <button
        type="button"
        onClick={() => triggerDataUrlDownload(resolvedUrl, fileName)}
        className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition-colors hover:border-[#0b63ce]/50 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-blue-500/60"
      >
        {cardContent}
      </button>
    );
  }

  return (
    <a
      href={resolvedUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mb-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition-colors hover:border-[#0b63ce]/50 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-blue-500/60"
    >
      {cardContent}
    </a>
  );
}
