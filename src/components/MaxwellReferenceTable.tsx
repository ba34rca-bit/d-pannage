import { useState } from 'react';
import { Activity, ShieldCheck, Wrench, Zap } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import { MAXWELL_ODU_FLASH_TABLE } from '../data/maxwellInverterCodes';

interface MaxwellReferenceTableProps {
  lang: AppLanguage;
}

type MaxwellGroupFilter = 'all' | 'fault' | 'protection' | 'drive';

export function MaxwellReferenceTable({ lang }: MaxwellReferenceTableProps) {
  const [group, setGroup] = useState<MaxwellGroupFilter>('all');

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: MaxwellGroupFilter; label: string; icon: typeof Zap }[] = [
    { id: 'all', label: t('الكل (1–35)', 'Tous (1–35)', 'All (1–35)'), icon: Zap },
    { id: 'fault', label: t('أعطال', 'Pannes', 'Faults'), icon: Wrench },
    { id: 'protection', label: t('حمايات', 'Protections', 'Protections'), icon: ShieldCheck },
    { id: 'drive', label: t('قيادة L1–L5', 'Drive L1–L5', 'Drive L1–L5'), icon: Activity },
  ];

  const rows =
    group === 'all'
      ? MAXWELL_ODU_FLASH_TABLE
      : MAXWELL_ODU_FLASH_TABLE.filter((r) => r.group === group);

  return (
    <section
      aria-label={t(
        'جدول ومضات LED للوحدة الخارجية — Maxwell Inverter',
        'Tableau de clignotements LED ODU — Maxwell Inverter',
        'ODU LED flash reference table — Maxwell Inverter'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t(
              'جدول ومضات LED للوحدة الخارجية — Maxwell Inverter (KS12-M4JT3)',
              'Tableau LED unité extérieure — Maxwell Inverter (KS12-M4JT3)',
              'Outdoor LED Flash Table — Maxwell Inverter (KS12-M4JT3)'
            )}
          </h3>
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 dark:border-slate-700 dark:bg-slate-800">
              AC: <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">136–276 V</span>
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 dark:border-slate-700 dark:bg-slate-800">
              DC Bus: <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">150–380 V</span>
            </span>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = group === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGroup(tab.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0b63ce]/40 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-h-[460px] overflow-auto">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-xs">
              <th className="w-20 px-3 py-2.5 text-center">
                {t('وميض ODU', 'LED ODU', 'ODU Flash')}
              </th>
              <th className="w-20 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                {t('الكود', 'Code', 'Code')}
              </th>
              <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                {t('العطل / الحماية', 'Défaut / Protection', 'Fault / Protection')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={`${row.code}-${row.flash}`}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="px-3 py-2 text-center font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                  {row.flash === '/' ? '—' : `${row.flash}×`}
                </td>
                <td className="border-s border-slate-200 px-3 py-2 text-center dark:border-slate-800">
                  <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                    {row.code}
                  </span>
                </td>
                <td className="border-s border-slate-200 px-3.5 py-2 text-slate-800 dark:border-slate-800 dark:text-slate-200">
                  {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
