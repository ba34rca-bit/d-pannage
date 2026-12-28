import { useState } from 'react';
import { ChevronDown, ChevronUp, LayoutGrid, Layers } from 'lucide-react';
import type { Brand } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';

interface BrandBrowserBarProps {
  brands: Brand[];
  selectedBrandId: string;
  selectedSeries: string;
  availableSeries: string[];
  codeCountByBrand: Record<string, number>;
  totalCodes: number;
  onSelectBrand: (brandId: string) => void;
  onSelectSeries: (series: string) => void;
}

function getBrandInitials(brand: Brand): string {
  const source = (brand.nameEn || brand.nameAr || 'AC').replace(/[^a-zA-Z0-9\u0600-\u06FF\s]/g, '').trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function BrandBrowserBar({
  brands,
  selectedBrandId,
  selectedSeries,
  availableSeries,
  codeCountByBrand,
  totalCodes,
  onSelectBrand,
  onSelectSeries,
}: BrandBrowserBarProps) {
  const { lang, isFr } = useLanguage();
  // Show the full brand grid visibly by default so technicians can freely pick any brand on sight
  const [expanded, setExpanded] = useState(true);

  const selectedBrand =
    selectedBrandId !== 'all' ? brands.find((b) => b.id === selectedBrandId) : undefined;

  return (
    <section
      aria-label={isFr ? 'Choisir une marque' : 'اختيار الماركة'}
      className="card-elevated rounded-2xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0f1724] sm:p-4"
    >
      {/* Header Row */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0b63ce] dark:bg-blue-950/60 dark:text-blue-400">
            <LayoutGrid className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
              {isFr ? 'Marques disponibles' : 'اختر الماركة'}
            </h2>
            <p className="truncate text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              {selectedBrand
                ? isFr
                  ? `Sélection : ${getBrandDisplayName(selectedBrand, lang)}`
                  : `الماركة المختارة: ${getBrandDisplayName(selectedBrand, lang)}`
                : isFr
                ? `${brands.length} marques · ${totalCodes} codes`
                : `${brands.length} ماركة · ${totalCodes} كود`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              {isFr ? 'Réduire' : 'تصغير'}
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              {isFr ? 'Tout voir' : 'عرض الكل'}
            </>
          )}
        </button>
      </div>

      {/* Brands Grid (expanded) OR Horizontal Swipe Strip (collapsed) */}
      {expanded ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {/* "All Brands" Tile */}
          <button
            type="button"
            onClick={() => onSelectBrand('all')}
            className={`flex min-h-[54px] items-center gap-2.5 rounded-xl border px-3 py-2 text-start transition-all active:scale-[0.98] ${
              selectedBrandId === 'all'
                ? 'border-[#0b63ce] bg-[#0b63ce] text-white shadow-sm'
                : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-slate-700'
            }`}
          >
            <span
              className={`code-ltr flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                selectedBrandId === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              ALL
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold leading-tight">
                {isFr ? 'Toutes' : 'كل الماركات'}
              </span>
              <span
                className={`block truncate text-[11px] tabular-nums ${
                  selectedBrandId === 'all'
                    ? 'text-blue-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isFr ? `${totalCodes} codes` : `${totalCodes} كود`}
              </span>
            </span>
          </button>

          {brands.map((brand) => {
            const isActive = selectedBrandId === brand.id;
            const count = codeCountByBrand[brand.id] ?? 0;
            const seriesCount = brand.series?.length ?? 0;
            const name = getBrandDisplayName(brand, lang, brand.id);
            const initials = getBrandInitials(brand);
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => onSelectBrand(brand.id)}
                className={`flex min-h-[54px] items-center gap-2.5 rounded-xl border px-3 py-2 text-start transition-all active:scale-[0.98] ${
                  isActive
                    ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] shadow-sm dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className={`code-ltr flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                    isActive
                      ? 'bg-[#0b63ce] text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
                  }`}
                >
                  {initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold leading-tight">{name}</span>
                  <span
                    className={`block truncate text-[11px] tabular-nums ${
                      isActive
                        ? 'text-[#0b63ce]/80 dark:text-blue-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isFr ? `${count} codes` : `${count} كود`}
                    {seriesCount > 0
                      ? isFr
                        ? ` · ${seriesCount} sér.`
                        : ` · ${seriesCount} س.`
                      : ''}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5">
          <button
            type="button"
            onClick={() => onSelectBrand('all')}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 text-xs font-bold transition-all active:scale-[0.98] ${
              selectedBrandId === 'all'
                ? 'border-[#0b63ce] bg-[#0b63ce] text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {isFr ? `Toutes (${totalCodes})` : `الكل (${totalCodes})`}
          </button>

          {brands.map((brand) => {
            const isActive = selectedBrandId === brand.id;
            const count = codeCountByBrand[brand.id] ?? 0;
            const name = getBrandDisplayName(brand, lang, brand.id);
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => onSelectBrand(brand.id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 text-xs font-bold transition-all active:scale-[0.98] ${
                  isActive
                    ? 'border-[#0b63ce] bg-[#0b63ce] text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {name} <span className="code-ltr font-medium opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Visible Series Selector when a brand has Series */}
      {selectedBrand && availableSeries.length > 0 && (
        <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5 text-[#0b63ce] dark:text-blue-400" />
            <span>
              {isFr
                ? `Séries pour ${getBrandDisplayName(selectedBrand, lang)}`
                : `سلاسل ماركة ${getBrandDisplayName(selectedBrand, lang)}`}
            </span>
          </div>
          <div className="no-scrollbar flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onSelectSeries('all')}
              className={`min-h-[36px] whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                selectedSeries === 'all'
                  ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {isFr ? 'Toutes les séries' : 'كل السلاسل'}
            </button>
            {availableSeries.map((s) => {
              const isSeriesActive = selectedSeries === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSelectSeries(s)}
                  className={`min-h-[36px] whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                    isSeriesActive
                      ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
