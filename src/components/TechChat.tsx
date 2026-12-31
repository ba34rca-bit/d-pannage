import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageSquare,
  Paperclip,
  Reply,
  Search,
  Send,
  Shield,
  Tag,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  Brand,
  ChatAttachmentKind,
  ChatMessage,
  ChatMessageAttachment,
  ChatTopic,
  UserProfile,
} from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ChatAttachmentView } from './ChatAttachmentView';
import {
  ChatUploadError,
  detectKindFromFile,
  detectKindFromUrl,
  formatFileSize,
  inferNameFromUrl,
  sanitizeExternalUrl,
  uploadChatFile,
} from '../utils/chatAttachments';

interface TechChatProps {
  messages: ChatMessage[];
  profile: UserProfile;
  brands: Brand[];
  isAdmin: boolean;
  onSendMessage: (payload: {
    topic: ChatTopic;
    text: string;
    brandTag?: string;
    codeTag?: string;
    replyTo?: { id: string; author: string; snippet: string };
    attachment?: ChatMessageAttachment;
  }) => Promise<void>;
  onDeleteMessage: (message: ChatMessage) => Promise<void>;
}

const TOPIC_OPTIONS: Array<{
  id: ChatTopic;
  labelAr: string;
  labelFr: string;
  labelEn: string;
  badgeClass: string;
}> = [
  {
    id: 'faults',
    labelAr: 'أعطال ومساعدة',
    labelFr: 'Pannes & aide',
    labelEn: 'Faults & help',
    badgeClass: 'bg-blue-50 text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-300',
  },
  {
    id: 'ideas',
    labelAr: 'أفكار وتجارب',
    labelFr: 'Idées & retours',
    labelEn: 'Ideas & notes',
    badgeClass: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
  },
  {
    id: 'tips',
    labelAr: 'نصائح ميدانية',
    labelFr: 'Astuces terrain',
    labelEn: 'Field tips',
    badgeClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  {
    id: 'general',
    labelAr: 'عام',
    labelFr: 'Général',
    labelEn: 'General',
    badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
];

function formatMessageTime(ms: number, lang: string): string {
  try {
    const d = new Date(ms);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    const locale = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-DZ';
    if (sameDay) {
      return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleString(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function TechChat({
  messages,
  profile,
  brands,
  isAdmin,
  onSendMessage,
  onDeleteMessage,
}: TechChatProps) {
  const { lang, isAr, t } = useLanguage();
  const isOnline = useOnlineStatus();

  const [topicFilter, setTopicFilter] = useState<'all' | ChatTopic>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [composerTopic, setComposerTopic] = useState<ChatTopic>('faults');
  const [draftText, setDraftText] = useState('');
  const [showTags, setShowTags] = useState(false);
  const [brandTag, setBrandTag] = useState('');
  const [codeTag, setCodeTag] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; author: string; snippet: string } | null>(
    null
  );
  const [sending, setSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingFilePreviewUrl, setPendingFilePreviewUrl] = useState<string | null>(null);
  const [pendingFileKind, setPendingFileKind] = useState<ChatAttachmentKind | null>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkDraft, setLinkDraft] = useState('');
  const [linkNameDraft, setLinkNameDraft] = useState('');
  const [pendingLink, setPendingLink] = useState<ChatMessageAttachment | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastCountRef = useRef(0);

  useEffect(() => {
    return () => {
      if (pendingFilePreviewUrl) {
        URL.revokeObjectURL(pendingFilePreviewUrl);
      }
    };
  }, [pendingFilePreviewUrl]);

  const topicMetaMap = useMemo(
    () => Object.fromEntries(TOPIC_OPTIONS.map((opt) => [opt.id, opt])),
    []
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((msg) => {
      if (topicFilter !== 'all' && msg.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        msg.text.toLowerCase().includes(q) ||
        msg.authorName.toLowerCase().includes(q) ||
        (msg.brandTag ?? '').toLowerCase().includes(q) ||
        (msg.codeTag ?? '').toLowerCase().includes(q) ||
        (msg.attachmentName ?? '').toLowerCase().includes(q)
      );
    });
  }, [messages, topicFilter, searchQuery]);

  // Auto-scroll when opening or when a new message arrives
  useEffect(() => {
    if (filteredMessages.length > lastCountRef.current) {
      endRef.current?.scrollIntoView({ behavior: lastCountRef.current === 0 ? 'auto' : 'smooth' });
    }
    lastCountRef.current = filteredMessages.length;
  }, [filteredMessages.length]);

  const clearPendingAttachment = () => {
    if (pendingFilePreviewUrl) {
      URL.revokeObjectURL(pendingFilePreviewUrl);
    }
    setPendingFile(null);
    setPendingFilePreviewUrl(null);
    setPendingFileKind(null);
    setPendingLink(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSendError(null);
    if (pendingFilePreviewUrl) {
      URL.revokeObjectURL(pendingFilePreviewUrl);
    }
    const kind = detectKindFromFile(file);
    setPendingLink(null);
    setShowLinkInput(false);
    setPendingFile(file);
    setPendingFileKind(kind);
    if (kind === 'image') {
      setPendingFilePreviewUrl(URL.createObjectURL(file));
    } else {
      setPendingFilePreviewUrl(null);
    }
  };

  const handleAttachLink = () => {
    setSendError(null);
    const safe = sanitizeExternalUrl(linkDraft);
    if (!safe) {
      setSendError(
        t(
          'أدخل رابطاً صحيحاً يبدأ بـ https://',
          'Entrez un lien valide commençant par https://',
          'Enter a valid link starting with https://'
        )
      );
      return;
    }
    const kind = detectKindFromUrl(safe);
    const name = (linkNameDraft.trim() || inferNameFromUrl(safe, kind)).slice(0, 140);
    if (pendingFilePreviewUrl) URL.revokeObjectURL(pendingFilePreviewUrl);
    setPendingFile(null);
    setPendingFilePreviewUrl(null);
    setPendingFileKind(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setPendingLink({
      kind,
      name,
      source: 'link',
      url: safe,
    });
    setLinkDraft('');
    setLinkNameDraft('');
    setShowLinkInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draftText.trim().slice(0, 1000);
    const hasAttachment = Boolean(pendingFile || pendingLink);
    if (!text && !hasAttachment) return;

    if (pendingFile && !isOnline) {
      setSendError(
        t(
          'رفع الملفات يحتاج إلى اتصال بالإنترنت.',
          'Connexion requise pour envoyer un fichier.',
          'An internet connection is required to upload files.'
        )
      );
      return;
    }

    setSending(true);
    setSendError(null);
    try {
      let attachment: ChatMessageAttachment | undefined = pendingLink ?? undefined;
      if (pendingFile) {
        setUploadProgress(10);
        attachment = await uploadChatFile(pendingFile, profile.uid, (pct) => {
          setUploadProgress(pct);
        });
      }

      await onSendMessage({
        topic: composerTopic,
        text,
        brandTag: brandTag.trim().slice(0, 40) || undefined,
        codeTag: codeTag.trim().toUpperCase().slice(0, 30) || undefined,
        replyTo: replyTo ?? undefined,
        attachment,
      });
      setDraftText('');
      setCodeTag('');
      setReplyTo(null);
      clearPendingAttachment();
    } catch (err) {
      if (err instanceof ChatUploadError) {
        if (err.code === 'NEEDS_STORAGE_OR_LINK') {
          setSendError(
            t(
              'مقاطع الفيديو أو الملفات الكبيرة (+340 KB) تحتاج إلى رابط خارجي (YouTube / Google Drive / MP4) عبر زر الرابط، أو تفعيل Firebase Storage.',
              'Les vidéos ou fichiers > 340 Ko nécessitent un lien (YouTube / Google Drive / MP4) via le bouton lien, ou l’activation de Firebase Storage.',
              'Videos or files over 340 KB need a link (YouTube / Google Drive / MP4) using the link button, or Firebase Storage enabled.'
            )
          );
          setShowLinkInput(true);
        } else if (err.code === 'FILE_TOO_LARGE') {
          setSendError(
            t(
              'حجم الملف كبير جداً. صغّر الملف أو أرسل رابطاً له.',
              'Fichier trop volumineux. Réduisez sa taille ou envoyez un lien.',
              'File is too large. Compress it or share a link instead.'
            )
          );
        } else {
          setSendError(
            t(
              'تعذر رفع الملف. تحقق من الاتصال أو أرسل رابطاً مباشراً.',
              'Échec de l’envoi du fichier. Vérifiez la connexion ou utilisez un lien.',
              'Failed to upload file. Check your connection or share a link.'
            )
          );
        }
      } else {
        setSendError(
          t(
            'تعذر إرسال الرسالة. تحقق من الاتصال وحاول مجدداً.',
            'Impossible d’envoyer le message. Réessayez.',
            'Failed to send message. Please try again.'
          )
        );
      }
    } finally {
      setSending(false);
      setUploadProgress(null);
    }
  };

  const handleDeleteClick = async (message: ChatMessage) => {
    if (confirmDeleteId !== message.id) {
      setConfirmDeleteId(message.id);
      return;
    }
    setDeletingId(message.id);
    try {
      await onDeleteMessage(message);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const getTopicLabel = (topic: ChatTopic) => {
    const meta = topicMetaMap[topic] ?? TOPIC_OPTIONS[3];
    return isAr ? meta.labelAr : lang === 'fr' ? meta.labelFr : meta.labelEn;
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-9rem)] max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f1724] lg:h-[calc(100dvh-6.5rem)]">
      {/* Header & Topic Filters */}
      <div className="shrink-0 space-y-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-400">
              <MessageSquare className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-900 dark:text-slate-100">
                {t(
                  'دردشة الفنيين وتبادل الأفكار',
                  'Discussion des techniciens',
                  'Technicians Chat'
                )}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t(
                  'اطرح مشكلتك، شارك تجربتك أو نصيحة ميدانية مع الفريق.',
                  'Posez vos questions, partagez vos astuces et retours terrain.',
                  'Ask about faults, share ideas, and exchange field tips.'
                )}
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
            {t(
              `${filteredMessages.length} رسالة`,
              `${filteredMessages.length} message${filteredMessages.length > 1 ? 's' : ''}`,
              `${filteredMessages.length} message${filteredMessages.length !== 1 ? 's' : ''}`
            )}
          </span>
        </div>

        {!isOnline && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                'بدون إنترنت — تعرض الرسائل المحفوظة، وأي رسالة ترسلها ستُحفظ وتصل تلقائياً عند عودة النت.',
                'Hors ligne — messages en cache affichés ; vos nouveaux messages partiront dès le retour du réseau.',
                'Offline — showing cached messages; new messages will send automatically when back online.'
              )}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setTopicFilter('all')}
              className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors ${
                topicFilter === 'all'
                  ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {t('الكل', 'Tous', 'All')}
            </button>
            {TOPIC_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTopicFilter(opt.id)}
                className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  topicFilter === opt.id
                    ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {isAr ? opt.labelAr : lang === 'fr' ? opt.labelFr : opt.labelEn}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-52">
            <Search
              className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 ${
                isAr ? 'right-2.5' : 'left-2.5'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('بحث في الدردشة...', 'Rechercher...', 'Search chat...')}
              className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-3.5 dark:bg-[#0b111b] sm:p-5">
        {filteredMessages.length === 0 ? (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/60 px-6 py-10 text-center dark:border-slate-700/80 dark:bg-slate-900/30">
            <MessageSquare className="h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-2.5 text-sm font-bold text-slate-700 dark:text-slate-300">
              {t(
                'لا توجد رسائل بعد في هذا القسم',
                'Aucun message pour le moment',
                'No messages here yet'
              )}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t(
                'ابدأ النقاش بطرح فكرة أو سؤال تقني للفنيين.',
                'Lancez la discussion en posant une question ou en partageant une astuce.',
                'Start the conversation by posting a question or field tip.'
              )}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isMine = msg.authorId === profile.uid;
            const canDelete = isAdmin || isMine;
            const isConfirmingDelete = confirmDeleteId === msg.id;
            const topicMeta = topicMetaMap[msg.topic] ?? TOPIC_OPTIONS[3];

            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`w-full max-w-[88%] rounded-2xl border p-3.5 shadow-xs sm:max-w-[78%] ${
                    isMine
                      ? 'border-[#0b63ce]/25 bg-[#eff6ff] dark:border-blue-800/70 dark:bg-[#0f2544]'
                      : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#111b2a]'
                  }`}
                >
                  {/* Author + Topic + Actions */}
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                        {msg.authorName}
                      </span>
                      {msg.authorRole === 'admin' && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-[#0b63ce] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          <Shield className="h-2.5 w-2.5" />
                          {t('إدارة', 'Admin', 'Admin')}
                        </span>
                      )}
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${topicMeta.badgeClass}`}
                      >
                        {getTopicLabel(msg.topic)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                          onClick={() =>
                            setReplyTo({
                              id: msg.id,
                              author: msg.authorName,
                              snippet: (msg.text || msg.attachmentName || '').slice(0, 120),
                            })
                          }
                          title={t('رد', 'Répondre', 'Reply')}
                          aria-label={t('رد على الرسالة', 'Répondre au message', 'Reply to message')}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-[#0b63ce] dark:hover:bg-slate-800 dark:hover:text-blue-400"
                        >
                          <Reply className="h-3.5 w-3.5" />
                        </button>

                        {canDelete && (
                          <button
                            type="button"
                            disabled={deletingId === msg.id}
                            onClick={() => void handleDeleteClick(msg)}
                            title={t('حذف الرسالة', 'Supprimer', 'Delete')}
                            aria-label={t('حذف الرسالة', 'Supprimer', 'Delete')}
                            className={`flex h-7 items-center justify-center rounded-lg px-1.5 text-[10px] font-semibold transition-colors disabled:opacity-50 ${
                              isConfirmingDelete
                                ? 'bg-red-600 text-white'
                                : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400'
                            }`}
                          >
                            {isConfirmingDelete ? (
                              t('تأكيد', 'OK', 'OK')
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                  </div>

                  {/* Quoted Reply */}
                  {msg.replyToSnippet && (
                    <div className="mb-2 rounded-lg border-s-2 border-[#0b63ce] bg-white/75 px-2.5 py-1.5 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                      <span className="font-bold text-[#0b63ce] dark:text-blue-400">
                        {msg.replyToAuthor || t('رسالة سابقة', 'Message', 'Message')}:
                      </span>{' '}
                      <span className="line-clamp-1">{msg.replyToSnippet}</span>
                    </div>
                  )}

                  {/* Message Tags */}
                  {(msg.brandTag || msg.codeTag) && (
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      {msg.brandTag && (
                        <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          {msg.brandTag}
                        </span>
                      )}
                      {msg.codeTag && (
                        <span className="code-ltr inline-flex items-center rounded border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#0b63ce] dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300">
                          {msg.codeTag}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Attachment (image / video / file) */}
                  <ChatAttachmentView message={msg} />

                  {/* Body */}
                  {msg.text && (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                      {msg.text}
                    </p>
                  )}

                  {/* Timestamp & Pending Offline Status */}
                  <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] text-slate-400 tabular-nums dark:text-slate-500">
                    {msg.hasPendingWrites && (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 dark:text-amber-400">
                        <Clock className="h-3 w-3" />
                        {t('بانتظار الإنترنت', 'En attente', 'Pending')}
                      </span>
                    )}
                    <span>{formatMessageTime(msg.clientCreatedAt, lang)}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 space-y-2 border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0f1724] sm:p-3.5"
      >
        {replyTo && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs dark:border-blue-900/50 dark:bg-blue-950/30">
            <div className="min-w-0 flex-1 truncate text-slate-700 dark:text-slate-200">
              <span className="font-bold text-[#0b63ce] dark:text-blue-400">
                {t(`الرد على ${replyTo.author}:`, `Réponse à ${replyTo.author} :`, `Replying to ${replyTo.author}:`)}
              </span>{' '}
              {replyTo.snippet}
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-white dark:hover:bg-slate-800"
              aria-label={t('إلغاء الرد', 'Annuler', 'Cancel reply')}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Hidden file input for photo, video, or document upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,.pdf,.txt,.doc,.docx,.xls,.xlsx,.csv,.zip"
          onChange={handleFileSelected}
          className="hidden"
        />

        {/* Pending attachment preview */}
        {(pendingFile || pendingLink) && (
          <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2 text-xs dark:border-blue-900/60 dark:bg-blue-950/30">
            {pendingFilePreviewUrl ? (
              <img
                src={pendingFilePreviewUrl}
                alt={pendingFile?.name ?? 'preview'}
                className="h-10 w-10 shrink-0 rounded-lg border border-blue-200 object-cover dark:border-blue-800"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#0b63ce] dark:bg-slate-900 dark:text-blue-400">
                {(pendingFileKind ?? pendingLink?.kind) === 'image' ? (
                  <ImageIcon className="h-4 w-4" />
                ) : (pendingFileKind ?? pendingLink?.kind) === 'video' ? (
                  <Film className="h-4 w-4" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                {pendingFile?.name ?? pendingLink?.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pendingFile
                  ? `${formatFileSize(pendingFile.size)}${
                      pendingFileKind === 'image'
                        ? t(' · يُضغط تلقائياً', ' · compressé auto', ' · auto-compressed')
                        : ''
                    }`
                  : pendingLink?.url}
              </p>
            </div>
            <button
              type="button"
              onClick={clearPendingAttachment}
              disabled={sending}
              aria-label={t('إزالة المرفق', 'Retirer', 'Remove attachment')}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-red-600 disabled:opacity-40 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Inline link attachment row (YouTube / Google Drive / direct image, PDF, MP4) */}
        {showLinkInput && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-900/70">
            <div className="grid gap-2 sm:grid-cols-[1fr_11rem_auto]">
              <input
                type="text"
                inputMode="url"
                value={linkDraft}
                onChange={(e) => setLinkDraft(e.target.value)}
                placeholder={t(
                  'رابط صورة أو PDF أو فيديو (YouTube / Google Drive)...',
                  'Lien image, PDF ou vidéo (YouTube / Google Drive)...',
                  'Image, PDF, or video URL (YouTube / Google Drive)...'
                )}
                className="code-ltr h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
              />
              <input
                type="text"
                maxLength={140}
                value={linkNameDraft}
                onChange={(e) => setLinkNameDraft(e.target.value)}
                placeholder={t('اسم اختياري', 'Nom (optionnel)', 'Name (optional)')}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleAttachLink}
                  className="h-9 flex-1 rounded-lg bg-[#0b63ce] px-3 text-xs font-bold text-white hover:bg-[#094fa6] sm:flex-none"
                >
                  {t('إرفاق', 'Joindre', 'Attach')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLinkInput(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  aria-label={t('إغلاق', 'Fermer', 'Close')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {TOPIC_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setComposerTopic(opt.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                composerTopic === opt.id
                  ? 'bg-[#0b63ce] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {isAr ? opt.labelAr : lang === 'fr' ? opt.labelFr : opt.labelEn}
            </button>
          ))}

          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={sending || !isOnline}
              title={t('إرفاق صورة أو ملف أو فيديو', 'Joindre photo, fichier ou vidéo', 'Attach photo, file, or video')}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors disabled:opacity-45 ${
                pendingFile
                  ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('ملف / صورة', 'Fichier / photo', 'File / photo')}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLinkInput((v) => !v)}
              disabled={sending}
              title={t('إرفاق رابط فيديو أو ملف', 'Joindre un lien vidéo ou fichier', 'Attach video or file link')}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors disabled:opacity-45 ${
                showLinkInput || pendingLink
                  ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('رابط', 'Lien', 'Link')}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTags((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                showTags || brandTag || codeTag
                  ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Tag className="h-3 w-3" />
              <span className="hidden sm:inline">{t('ماركة / كود', 'Tag code', 'Tag code')}</span>
            </button>
          </div>
        </div>

        {showTags && (
          <div className="grid grid-cols-2 gap-2">
            <select
              value={brandTag}
              onChange={(e) => setBrandTag(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">{t('اختر ماركة (اختياري)', 'Marque (optionnel)', 'Brand (optional)')}</option>
              {brands.map((b) => {
                const label = getBrandDisplayName(b, lang, b.id);
                return (
                  <option key={b.id} value={label.slice(0, 40)}>
                    {label}
                  </option>
                );
              })}
            </select>
            <input
              type="text"
              maxLength={30}
              value={codeTag}
              onChange={(e) => setCodeTag(e.target.value)}
              placeholder={t('كود العطل (مثال: E1)', 'Code (ex. E1)', 'Code (e.g. E1)')}
              className="code-ltr h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            maxLength={1000}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSubmit(e);
              }
            }}
            placeholder={
              pendingFile || pendingLink
                ? t(
                    'أضف وصفاً اختيارياً للمرفق...',
                    'Ajoutez un commentaire optionnel...',
                    'Add an optional caption...'
                  )
                : t(
                    'اكتب رسالتك أو فكرتك أو سؤالك للتقنيين...',
                    'Écrivez votre message, idée ou question...',
                    'Write your message, idea, or question...'
                  )
            }
            className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
          />
          <button
            type="submit"
            disabled={sending || (!draftText.trim() && !pendingFile && !pendingLink)}
            className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0b63ce] px-4 text-xs font-bold text-white transition-colors hover:bg-[#094fa6] disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className={`h-4 w-4 ${isAr ? 'rotate-180' : ''}`} />
            )}
            <span className="hidden sm:inline">{t('إرسال', 'Envoyer', 'Send')}</span>
          </button>
        </div>

        {uploadProgress !== null && (
          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[#0b63ce] transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(8, uploadProgress))}%` }}
              />
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t(`جاري رفع المرفق... ${uploadProgress}%`, `Envoi de la pièce jointe... ${uploadProgress}%`, `Uploading attachment... ${uploadProgress}%`)}
            </p>
          </div>
        )}

        {sendError && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">{sendError}</p>
        )}
      </form>
    </div>
  );
}
