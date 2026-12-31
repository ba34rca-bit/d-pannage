import { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Pencil,
  Plus,
  Trash2,
  Wind,
  X,
} from 'lucide-react';
import type { Brand, SystemType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';
import { getSafeBrandLogoUrl, getSafeSeriesLogoUrl, isSafeMediaUrl } from '../utils/branding';

export function getSystemTypeLabel(
  systemType: SystemType,
  t: (ar: string, fr: string, en: string) => string
): string {
  if (systemType === 'multi_split') return t('Multi-Split', 'Multi-Split', 'Multi-Split');
  if (systemType === 'hvac') return t('HVAC', 'HVAC', 'HVAC');
  return t('مكيفات السبليت', 'Climatiseurs Split', 'Split AC');
}

interface BrandBrowserBarProps {
  brands: Brand[];
  codeCountByBrand: Record<string, number>;
  seriesCountByBrand: Record<string, number>;
  activeSystemType: SystemType;
  sectionCounts: Record<SystemType, { brands: number; codes: number }>;
  onSelectSystemType: (systemType: SystemType) => void;
  onBrowseSectionCodes: (systemType: SystemType) => void;
  onOpenAddBrand?: (systemType: SystemType) => void;
  onOpenAddCode?: (systemType: SystemType) => void;
  sectionDescriptions?: Partial<Record<SystemType, string>>;
  onSaveSectionDescriptions?: (next: Record<SystemType, string>) => Promise<void>;
  isAdmin?: boolean;
  onEnterBrand: (brandId: string) => void;
  onDeleteBrand?: (brand: Brand) => Promise<void>;
  onUpdateBrandLogo?: (brand: Brand, logoUrl: string) => Promise<void>;
}

export function getBrandInitials(brand: Brand): string {
  const source = (brand.nameEn || brand.nameAr || 'AC')
    .replace(/[^a-zA-Z0-9\u0600-\u06FF\s]/g, '')
    .trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function BrandLogo({
  brand,
  size = 'md',
  variant = 'default',
  className = '',
}: {
  brand: Brand;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary';
  className?: string;
}) {
  const logoUrl = getSafeBrandLogoUrl(brand);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const sizeClass =
    size === 'sm' ? 'h-8 w-8 rounded-lg text-[10px]' : size === 'lg' ? 'h-11 w-11 rounded-xl text-sm' : 'h-10 w-10 rounded-xl text-xs';

  if (logoUrl && !imgFailed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden bg-white p-1 ring-1 ring-slate-200/90 dark:bg-white dark:ring-slate-700 ${sizeClass} ${className}`}
      >
        <img
          src={logoUrl}
          alt={brand.nameEn || brand.nameAr}
          className="h-full w-full object-contain"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  const fallbackClass =
    variant === 'primary'
      ? 'bg-[#0b63ce] text-white'
      : 'bg-slate-100 text-[#0b63ce] ring-1 ring-slate-200/80 transition-colors group-hover:bg-[#0b63ce] group-hover:text-white group-hover:ring-[#0b63ce] dark:bg-slate-800/90 dark:text-blue-400 dark:ring-slate-700';

  return (
    <span
      className={`code-ltr flex shrink-0 items-center justify-center font-extrabold ${sizeClass} ${fallbackClass} ${className}`}
    >
      {getBrandInitials(brand)}
    </span>
  );
}

export function SeriesLogo({
  brand,
  seriesName,
  size = 'md',
  className = '',
}: {
  brand: Brand;
  seriesName: string;
  size?: 'xs' | 'md' | 'lg';
  className?: string;
}) {
  const logoUrl = getSafeSeriesLogoUrl(brand, seriesName);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const sizeClass =
    size === 'xs'
      ? 'h-4 w-4 rounded-[4px]'
      : size === 'lg'
      ? 'h-11 w-11 rounded-xl'
      : 'h-10 w-10 rounded-xl';

  if (logoUrl && !imgFailed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden bg-white ring-1 ring-slate-200/90 dark:bg-white dark:ring-slate-700 ${
          size === 'xs' ? 'p-[1px]' : 'p-1'
        } ${sizeClass} ${className}`}
      >
        <img
          src={logoUrl}
          alt={seriesName}
          className="h-full w-full object-contain"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  if (size === 'xs') return null;

  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-blue-50 text-[#0b63ce] ring-1 ring-blue-100 transition-colors group-hover:bg-[#0b63ce] group-hover:text-white dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-900/60 ${sizeClass} ${className}`}
    >
      <FolderOpen className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
    </span>
  );
}

export function BrandBrowserBar({
  brands,
  codeCountByBrand,
  seriesCountByBrand,
  activeSystemType,
  sectionCounts,
  onSelectSystemType,
  onBrowseSectionCodes,
  onOpenAddBrand,
  onOpenAddCode,
  sectionDescriptions,
  onSaveSectionDescriptions,
  isAdmin = false,
  onEnterBrand,
  onDeleteBrand,
  onUpdateBrandLogo,
}: BrandBrowserBarProps) {
  const { lang, dir, t } = useLanguage();
  const ForwardIcon = dir === 'ltr' ? ChevronRight : ChevronLeft;
  const [confirmBrandId, setConfirmBrandId] = useState<string | null>(null);
  const [busyBrandId, setBusyBrandId] = useState<string | null>(null);
  const [editingLogoBrandId, setEditingLogoBrandId] = useState<string | null>(null);
  const [logoDraft, setLogoDraft] = useState('');
  const [logoError, setLogoError] = useState<string | null>(null);
  const [showDescEditor, setShowDescEditor] = useState(false);
  const [descDraft, setDescDraft] = useState<Record<SystemType, string>>({
    split: '',
    multi_split: '',
    hvac: '',
  });
  const [savingDesc, setSavingDesc] = useState(false);
  const [descSavedMsg, setDescSavedMsg] = useState(false);

  const openDescEditor = () => {
    setDescDraft({
      split: sectionDescriptions?.split ?? '',
      multi_split: sectionDescriptions?.multi_split ?? '',
      hvac: sectionDescriptions?.hvac ?? '',
    });
    setDescSavedMsg(false);
    setShowDescEditor((prev) => !prev);
  };

  const handleSaveDescSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveSectionDescriptions) return;
    setSavingDesc(true);
    try {
      await onSaveSectionDescriptions({
        split: descDraft.split.trim().slice(0, 160),
        multi_split: descDraft.multi_split.trim().slice(0, 160),
        hvac: descDraft.hvac.trim().slice(0, 160),
      });
      setDescSavedMsg(true);
      setTimeout(() => {
        setDescSavedMsg(false);
        setShowDescEditor(false);
      }, 900);
    } finally {
      setSavingDesc(false);
    }
  };

  const handleDeleteClick = async (e: React.MouseEvent, brand: Brand) => {
    e.stopPropagation();
    if (!onDeleteBrand) return;
    setEditingLogoBrandId(null);
    if (confirmBrandId !== brand.id) {
      setConfirmBrandId(brand.id);
      return;
    }
    setBusyBrandId(brand.id);
    try {
      await onDeleteBrand(brand);
      setConfirmBrandId(null);
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleToggleLogoEditor = (e: React.MouseEvent, brand: Brand) => {
    e.stopPropagation();
    setConfirmBrandId(null);
    setLogoError(null);
    if (editingLogoBrandId === brand.id) {
      setEditingLogoBrandId(null);
      return;
    }
    setLogoDraft(getSafeBrandLogoUrl(brand) ?? '');
    setEditingLogoBrandId(brand.id);
  };

  const handleSaveLogo = async (e: React.FormEvent, brand: Brand) => {
    e.preventDefault();
    e.stopPropagation();
    if (!onUpdateBrandLogo) return;
    const trimmed = logoDraft.trim().slice(0, 1000);
    if (trimmed && !isSafeMediaUrl(trimmed)) {
      setLogoError(
        t(
          'أدخل رابط صورة صالح يبدأ بـ https:// أو http:// أو /',
          'Entrez une URL d’image valide commençant par https://, http:// ou /',
          'Enter a valid image URL starting with https://, http://, or /'
        )
      );
      return;
    }
    setBusyBrandId(brand.id);
    setLogoError(null);
    try {
      await onUpdateBrandLogo(brand, trimmed);
      setEditingLogoBrandId(null);
    } finally {
      setBusyBrandId(null);
    }
  };

  const sections: Array<{
    id: SystemType;
    label: string;
    subtitle: string;
    icon: typeof Wind;
    activeClass: string;
    activeSubtitleClass: string;
    activeCountClass: string;
    iconBgActive: string;
    iconBgIdle: string;
  }> = [
    {
      id: 'split',
      label: t('مكيفات السبليت', 'Climatiseurs Split', 'Split AC'),
      subtitle:
        sectionDescriptions?.split?.trim() ||
        t('أجهزة سبليت وإنفرتر', 'Monosplit & Inverter', 'Monosplit & Inverter'),
      icon: Wind,
      activeClass: 'border-[#0b63ce] bg-[#0b63ce] text-white shadow-sm',
      activeSubtitleClass: 'text-blue-100',
      activeCountClass: 'text-blue-200',
      iconBgActive: 'bg-[#094fa6] text-white',
      iconBgIdle: 'bg-blue-50 text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-400',
    },
    {
      id: 'multi_split',
      label: 'Multi-Split',
      subtitle:
        sectionDescriptions?.multi_split?.trim() ||
        t('وحدة خارجية متعددة', 'Multi-unités intérieures', 'Multi-zone units'),
      icon: Layers,
      activeClass: 'border-teal-700 bg-teal-700 text-white shadow-sm',
      activeSubtitleClass: 'text-teal-100',
      activeCountClass: 'text-teal-200',
      iconBgActive: 'bg-teal-800 text-white',
      iconBgIdle: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400',
    },
    {
      id: 'hvac',
      label: 'HVAC',
      subtitle:
        sectionDescriptions?.hvac?.trim() ||
        t('مركزي · VRV · VRF · تشيلر', 'VRV/VRF · Gainable · Chiller', 'VRV/VRF · Ducted · Chiller'),
      icon: Building2,
      activeClass: 'border-indigo-700 bg-indigo-700 text-white shadow-sm',
      activeSubtitleClass: 'text-indigo-100',
      activeCountClass: 'text-indigo-200',
      iconBgActive: 'bg-indigo-800 text-white',
      iconBgIdle: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400',
    },
  ];

  const activeSectionMeta = sections.find((s) => s.id === activeSystemType) ?? sections[0];
  const activeSectionCodeCount = sectionCounts[activeSystemType]?.codes ?? 0;

  return (
    <section
      aria-label={t('اختيار القسم والماركة', 'Choisir la section et la marque', 'Choose section and brand')}
      className="space-y-4"
    >
      {/* Three Main System Sections: Split AC, Multi-Split, HVAC */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSystemType === section.id;
          const counts = sectionCounts[section.id] ?? { brands: 0, codes: 0 };
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelectSystemType(section.id)}
              aria-pressed={isActive}
              className={`card-elevated flex min-h-[82px] items-start gap-3 rounded-2xl border px-3.5 py-3 text-start transition-colors active:scale-[0.985] ${
                isActive
                  ? section.activeClass
                  : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0f1724] dark:text-slate-100 dark:hover:border-slate-700'
              }`}
            >
              <span
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  isActive ? section.iconBgActive : section.iconBgIdle
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm font-bold leading-tight ${
                    isActive ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {section.label}
                </span>
                <span
                  className={`mt-0.5 line-clamp-2 block text-[11.5px] leading-snug ${
                    isActive ? section.activeSubtitleClass : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {section.subtitle}
                </span>
                <span
                  className={`mt-1 block truncate text-[11px] font-medium tabular-nums ${
                    isActive ? section.activeCountClass : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t(
                    `${counts.brands} ماركة · ${counts.codes} كود`,
                    `${counts.brands} marque${counts.brands > 1 ? 's' : ''} · ${counts.codes} code${counts.codes > 1 ? 's' : ''}`,
                    `${counts.brands} brand${counts.brands !== 1 ? 's' : ''} · ${counts.codes} code${counts.codes !== 1 ? 's' : ''}`
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Inline Admin Editor for Section Descriptions */}
      {isAdmin && showDescEditor && onSaveSectionDescriptions && (
        <form
          onSubmit={handleSaveDescSubmit}
          className="card-elevated space-y-3 rounded-2xl border border-[#0b63ce]/30 bg-white p-4 dark:border-blue-500/40 dark:bg-[#0f1724]"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'تعديل وصف الأقسام الثلاثة',
                'Modifier les descriptions des 3 sections',
                'Edit descriptions for the 3 sections'
              )}
            </h3>
            <button
              type="button"
              onClick={() => setShowDescEditor(false)}
              aria-label={t('إغلاق', 'Fermer', 'Close')}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {([
              {
                id: 'split' as SystemType,
                label: t('مكيفات السبليت', 'Climatiseurs Split', 'Split AC'),
                placeholder: t('أجهزة سبليت وإنفرتر', 'Monosplit & Inverter', 'Monosplit & Inverter'),
              },
              {
                id: 'multi_split' as SystemType,
                label: 'Multi-Split',
                placeholder: t('وحدة خارجية متعددة', 'Multi-unités intérieures', 'Multi-zone units'),
              },
              {
                id: 'hvac' as SystemType,
                label: 'HVAC',
                placeholder: t('مركزي · VRV · VRF · تشيلر', 'VRV/VRF · Gainable · Chiller', 'VRV/VRF · Ducted · Chiller'),
              },
            ]).map((item) => (
              <div key={item.id}>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {item.label}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={descDraft[item.id]}
                  onChange={(e) =>
                    setDescDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder={item.placeholder}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {t(
                'اترك الحقل فارغاً لاستخدام الوصف الافتراضي.',
                'Laissez vide pour utiliser la description par défaut.',
                'Leave blank to use the default description.'
              )}
            </span>
            <button
              type="submit"
              disabled={savingDesc}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b63ce] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6] disabled:opacity-60"
            >
              {descSavedMsg ? <Check className="h-3.5 w-3.5" /> : null}
              <span>
                {descSavedMsg
                  ? t('تم الحفظ', 'Enregistré', 'Saved')
                  : t('حفظ الأوصاف', 'Enregistrer', 'Save')}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Section Header + Browse All Codes in Active Section */}
      <div className="flex flex-wrap items-start justify-between gap-2 px-0.5">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-400">
            <LayoutGrid className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
              {activeSectionMeta.label}
              <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t(`${brands.length} ماركة`, `${brands.length} marque${brands.length > 1 ? 's' : ''}`, `${brands.length} brand${brands.length !== 1 ? 's' : ''}`)}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {activeSectionMeta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isAdmin && onSaveSectionDescriptions && (
            <button
              type="button"
              onClick={openDescEditor}
              title={t('تعديل وصف الأقسام', 'Modifier les descriptions', 'Edit section descriptions')}
              className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                showDescEditor
                  ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Pencil className="h-3 w-3" />
              <span className="hidden sm:inline">
                {t('وصف الأقسام', 'Descriptions', 'Descriptions')}
              </span>
            </button>
          )}
          {activeSectionCodeCount > 0 && (
            <button
              type="button"
              onClick={() => onBrowseSectionCodes(activeSystemType)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0b63ce] transition-colors hover:border-[#0b63ce]/40 hover:bg-[#eff6ff] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-blue-950/40"
            >
              <span>
                {t(
                  `عرض كل الأكواد (${activeSectionCodeCount})`,
                  `Voir les ${activeSectionCodeCount} codes`,
                  `Browse all (${activeSectionCodeCount})`
                )}
              </span>
              <ForwardIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {brands.length === 0 ? (
        <div className="card-elevated rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-10 text-center dark:border-slate-700 dark:bg-[#0f1724]/60">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {t(
              `لا توجد ماركات مضافة بعد في قسم «${activeSectionMeta.label}»`,
              `Aucune marque enregistrée dans « ${activeSectionMeta.label} » pour le moment`,
              `No brands added in “${activeSectionMeta.label}” yet`
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeSectionMeta.subtitle}
          </p>
          {isAdmin && (onOpenAddBrand || onOpenAddCode) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {onOpenAddBrand && (
                <button
                  type="button"
                  onClick={() => onOpenAddBrand(activeSystemType)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0b63ce] px-4 text-xs font-bold text-white transition-colors hover:bg-[#094fa6]"
                >
                  <Plus className="h-4 w-4" />
                  {t('إضافة ماركة', 'Ajouter une marque', 'Add brand')}
                </button>
              )}
              {onOpenAddCode && (
                <button
                  type="button"
                  onClick={() => onOpenAddCode(activeSystemType)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Plus className="h-4 w-4" />
                  {t('إضافة كود عطل', 'Ajouter un code', 'Add error code')}
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
          {brands.map((brand) => {
            const count = codeCountByBrand[brand.id] ?? 0;
            const seriesCount = seriesCountByBrand[brand.id] ?? 0;
            const name = getBrandDisplayName(brand, lang, brand.id);
            const isConfirming = confirmBrandId === brand.id;
            const isBusy = busyBrandId === brand.id;
          const isEditingLogo = editingLogoBrandId === brand.id;
          const hasLogo = Boolean(getSafeBrandLogoUrl(brand));

          return (
            <div
              key={brand.id}
              className="card-elevated overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all hover:border-[#0b63ce]/50 dark:border-slate-800 dark:bg-[#0f1724] dark:hover:border-blue-500/50"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setConfirmBrandId(null);
                  onEnterBrand(brand.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setConfirmBrandId(null);
                    onEnterBrand(brand.id);
                  }
                }}
                className="group flex min-h-[68px] cursor-pointer items-center gap-3 px-3.5 py-3 text-start transition-colors hover:bg-[#eff6ff]/35 active:scale-[0.99] dark:hover:bg-blue-950/25"
              >
                <BrandLogo brand={brand} size="md" variant="default" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold leading-tight text-slate-900 dark:text-slate-100">
                    {name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {seriesCount > 0
                      ? t(
                          `${seriesCount} سلسلة · ${count} كود`,
                          `${seriesCount} série${seriesCount > 1 ? 's' : ''} · ${count} codes`,
                          `${seriesCount} series · ${count} codes`
                        )
                      : t(`${count} كود`, `${count} codes`, `${count} codes`)}
                  </span>
                </span>

                <div className="flex shrink-0 items-center gap-0.5">
                  {isAdmin && onUpdateBrandLogo && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => handleToggleLogoEditor(e, brand)}
                      title={t('لوغو الماركة', 'Logo de la marque', 'Brand logo')}
                      aria-label={t(`لوغو ${name}`, `Logo ${name}`, `Logo for ${name}`)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
                        isEditingLogo || hasLogo
                          ? 'text-[#0b63ce] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40'
                          : 'text-slate-300 hover:bg-blue-50 hover:text-[#0b63ce] dark:text-slate-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {isAdmin && onDeleteBrand && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => void handleDeleteClick(e, brand)}
                      title={
                        brand.isCustom
                          ? t('حذف الماركة', 'Supprimer la marque', 'Delete brand')
                          : t('إخفاء / حذف قسم الماركة', 'Masquer la marque', 'Hide / delete brand')
                      }
                      aria-label={t('حذف الماركة', 'Supprimer la marque', 'Delete brand')}
                      className={`flex h-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                        isConfirming
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'text-slate-300 hover:bg-red-50 hover:text-red-600 dark:text-slate-600 dark:hover:bg-red-950/40 dark:hover:text-red-400'
                      }`}
                    >
                      {isConfirming ? t('تأكيد', 'OK', 'OK') : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  )}
                  <ForwardIcon className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:text-[#0b63ce] dark:text-slate-600 dark:group-hover:text-blue-400" />
                </div>
              </div>

              {isAdmin && isEditingLogo && onUpdateBrandLogo && (
                <form
                  onSubmit={(e) => void handleSaveLogo(e, brand)}
                  onClick={(e) => e.stopPropagation()}
                  className="space-y-2 border-t border-slate-100 bg-slate-50/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5">
                    {logoDraft.trim() && isSafeMediaUrl(logoDraft.trim()) && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 ring-1 ring-slate-200 dark:ring-slate-700">
                        <img
                          src={logoDraft.trim()}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>
                    )}
                    <input
                      type="text"
                      inputMode="url"
                      maxLength={1000}
                      value={logoDraft}
                      onChange={(e) => {
                        setLogoDraft(e.target.value);
                        setLogoError(null);
                      }}
                      placeholder="https://example.com/logo.png"
                      className="code-ltr h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-left text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg bg-[#0b63ce] px-2.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                      aria-label={t('حفظ اللوغو', 'Enregistrer', 'Save')}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    {hasLogo && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async (e) => {
                          e.stopPropagation();
                          setBusyBrandId(brand.id);
                          try {
                            await onUpdateBrandLogo(brand, '');
                            setLogoDraft('');
                            setEditingLogoBrandId(null);
                          } finally {
                            setBusyBrandId(null);
                          }
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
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
                        setEditingLogoBrandId(null);
                        setLogoError(null);
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-white dark:border-slate-700 dark:hover:bg-slate-800"
                      aria-label={t('إغلاق', 'Fermer', 'Close')}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {logoError && (
                    <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                      {logoError}
                    </p>
                  )}
                </form>
              )}
            </div>
          );
        })}
        </div>
      )}
    </section>
  );
}
