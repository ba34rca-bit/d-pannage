import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Brand, ErrorCode } from '../types';
import { BRAND_MAP, CATEGORY_MAP } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName, getCategoryLabel } from '../data/translations';
import { getLocalizedErrorCode } from '../data/errorCodesFr';
import { getSeriesModels } from '../utils/branding';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  errorCodes: ErrorCode[];
  brandMap?: Record<string, Brand>;
  onSelectCode: (code: ErrorCode) => void;
}

export function QuickSearchModal({
  isOpen,
  onClose,
  errorCodes,
  brandMap = BRAND_MAP,
  onSelectCode,
}: QuickSearchModalProps) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const localized = errorCodes.map((c) => ({ raw: c, loc: getLocalizedErrorCode(c, lang) }));
    if (!q) return localized.slice(0, 12);
    return localized
      .filter(({ raw, loc }) => {
        const brand = brandMap[raw.brandId];
        const category = CATEGORY_MAP[raw.category];
        const sModels = brand && raw.series ? getSeriesModels(brand, raw.series) : [];
        return (
          raw.code.toLowerCase().includes(q) ||
          raw.title.toLowerCase().includes(q) ||
          (raw.series && raw.series.toLowerCase().includes(q)) ||
          (raw.model && raw.model.toLowerCase().includes(q)) ||
          sModels.some((m) => m.toLowerCase().includes(q)) ||
          loc.title.toLowerCase().includes(q) ||
          loc.summary.toLowerCase().includes(q) ||
          brand?.nameAr.toLowerCase().includes(q) ||
          brand?.nameEn.toLowerCase().includes(q) ||
          getCategoryLabel(category, lang).toLowerCase().includes(q)
        );
      })
      .slice(0, 16);
  }, [errorCodes, brandMap, query, lang]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('بحث سريع في أكواد الأعطال', 'Recherche rapide des codes erreur', 'Quick error code search')}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f1724]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              'اكتب كود العطل (مثل CH05، E1، U4) أو الماركة أو اسم القطعة...',
              'Saisir un code (CH05, E1, U4), une marque ou une panne...',
              'Type a code (CH05, E1, U4), brand or fault...'
            )}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={t('إغلاق البحث', 'Fermer la recherche', 'Close search')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
          {results.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              {t(
                `لا توجد نتائج مطابقة للبحث «${query}». جرّب كوداً مثل E1 أو CH05.`,
                `Aucun résultat pour « ${query} ». Essayez E1 ou CH05.`,
                `No results for "${query}". Try E1 or CH05.`
              )}
            </div>
          ) : (
            results.map(({ raw, loc }) => {
              const brand = brandMap[raw.brandId];
              const category = CATEGORY_MAP[raw.category];
              const qLower = query.trim().toLowerCase();
              const matchedSeriesModel =
                qLower && brand && raw.series
                  ? getSeriesModels(brand, raw.series).find((m) =>
                      m.toLowerCase().includes(qLower)
                    )
                  : undefined;
              return (
                <button
                  key={raw.id}
                  type="button"
                  onClick={() => {
                    onSelectCode(raw);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-start transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="code-ltr w-16 shrink-0 text-left text-base font-bold text-[#0b63ce] dark:text-blue-400">
                      {raw.code}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {loc.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{getBrandDisplayName(brand, lang, raw.brandId)}</span>
                        {raw.series && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{raw.series}</span>
                          </>
                        )}
                        {(raw.model || matchedSeriesModel) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="code-ltr font-medium text-emerald-700 dark:text-emerald-400">
                              {raw.model || matchedSeriesModel}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(category, lang, raw.category)}</span>
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                    {t('عرض', 'Voir', 'View')}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
