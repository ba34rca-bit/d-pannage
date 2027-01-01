import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { Brand } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';
import {
  foldSeriesKey,
  getSafeBrandLogoUrl,
  getSafeSeriesLogoUrl,
  getSeriesModels,
  isSafeMediaUrl,
  sanitizeModelList,
} from '../utils/branding';
import { BrandLogo, SeriesLogo } from './BrandBrowserBar';

export const GENERAL_SERIES_KEY = '__general__';

interface SeriesBrowserViewProps {
  brand: Brand;
  seriesList: string[];
  seriesCodeCounts: Record<string, number>;
  unassignedCount: number;
  totalBrandCodes: number;
  isAdmin?: boolean;
  onBackToBrands: () => void;
  onSelectSeries: (seriesKey: string) => void;
  onSelectModel?: (seriesKey: string | null, modelName: string) => void;
  onAddSeries?: (brand: Brand, seriesName: string, modelsInput?: string) => Promise<void>;
  onRemoveSeries?: (brand: Brand, seriesName: string) => Promise<void>;
  onRenameSeries?: (brand: Brand, oldSeriesKey: string, newName: string) => Promise<void>;
  onDeleteSection?: (brand: Brand, seriesKey: string) => Promise<void>;
  onDeleteBrand?: (brand: Brand) => Promise<void>;
  hasBuiltInOverrides?: boolean;
  onResetBrandToDefaults?: (brand: Brand) => Promise<void>;
  onUpdateBrandLogo?: (brand: Brand, logoUrl: string) => Promise<void>;
  onUpdateSeriesLogo?: (brand: Brand, seriesName: string, logoUrl: string) => Promise<void>;
  onAddBrandModel?: (brand: Brand, modelInput: string) => Promise<void>;
  onRenameBrandModel?: (brand: Brand, oldName: string, newName: string) => Promise<void>;
  onRemoveBrandModel?: (brand: Brand, modelName: string) => Promise<void>;
  onAddSeriesModel?: (brand: Brand, seriesName: string, modelInput: string) => Promise<void>;
  onRenameSeriesModel?: (brand: Brand, seriesName: string, oldName: string, newName: string) => Promise<void>;
  onRemoveSeriesModel?: (brand: Brand, seriesName: string, modelName: string) => Promise<void>;
}

