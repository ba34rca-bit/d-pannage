import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import type { Brand } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';

interface BrandBrowserBarProps {
  brands: Brand[];
  codeCountByBrand: Record<string, number>;
  totalCodes: number;
  onEnterBrand: (brandId: string) => void;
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

export function BrandBrowserBar({
  brands,
  codeCountByBrand,
  totalCodes,
  onEnterBrand,
}: BrandBrowserBarProps) {
  const { lang, dir, t } = useLanguage();
  const ForwardIcon = dir === 'ltr' ? ChevronRight : ChevronLeft;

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
          const seriesCount = brand.series?.length ?? 0;
          const name = getBrandDisplayName(brand, lang, brand.id);
          const initials = getBrandInitials(brand);
          return (
            <button
              key={brand.id}
              type="button"
              onClick={() => onEnterBrand(brand.id)}
              className="card-elevated group flex min-h-[64px] items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-3 text-start transition-all hover:border-[#0b63ce]/50 hover:bg-[#eff6ff]/35 active:scale-[0.985] dark:border-slate-800 dark:bg-[#0f1724] dark:hover:border-blue-500/50 dark:hover:bg-blue-950/25"
            >
              <span className="code-ltr flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-extrabold text-[#0b63ce] ring-1 ring-slate-200/80 transition-colors group-hover:bg-[#0b63ce] group-hover:text-white group-hover:ring-[#0b63ce] dark:bg-slate-800/90 dark:text-blue-400 dark:ring-slate-700">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold leading-tight text-slate-900 dark:text-slate-100">
                  {name}
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {t(`${count} كود`, `${count} codes`, `${count} codes`)}
                  {seriesCount > 0
                    ? t(
                        ` · ${seriesCount} سلسلة`,
                        ` · ${seriesCount} série${seriesCount > 1 ? 's' : ''}`,
                        ` · ${seriesCount} series`
                      )
                    : ''}
                  {brand.isCustom ? t(' · مضافة', ' · Ajoutée', ' · Custom') : ''}
                </span>
              </span>
              <ForwardIcon className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:text-[#0b63ce] dark:text-slate-600 dark:group-hover:text-blue-400" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
