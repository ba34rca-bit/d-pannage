import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FolderOpen, LayoutGrid, Trash2 } from 'lucide-react';
import type { Brand } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';
import { getSafeBrandLogoUrl, getSafeSeriesLogoUrl } from '../utils/branding';

interface BrandBrowserBarProps {
  brands: Brand[];
  codeCountByBrand: Record<string, number>;
  seriesCountByBrand: Record<string, number>;
  totalCodes: number;
  isAdmin?: boolean;
  onEnterBrand: (brandId: string) => void;
  onDeleteBrand?: (brand: Brand) => Promise<void>;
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
  totalCodes,
  isAdmin = false,
  onEnterBrand,
  onDeleteBrand,
}: BrandBrowserBarProps) {
  const { lang, dir, t } = useLanguage();
  const ForwardIcon = dir === 'ltr' ? ChevronRight : ChevronLeft;
  const [confirmBrandId, setConfirmBrandId] = useState<string | null>(null);
  const [busyBrandId, setBusyBrandId] = useState<string | null>(null);

  const handleDeleteClick = async (e: React.MouseEvent, brand: Brand) => {
    e.stopPropagation();
    if (!onDeleteBrand) return;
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

  return (
    <section
      aria-label={t('اختيار الماركة', 'Choisir une marque', 'Choose a brand')}
      className="space-y-3"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-400">
            <LayoutGrid className="h-4 w-4" />
          </span>
          <h2 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
            {t('اختر الماركة', 'Choisissez une marque', 'Choose a brand')}
          </h2>
        </div>
        <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
          {t(`${brands.length} ماركة`, `${brands.length} marques`, `${brands.length} brands`)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onEnterBrand('all')}
        className="card-elevated flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-[#0b63ce]/25 bg-gradient-to-l from-[#0b63ce] to-[#1a73e8] px-4 py-3 text-start text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.985]"
      >
        <span className="code-ltr flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-xs font-extrabold tracking-tight text-white">
          ALL
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold leading-tight">
            {t('جميع الماركات', 'Toutes les marques', 'All brands')}
          </span>
          <span className="mt-0.5 block truncate text-xs text-blue-100 tabular-nums">
            {t(
              `تصفح كافة الأكواد (${totalCodes} كود)`,
              `Parcourir les ${totalCodes} codes erreur`,
              `Browse all ${totalCodes} error codes`
            )}
          </span>
        </span>
        <ForwardIcon className="h-5 w-5 shrink-0 text-white/85" />
      </button>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
        {brands.map((brand) => {
          const count = codeCountByBrand[brand.id] ?? 0;
          const seriesCount = seriesCountByBrand[brand.id] ?? 0;
          const name = getBrandDisplayName(brand, lang, brand.id);
          const isConfirming = confirmBrandId === brand.id;
          const isBusy = busyBrandId === brand.id;

          return (
            <div
              key={brand.id}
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
              className="card-elevated group flex min-h-[68px] cursor-pointer items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-3 text-start transition-all hover:border-[#0b63ce]/50 hover:bg-[#eff6ff]/35 active:scale-[0.985] dark:border-slate-800 dark:bg-[#0f1724] dark:hover:border-blue-500/50 dark:hover:bg-blue-950/25"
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

              <div className="flex shrink-0 items-center gap-1">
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
          );
        })}
      </div>
    </section>
  );
}