export function SeriesBrowserView({
  brand,
  seriesList,
  seriesCodeCounts,
  unassignedCount,
  totalBrandCodes,
  isAdmin = false,
  onBackToBrands,
  onSelectSeries,
  onSelectModel,
  onAddSeries,
  onRemoveSeries,
  onRenameSeries,
  onDeleteSection,
  onDeleteBrand,
  hasBuiltInOverrides = false,
  onResetBrandToDefaults,
  onUpdateBrandLogo,
  onUpdateSeriesLogo,
  onAddBrandModel,
  onRenameBrandModel,
  onRemoveBrandModel,
  onAddSeriesModel,
  onRenameSeriesModel,
  onRemoveSeriesModel,
}: SeriesBrowserViewProps) {
  const { lang, dir, isAr, t } = useLanguage();
  const BackChevron = isAr ? ChevronRight : ChevronLeft;
  const ForwardChevron = dir === 'ltr' ? ChevronRight : ChevronLeft;

  const [showAddForm, setShowAddForm] = useState(false);
  const [newSeriesName, setNewSeriesName] = useState('');
  const [newSeriesModels, setNewSeriesModels] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmBrandDelete, setConfirmBrandDelete] = useState(false);
  const [confirmBrandReset, setConfirmBrandReset] = useState(false);
  const [confirmSeriesDelete, setConfirmSeriesDelete] = useState<string | null>(null);

  // Inline brand logo editor
  const [editingBrandLogo, setEditingBrandLogo] = useState(false);
  const [brandLogoDraft, setBrandLogoDraft] = useState('');
  const [brandLogoError, setBrandLogoError] = useState<string | null>(null);

  // Inline brand models editor
  const [editingBrandModels, setEditingBrandModels] = useState(false);
  const [brandModelDraft, setBrandModelDraft] = useState('');
  const [renamingBrandModel, setRenamingBrandModel] = useState<string | null>(null);
  const [renamingBrandModelDraft, setRenamingBrandModelDraft] = useState('');

  // Inline series logo editor
  const [editingSeriesLogo, setEditingSeriesLogo] = useState<string | null>(null);
  const [seriesLogoDraft, setSeriesLogoDraft] = useState('');
  const [seriesLogoError, setSeriesLogoError] = useState<string | null>(null);

  // Inline series models editor
  const [editingSeriesModels, setEditingSeriesModels] = useState<string | null>(null);
  const [seriesModelDraft, setSeriesModelDraft] = useState('');
  const [renamingSeriesModel, setRenamingSeriesModel] = useState<{ series: string; model: string } | null>(null);
  const [renamingSeriesModelDraft, setRenamingSeriesModelDraft] = useState('');

  // Inline series / section rename editor (works for both named series and GENERAL_SERIES_KEY)
  const [renamingSeries, setRenamingSeries] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  const brandName = getBrandDisplayName(brand, lang, brand.id);
  const brandModels = sanitizeModelList(brand.models);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSeriesName.trim().slice(0, 60);
    if (!clean || !onAddSeries) return;
    setBusy(true);
    try {
      await onAddSeries(brand, clean, newSeriesModels.trim() || undefined);
      setNewSeriesName('');
      setNewSeriesModels('');
      setShowAddForm(false);
    } finally {
      setBusy(false);
    }
  };

  const handleAddBrandModelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = brandModelDraft.trim();
    if (!clean || !onAddBrandModel) return;
    setBusy(true);
    try {
      await onAddBrandModel(brand, clean);
      setBrandModelDraft('');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSeriesModelSubmit = async (e: React.FormEvent, s: string) => {
    e.preventDefault();
    e.stopPropagation();
    const clean = seriesModelDraft.trim();
    if (!clean || !onAddSeriesModel) return;
    setBusy(true);
    try {
      await onAddSeriesModel(brand, s, clean);
      setSeriesModelDraft('');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteBrandClick = async () => {
    if (!onDeleteBrand) return;
    if (!confirmBrandDelete) {
      setConfirmBrandReset(false);
      setConfirmBrandDelete(true);
      return;
    }
    setBusy(true);
    try {
      await onDeleteBrand(brand);
    } finally {
      setBusy(false);
    }
  };

  const handleResetBrandClick = async () => {
    if (!onResetBrandToDefaults) return;
    if (!confirmBrandReset) {
      setConfirmBrandDelete(false);
      setConfirmBrandReset(true);
      return;
    }
    setBusy(true);
    try {
      await onResetBrandToDefaults(brand);
      setConfirmBrandReset(false);
      setRenamingSeries(null);
      setRenameDraft('');
      setRenameError(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSeriesClick = async (e: React.MouseEvent, s: string) => {
    e.stopPropagation();
    const deleter = onDeleteSection ?? (s !== GENERAL_SERIES_KEY ? onRemoveSeries : undefined);
    if (!deleter) return;
    if (confirmSeriesDelete !== s) {
      setConfirmSeriesDelete(s);
      return;
    }
    setBusy(true);
    try {
      await deleter(brand, s);
      setConfirmSeriesDelete(null);
    } finally {
      setBusy(false);
    }
  };

  const openRenameEditor = (e: React.MouseEvent, key: string) => {
    e.stopPropagation();
    if (renamingSeries === key) {
      setRenamingSeries(null);
      return;
    }
    setRenameDraft(key === GENERAL_SERIES_KEY ? '' : key);
    setRenameError(null);
    setConfirmSeriesDelete(null);
    setEditingSeriesLogo(null);
    setEditingSeriesModels(null);
    setRenamingSeries(key);
  };

  const handleRenameSubmit = async (e: React.FormEvent, key: string) => {
    e.preventDefault();
    e.stopPropagation();
    const clean = renameDraft.trim().slice(0, 60);
    if (!clean || !onRenameSeries) return;
    if (key !== GENERAL_SERIES_KEY && clean === key) {
      setRenamingSeries(null);
      setRenameError(null);
      return;
    }
    const isGeneral = key === GENERAL_SERIES_KEY;
    const oldFold = foldSeriesKey(key);
    const newFold = foldSeriesKey(clean);
    const collides = seriesList.some(
      (s) => foldSeriesKey(s) === newFold && (isGeneral || foldSeriesKey(s) !== oldFold)
    );
    if (collides) {
      setRenameError(
        t(
          'يوجد قسم آخر بنفس هذا الاسم. اختر اسماً مختلفاً لتجنب اختلاط الأكواد.',
          'Une autre série porte déjà ce nom. Choisissez un nom différent.',
          'Another series already uses this name. Choose a different name.'
        )
      );
      return;
    }
    setRenameError(null);
    setBusy(true);
    try {
      await onRenameSeries(brand, key, clean);
      setRenamingSeries(null);
      setRenameDraft('');
    } finally {
      setBusy(false);
    }
  };

  const openBrandLogoEditor = () => {
    setBrandLogoDraft(getSafeBrandLogoUrl(brand) ?? '');
    setBrandLogoError(null);
    setShowAddForm(false);
    setEditingBrandModels(false);
    setEditingBrandLogo((v) => !v);
  };

  const openBrandModelsEditor = () => {
    setShowAddForm(false);
    setEditingBrandLogo(false);
    setEditingBrandModels((v) => !v);
  };

  const handleSaveBrandLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateBrandLogo) return;
    const trimmed = brandLogoDraft.trim().slice(0, 1000);
    if (trimmed && !isSafeMediaUrl(trimmed)) {
      setBrandLogoError(
        t(
          'أدخل رابط صورة صالح يبدأ بـ https:// أو http:// أو /',
          'Entrez une URL d’image valide commençant par https://, http:// ou /',
          'Enter a valid image URL starting with https://, http://, or /'
        )
      );
      return;
    }
    setBusy(true);
    setBrandLogoError(null);
    try {
      await onUpdateBrandLogo(brand, trimmed);
      setEditingBrandLogo(false);
    } finally {
      setBusy(false);
    }
  };

  const openSeriesLogoEditor = (e: React.MouseEvent, s: string) => {
    e.stopPropagation();
    if (editingSeriesLogo === s) {
      setEditingSeriesLogo(null);
      return;
    }
    setSeriesLogoDraft(getSafeSeriesLogoUrl(brand, s) ?? '');
    setSeriesLogoError(null);
    setConfirmSeriesDelete(null);
    setEditingSeriesModels(null);
    setRenamingSeries(null);
    setEditingSeriesLogo(s);
  };

  const openSeriesModelsEditor = (e: React.MouseEvent, s: string) => {
    e.stopPropagation();
    if (editingSeriesModels === s) {
      setEditingSeriesModels(null);
      return;
    }
    setSeriesModelDraft('');
    setConfirmSeriesDelete(null);
    setEditingSeriesLogo(null);
    setRenamingSeries(null);
    setEditingSeriesModels(s);
  };

  const handleSaveSeriesLogo = async (e: React.FormEvent, s: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!onUpdateSeriesLogo) return;
    const trimmed = seriesLogoDraft.trim().slice(0, 1000);
    if (trimmed && !isSafeMediaUrl(trimmed)) {
      setSeriesLogoError(
        t(
          'أدخل رابط صورة صالح يبدأ بـ https:// أو http:// أو /',
          'Entrez une URL d’image valide commençant par https://, http:// ou /',
          'Enter a valid image URL starting with https://, http://, or /'
        )
      );
      return;
    }
    setBusy(true);
    setSeriesLogoError(null);
    try {
      await onUpdateSeriesLogo(brand, s, trimmed);
      setEditingSeriesLogo(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb + Brand Header */}
      <div className="card-elevated rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724]">
        <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={onBackToBrands}
            className="font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
          >
            {t('الماركات', 'Marques', 'Brands')}
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{brandName}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={onBackToBrands}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-slate-700 transition-colors hover:border-[#0b63ce]/40 hover:bg-[#eff6ff] hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              aria-label={t('العودة للماركات', 'Retour aux marques', 'Back to brands')}
            >
              <BackChevron className="h-4 w-4" />
            </button>

            <BrandLogo brand={brand} size="lg" variant="primary" />

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-bold leading-tight text-slate-900 dark:text-slate-100">
                {brandName}
              </h1>
              <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {t(
                  `اختر السلسلة أولاً · ${seriesList.length} سلسلة · ${totalBrandCodes} كود${brandModels.length > 0 ? ` · ${brandModels.length} موديل` : ''}`,
                  `Choisissez une série · ${seriesList.length} série${seriesList.length > 1 ? 's' : ''} · ${totalBrandCodes} codes${brandModels.length > 0 ? ` · ${brandModels.length} mod.` : ''}`,
                  `Select a series · ${seriesList.length} series · ${totalBrandCodes} codes${brandModels.length > 0 ? ` · ${brandModels.length} models` : ''}`
                )}
              </p>
            </div>
          </div>

          {isAdmin && (
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              {onUpdateBrandLogo && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={openBrandLogoEditor}
                  className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                    editingBrandLogo
                      ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>{t('لوغو الماركة', 'Logo marque', 'Brand logo')}</span>
                </button>
              )}
              {onAddBrandModel && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={openBrandModelsEditor}
                  className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                    editingBrandModels
                      ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  <span>{t('موديلات الماركة', 'Modèles', 'Models')}</span>
                </button>
              )}
              {onAddSeries && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEditingBrandLogo(false);
                    setEditingBrandModels(false);
                    setShowAddForm((v) => !v);
                  }}
                  className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl bg-[#0b63ce] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t('إضافة سلسلة', 'Nouvelle série', 'Add series')}</span>
                </button>
              )}
              {!brand.isCustom && hasBuiltInOverrides && onResetBrandToDefaults && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleResetBrandClick()}
                  title={t(
                    'استعادة القسم الأصلي وإلغاء التعديلات السابقة',
                    'Restaurer la section d’origine et annuler les modifications',
                    'Restore original built-in section and clear overrides'
                  )}
                  className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                    confirmBrandReset
                      ? 'border-amber-600 bg-amber-600 text-white hover:bg-amber-700'
                      : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>
                    {confirmBrandReset
                      ? t('تأكيد الاستعادة؟', 'Confirmer ?', 'Confirm?')
                      : t('استعادة الأصل', 'Restaurer d’origine', 'Restore defaults')}
                  </span>
                </button>
              )}
              {onDeleteBrand && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDeleteBrandClick()}
                  className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                    confirmBrandDelete
                      ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                      : 'border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>
                    {confirmBrandDelete
                      ? t('تأكيد الحذف؟', 'Confirmer ?', 'Confirm?')
                      : t('حذف القسم', 'Supprimer', 'Delete')}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Prominent restore banner when a built-in brand has saved DB overrides or extra codes */}
        {isAdmin && !brand.isCustom && hasBuiltInOverrides && onResetBrandToDefaults && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-300/90 bg-amber-50/80 px-3.5 py-2.5 dark:border-amber-800/80 dark:bg-amber-950/35">
            <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
              {t(
                `توجد تعديلات أو أكواد مضافة محفوظة في قاعدة البيانات لقسم ${brandName}. اضغط لاستعادة السلاسل والأكواد الأصلية فقط.`,
                `Des modifications enregistrées affectent ${brandName}. Cliquez pour restaurer uniquement les séries et codes d’origine.`,
                `Saved database edits affect ${brandName}. Click to restore only the original built-in series and codes.`
              )}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResetBrandClick()}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors disabled:opacity-50 ${
                confirmBrandReset
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'border border-amber-400 bg-white text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>
                {confirmBrandReset
                  ? t('اضغط مجدداً للتأكيد', 'Cliquer pour confirmer', 'Click again to confirm')
                  : t('استعادة الأصل وتنظيف القسم', 'Restaurer et nettoyer', 'Restore & clean section')}
              </span>
            </button>
          </div>
        )}

        {/* Inline Brand Logo URL Editor */}
        {isAdmin && editingBrandLogo && onUpdateBrandLogo && (
          <form
            onSubmit={handleSaveBrandLogo}
            className="mt-3 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800"
          >
            <div className="flex flex-wrap items-center gap-2">
              {brandLogoDraft.trim() && isSafeMediaUrl(brandLogoDraft.trim()) && (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 ring-1 ring-slate-200 dark:ring-slate-700">
                  <img
                    src={brandLogoDraft.trim()}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </span>
              )}
              <input
                type="text"
                inputMode="url"
                maxLength={1000}
                value={brandLogoDraft}
                onChange={(e) => {
                  setBrandLogoDraft(e.target.value);
                  setBrandLogoError(null);
                }}
                placeholder="https://example.com/brand-logo.png"
                className="code-ltr h-9 min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {t('حفظ اللوغو', 'Enregistrer', 'Save')}
              </button>
              {getSafeBrandLogoUrl(brand) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await onUpdateBrandLogo(brand, '');
                      setBrandLogoDraft('');
                      setEditingBrandLogo(false);
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="h-9 rounded-xl border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400"
                >
                  {t('إزالة', 'Retirer', 'Remove')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditingBrandLogo(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                aria-label={t('إغلاق', 'Fermer', 'Close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {brandLogoError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{brandLogoError}</p>
            )}
          </form>
        )}

        {/* Inline Brand Models Editor */}
        {isAdmin && editingBrandModels && onAddBrandModel && (
          <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            <form onSubmit={handleAddBrandModelSubmit} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                maxLength={180}
                value={brandModelDraft}
                onChange={(e) => setBrandModelDraft(e.target.value)}
                placeholder={t(
                  'أضف موديل المكيف (مثال: CS12-AF, ASW-H12A4)...',
                  'Ajouter un modèle (ex. CS12-AF, ASW-H12A4)...',
                  'Add AC model (e.g. CS12-AF, ASW-H12A4)...'
                )}
                className="code-ltr h-9 min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={busy || !brandModelDraft.trim()}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {t('إضافة الموديل', 'Ajouter', 'Add model')}
              </button>
              <button
                type="button"
                onClick={() => setEditingBrandModels(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                aria-label={t('إغلاق', 'Fermer', 'Close')}
              >
                <X className="h-4 w-4" />
              </button>
            </form>
            {brandModels.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {brandModels.map((m) => {
                  const isRenamingThis = renamingBrandModel === m;
                  if (isRenamingThis && onRenameBrandModel) {
                    return (
                      <form
                        key={m}
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const next = renamingBrandModelDraft.trim();
                          if (!next) return;
                          setBusy(true);
                          try {
                            await onRenameBrandModel(brand, m, next);
                            setRenamingBrandModel(null);
                            setRenamingBrandModelDraft('');
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="inline-flex items-center gap-1"
                      >
                        <input
                          type="text"
                          autoFocus
                          maxLength={80}
                          value={renamingBrandModelDraft}
                          onChange={(e) => setRenamingBrandModelDraft(e.target.value)}
                          className="code-ltr h-7 w-32 rounded-lg border border-[#0b63ce] bg-white px-2 text-xs text-left dark:bg-slate-900"
                        />
                        <button
                          type="submit"
                          disabled={busy || !renamingBrandModelDraft.trim()}
                          className="flex h-7 items-center rounded-lg bg-[#0b63ce] px-2 text-[10px] font-bold text-white disabled:opacity-50"
                          aria-label={t('حفظ', 'Enregistrer', 'Save')}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingBrandModel(null);
                            setRenamingBrandModelDraft('');
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
                          aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </form>
                    );
                  }
                  return (
                    <span
                      key={m}
                      className="code-ltr inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {m}
                      {onRenameBrandModel && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setRenamingBrandModel(m);
                            setRenamingBrandModelDraft(m);
                          }}
                          aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                          className="text-slate-400 hover:text-[#0b63ce] disabled:opacity-50"
                        >
                          <Pencil className="h-2.5 w-2.5" />
                        </button>
                      )}
                      {onRemoveBrandModel && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              await onRemoveBrandModel(brand, m);
                            } finally {
                              setBusy(false);
                            }
                          }}
                          aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                          className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isAdmin && showAddForm && onAddSeries && (
          <form
            onSubmit={handleAddSubmit}
            className="mt-3 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                required
                maxLength={60}
                value={newSeriesName}
                onChange={(e) => setNewSeriesName(e.target.value)}
                placeholder={t(
                  'اسم السلسلة الجديدة (مثال: Tropical)',
                  'Nom de la nouvelle série (ex. Tropical)',
                  'New series name (e.g. Tropical)'
                )}
                className="h-9 min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={busy || !newSeriesName.trim()}
                className="h-9 rounded-xl bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
              >
                {t('حفظ السلسلة', 'Ajouter', 'Save')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewSeriesName('');
                  setNewSeriesModels('');
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                aria-label={t('إلغاء', 'Annuler', 'Cancel')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <input
                type="text"
                maxLength={320}
                value={newSeriesModels}
                onChange={(e) => setNewSeriesModels(e.target.value)}
                placeholder={t(
                  'الموديلات التي تعمل بنفس الأكواد (اختياري): CS12-AF, CS18-AF, CS24-AF',
                  'Modèles partageant les mêmes codes (optionnel) : CS12-AF, CS18-AF',
                  'Models sharing the same codes (optional): CS12-AF, CS18-AF'
                )}
                className="code-ltr h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t(
                  'افصل بين أسماء الموديلات بفاصلة — كل أكواد هذه السلسلة ستنطبق تلقائياً على جميع هذه الموديلات.',
                  'Séparez les modèles par des virgules — tous les codes de la série s’appliqueront automatiquement.',
                  'Separate models with commas — all codes in this series will automatically apply to every model listed.'
                )}
              </p>
            </div>
          </form>
        )}

        {/* Quick Brand-Level Models Bar (visible to technicians for accurate model selection) */}
        {brandModels.length > 0 && !editingBrandModels && (
          <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <Tag className="h-3.5 w-3.5 text-[#0b63ce] dark:text-blue-400" />
              <span>{t('موديلات هذه الماركة:', 'Modèles de cette marque :', 'Brand models:')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {brandModels.map((m) => {
                const isRenamingThis = isAdmin && renamingBrandModel === m;
                if (isRenamingThis && onRenameBrandModel) {
                  return (
                    <form
                      key={m}
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const next = renamingBrandModelDraft.trim();
                        if (!next) return;
                        setBusy(true);
                        try {
                          await onRenameBrandModel(brand, m, next);
                          setRenamingBrandModel(null);
                          setRenamingBrandModelDraft('');
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="inline-flex items-center gap-1"
                    >
                      <input
                        type="text"
                        autoFocus
                        maxLength={80}
                        value={renamingBrandModelDraft}
                        onChange={(e) => setRenamingBrandModelDraft(e.target.value)}
                        className="code-ltr h-7 w-32 rounded-lg border border-[#0b63ce] bg-white px-2 text-xs text-left dark:bg-slate-900"
                      />
                      <button
                        type="submit"
                        disabled={busy || !renamingBrandModelDraft.trim()}
                        className="flex h-7 items-center rounded-lg bg-[#0b63ce] px-2 text-[10px] font-bold text-white disabled:opacity-50"
                        aria-label={t('حفظ', 'Enregistrer', 'Save')}
                      >
                        <Check className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingBrandModel(null);
                          setRenamingBrandModelDraft('');
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
                        aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </form>
                  );
                }
                return (
                  <span
                    key={m}
                    className="code-ltr inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#0b63ce]/50 hover:bg-[#eff6ff] hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/50 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectModel?.(null, m)}
                      className="hover:underline"
                    >
                      {m}
                    </button>
                    {isAdmin && onRenameBrandModel && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setRenamingBrandModel(m);
                          setRenamingBrandModelDraft(m);
                        }}
                        aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                        className="text-slate-400 hover:text-[#0b63ce] disabled:opacity-50"
                      >
                        <Pencil className="h-2.5 w-2.5" />
                      </button>
                    )}
                    {isAdmin && onRemoveBrandModel && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await onRemoveBrandModel(brand, m);
                          } finally {
                            setBusy(false);
                          }
                        }}
                        aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                        className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Series Grid (strictly separated from codes) */}
      <div className="flex items-center gap-2 px-0.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-400">
          <Layers className="h-4 w-4" />
        </span>
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t('السلاسل المتاحة', 'Séries disponibles', 'Available series')}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {seriesList.map((s) => {
          const count = seriesCodeCounts[foldSeriesKey(s)] ?? 0;
          const isConfirming = confirmSeriesDelete === s;
          const isEditingLogo = editingSeriesLogo === s;
          const isEditingModels = editingSeriesModels === s;
          const isRenaming = renamingSeries === s;
          const hasLogo = Boolean(getSafeSeriesLogoUrl(brand, s));
          const seriesModelsList = getSeriesModels(brand, s);

          return (
            <div
              key={s}
              className="card-elevated overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all hover:border-[#0b63ce]/60 dark:border-slate-800 dark:bg-[#0f1724] dark:hover:border-blue-500/50"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setConfirmSeriesDelete(null);
                  onSelectSeries(s);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setConfirmSeriesDelete(null);
                    onSelectSeries(s);
                  }
                }}
                className="group flex min-h-[76px] cursor-pointer items-center gap-3.5 px-4 py-3.5 text-start transition-colors hover:bg-[#eff6ff]/35 active:scale-[0.99] dark:hover:bg-blue-950/25"
              >
                <SeriesLogo brand={brand} seriesName={s} size="lg" />

                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-bold leading-tight text-slate-900 dark:text-slate-100">
                    {s}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {t(
                      `${count} كود عطل${seriesModelsList.length > 0 ? ` · ${seriesModelsList.length} موديل` : ''}`,
                      `${count} code${count > 1 ? 's' : ''}${seriesModelsList.length > 0 ? ` · ${seriesModelsList.length} mod.` : ''}`,
                      `${count} code${count !== 1 ? 's' : ''}${seriesModelsList.length > 0 ? ` · ${seriesModelsList.length} models` : ''}`
                    )}
                  </div>
                  {seriesModelsList.length > 0 && !isEditingModels && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {seriesModelsList.slice(0, 3).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectModel) {
                              onSelectModel(s, m);
                            } else {
                              onSelectSeries(s);
                            }
                          }}
                          className="code-ltr rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 transition-colors hover:border-[#0b63ce]/50 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-blue-400"
                        >
                          {m}
                        </button>
                      ))}
                      {seriesModelsList.length > 3 && (
                        <span className="code-ltr px-1 py-0.5 text-[10px] font-semibold text-slate-400">
                          +{seriesModelsList.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                  {isAdmin && onRenameSeries && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => openRenameEditor(e, s)}
                      title={t('تعديل اسم السلسلة', 'Renommer la série', 'Rename series')}
                      aria-label={t(`تعديل ${s}`, `Renommer ${s}`, `Rename ${s}`)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
                        isRenaming
                          ? 'text-[#0b63ce] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40'
                          : 'text-slate-300 hover:bg-blue-50 hover:text-[#0b63ce] dark:text-slate-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400'
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {isAdmin && onAddSeriesModel && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => openSeriesModelsEditor(e, s)}
                      title={t('موديلات السلسلة', 'Modèles de la série', 'Series models')}
                      aria-label={t(`موديلات السلسلة ${s}`, `Modèles de ${s}`, `Models for ${s}`)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
                        isEditingModels || seriesModelsList.length > 0
                          ? 'text-[#0b63ce] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40'
                          : 'text-slate-300 hover:bg-blue-50 hover:text-[#0b63ce] dark:text-slate-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400'
                      }`}
                    >
                      <Tag className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {isAdmin && onUpdateSeriesLogo && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => openSeriesLogoEditor(e, s)}
                      title={t('تعديل لوغو السلسلة', 'Logo de la série', 'Set series logo')}
                      aria-label={t(`لوغو السلسلة ${s}`, `Logo de ${s}`, `Logo for ${s}`)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
                        isEditingLogo || hasLogo
                          ? 'text-[#0b63ce] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40'
                          : 'text-slate-300 hover:bg-blue-50 hover:text-[#0b63ce] dark:text-slate-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {isAdmin && (onDeleteSection || onRemoveSeries) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => void handleDeleteSeriesClick(e, s)}
                      title={t('حذف السلسلة وأكوادها', 'Supprimer la série et ses codes', 'Delete series and its codes')}
                      aria-label={t(`حذف السلسلة ${s}`, `Supprimer ${s}`, `Remove ${s}`)}
                      className={`flex h-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                        isConfirming
                          ? 'bg-red-600 text-white'
                          : 'text-slate-300 hover:bg-red-50 hover:text-red-600 dark:text-slate-600 dark:hover:bg-red-950/40 dark:hover:text-red-400'
                      }`}
                    >
                      {isConfirming ? t('تأكيد', 'OK', 'OK') : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  )}
                  <ForwardChevron className="h-5 w-5 text-slate-300 transition-transform group-hover:text-[#0b63ce] dark:text-slate-600 dark:group-hover:text-blue-400" />
                </div>
              </div>

              {isAdmin && isRenaming && onRenameSeries && (
                <form
                  onSubmit={(e) => void handleRenameSubmit(e, s)}
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <input
                    type="text"
                    maxLength={60}
                    value={renameDraft}
                    onChange={(e) => {
                      setRenameDraft(e.target.value);
                      setRenameError(null);
                    }}
                    placeholder={t('الاسم الجديد للسلسلة', 'Nouveau nom de la série', 'New series name')}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={busy || !renameDraft.trim()}
                    className="h-8 shrink-0 rounded-lg bg-[#0b63ce] px-2.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                  >
                    {t('حفظ', 'OK', 'Save')}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRenamingSeries(null);
                      setRenameError(null);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-white dark:border-slate-700 dark:hover:bg-slate-800"
                    aria-label={t('إغلاق', 'Fermer', 'Close')}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  {renameError && (
                    <p className="w-full text-[11px] font-medium text-red-600 dark:text-red-400">
                      {renameError}
                    </p>
                  )}
                </form>
              )}

              {isAdmin && isEditingModels && onAddSeriesModel && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t(
                      `موديلات تشترك في نفس أكواد «${s}» (افصل بفاصلة):`,
                      `Modèles partageant les mêmes codes que « ${s} » :`,
                      `Models sharing the same codes for “${s}”:`
                    )}
                  </p>
                  <form
                    onSubmit={(e) => void handleAddSeriesModelSubmit(e, s)}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      maxLength={180}
                      value={seriesModelDraft}
                      onChange={(e) => setSeriesModelDraft(e.target.value)}
                      placeholder={t(
                        'CS12-AF, CS18-AF, CS24-AF...',
                        'CS12-AF, CS18-AF, CS24-AF...',
                        'CS12-AF, CS18-AF, CS24-AF...'
                      )}
                      className="code-ltr h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={busy || !seriesModelDraft.trim()}
                      className="h-8 shrink-0 rounded-lg bg-[#0b63ce] px-2.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                    >
                      {t('إضافة', 'OK', 'Add')}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSeriesModels(null);
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-white dark:border-slate-700"
                      aria-label={t('إغلاق', 'Fermer', 'Close')}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </form>
                  {seriesModelsList.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {seriesModelsList.map((m) => {
                        const isRenamingThis =
                          renamingSeriesModel?.series === s && renamingSeriesModel?.model === m;
                        if (isRenamingThis && onRenameSeriesModel) {
                          return (
                            <form
                              key={m}
                              onSubmit={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const next = renamingSeriesModelDraft.trim();
                                if (!next) return;
                                setBusy(true);
                                try {
                                  await onRenameSeriesModel(brand, s, m, next);
                                  setRenamingSeriesModel(null);
                                  setRenamingSeriesModelDraft('');
                                } finally {
                                  setBusy(false);
                                }
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1"
                            >
                              <input
                                type="text"
                                autoFocus
                                maxLength={80}
                                value={renamingSeriesModelDraft}
                                onChange={(e) => setRenamingSeriesModelDraft(e.target.value)}
                                className="code-ltr h-6 w-28 rounded border border-[#0b63ce] bg-white px-1.5 text-[11px] text-left dark:bg-slate-900"
                              />
                              <button
                                type="submit"
                                disabled={busy || !renamingSeriesModelDraft.trim()}
                                className="flex h-6 items-center rounded bg-[#0b63ce] px-1.5 text-[10px] font-bold text-white disabled:opacity-50"
                                aria-label={t('حفظ', 'Enregistrer', 'Save')}
                              >
                                <Check className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRenamingSeriesModel(null);
                                  setRenamingSeriesModelDraft('');
                                }}
                                className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 dark:border-slate-700"
                                aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </form>
                          );
                        }
                        return (
                          <span
                            key={m}
                            className="code-ltr inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          >
                            {m}
                            {onRenameSeriesModel && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRenamingSeriesModel({ series: s, model: m });
                                  setRenamingSeriesModelDraft(m);
                                }}
                                aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                                className="text-slate-400 hover:text-[#0b63ce] disabled:opacity-50"
                              >
                                <Pencil className="h-2.5 w-2.5" />
                              </button>
                            )}
                            {onRemoveSeriesModel && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  setBusy(true);
                                  try {
                                    await onRemoveSeriesModel(brand, s, m);
                                  } finally {
                                    setBusy(false);
                                  }
                                }}
                                aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                                className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {isAdmin && isEditingLogo && onUpdateSeriesLogo && (
                <form
                  onSubmit={(e) => void handleSaveSeriesLogo(e, s)}
                  onClick={(e) => e.stopPropagation()}
                  className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      inputMode="url"
                      maxLength={1000}
                      value={seriesLogoDraft}
                      onChange={(e) => {
                        setSeriesLogoDraft(e.target.value);
                        setSeriesLogoError(null);
                      }}
                      placeholder="https://example.com/series-logo.png"
                      className="code-ltr h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="h-8 shrink-0 rounded-lg bg-[#0b63ce] px-2.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                    >
                      {t('حفظ', 'OK', 'Save')}
                    </button>
                    {hasLogo && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async (e) => {
                          e.stopPropagation();
                          setBusy(true);
                          try {
                            await onUpdateSeriesLogo(brand, s, '');
                            setEditingSeriesLogo(null);
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60"
                        title={t('إزالة اللوغو', 'Retirer le logo', 'Remove logo')}
                        aria-label={t('إزالة اللوغو', 'Retirer le logo', 'Remove logo')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSeriesLogo(null);
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-white dark:border-slate-700"
                      aria-label={t('إغلاق', 'Fermer', 'Close')}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {seriesLogoError && (
                    <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                      {seriesLogoError}
                    </p>
                  )}
                </form>
              )}
            </div>
          );
        })}

        {unassignedCount > 0 && (() => {
          const isGeneralRenaming = renamingSeries === GENERAL_SERIES_KEY;
          const isGeneralConfirming = confirmSeriesDelete === GENERAL_SERIES_KEY;
          return (
            <div className="card-elevated overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/70 transition-all hover:border-[#0b63ce]/60 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-500/50">
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setConfirmSeriesDelete(null);
                  onSelectSeries(GENERAL_SERIES_KEY);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setConfirmSeriesDelete(null);
                    onSelectSeries(GENERAL_SERIES_KEY);
                  }
                }}
                className="group flex min-h-[76px] cursor-pointer items-center gap-3.5 px-4 py-3.5 text-start transition-colors hover:bg-[#eff6ff]/35 active:scale-[0.99] dark:hover:bg-blue-950/25"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200/80 text-slate-600 transition-colors group-hover:bg-[#0b63ce] group-hover:text-white dark:bg-slate-800 dark:text-slate-300">
                  <Layers className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-bold leading-tight text-slate-900 dark:text-slate-100">
                    {t('أكواد عامة', 'Codes généraux', 'General codes')}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {t(
                      `${unassignedCount} كود بدون سلسلة محددة`,
                      `${unassignedCount} code${unassignedCount > 1 ? 's' : ''} sans série`,
                      `${unassignedCount} code${unassignedCount !== 1 ? 's' : ''} without series`
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                  {isAdmin && onRenameSeries && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => openRenameEditor(e, GENERAL_SERIES_KEY)}
                      title={t(
                        'تسمية أو نقل إلى سلسلة',
                        'Renommer / déplacer vers une série',
                        'Rename / move to series'
                      )}
                      aria-label={t(
                        'تسمية الأكواد العامة',
                        'Renommer les codes généraux',
                        'Rename general codes'
                      )}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
                        isGeneralRenaming
                          ? 'text-[#0b63ce] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40'
                          : 'text-slate-400 hover:bg-blue-50 hover:text-[#0b63ce] dark:text-slate-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-400'
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {isAdmin && onDeleteSection && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => void handleDeleteSeriesClick(e, GENERAL_SERIES_KEY)}
                      title={t(
                        'حذف / إخفاء جميع الأكواد العامة',
                        'Supprimer / masquer les codes généraux',
                        'Delete / hide general codes'
                      )}
                      aria-label={t(
                        'حذف الأكواد العامة',
                        'Supprimer les codes généraux',
                        'Delete general codes'
                      )}
                      className={`flex h-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                        isGeneralConfirming
                          ? 'bg-red-600 text-white'
                          : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400'
                      }`}
                    >
                      {isGeneralConfirming ? t('تأكيد', 'OK', 'OK') : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  )}
                  <ForwardChevron className="h-5 w-5 text-slate-300 transition-transform group-hover:text-[#0b63ce] dark:text-slate-600 dark:group-hover:text-blue-400" />
                </div>
              </div>

              {isAdmin && isGeneralRenaming && onRenameSeries && (
                <form
                  onSubmit={(e) => void handleRenameSubmit(e, GENERAL_SERIES_KEY)}
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-wrap items-center gap-1.5 border-t border-slate-200/80 bg-white/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <input
                    type="text"
                    maxLength={60}
                    value={renameDraft}
                    onChange={(e) => {
                      setRenameDraft(e.target.value);
                      setRenameError(null);
                    }}
                    placeholder={t(
                      'اسم السلسلة لنقل الأكواد العامة إليها...',
                      'Nom de la série cible...',
                      'Target series name...'
                    )}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={busy || !renameDraft.trim()}
                    className="h-8 shrink-0 rounded-lg bg-[#0b63ce] px-2.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                  >
                    {t('حفظ', 'OK', 'Save')}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRenamingSeries(null);
                      setRenameError(null);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    aria-label={t('إغلاق', 'Fermer', 'Close')}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  {renameError && (
                    <p className="w-full text-[11px] font-medium text-red-600 dark:text-red-400">
                      {renameError}
                    </p>
                  )}
                </form>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

