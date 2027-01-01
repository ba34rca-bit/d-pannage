import { useState } from 'react';
import { Layers, Lightbulb } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  TRIBOSS_INV2_LED_TABLE,
  TRIBOSS_INV2_MULTI_SPLIT_TABLE,
} from '../data/tribossInverter2Codes';

interface TribossInverter2ReferenceTablesProps {
  lang: AppLanguage;
}

type TribossInv2Tab = 'led' | 'multisplit';

export function TribossInverter2ReferenceTables({
  lang,
}: TribossInverter2ReferenceTablesProps) {
  const [tab, setTab] = useState<TribossInv2Tab>('led');

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  return (
    <section
      aria-label={t(
        'جداول TRIBOSS Inverter 2 المرجعية',
        'Tableaux de référence TRIBOSS Inverter 2',
        'TRIBOSS Inverter 2 reference tables'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t(
            'جداول مرجعية — TRIBOSS Inverter 2',
            'Tableaux de référence — TRIBOSS Inverter 2',
            'Reference Tables — TRIBOSS Inverter 2'
          )}
        </h3>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTab('led')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              tab === 'led'
                ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0b63ce]/40 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-300'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                'لمبات Single Split (F1–PF)',
                'Voyants Single Split (F1–PF)',
                'Single Split Lamps (F1–PF)'
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('multisplit')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              tab === 'multisplit'
                ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0b63ce]/40 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                'DC Inverter Multi-Split',
                'DC Inverter Multi-Split',
                'DC Inverter Multi-Split'
              )}
            </span>
          </button>
        </div>
      </div>

      {tab === 'led' ? (
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-xs">
                <th className="w-16 px-3 py-2.5 text-center">
                  {t('LED', 'LED', 'LED')}
                </th>
                <th className="w-24 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('Running (ومضات)', 'Running', 'Running')}
                </th>
                <th className="w-20 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('Timer', 'Timer', 'Timer')}
                </th>
                <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                  {t('العطل / الحماية', 'Défaut / Protection', 'Failure')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {TRIBOSS_INV2_LED_TABLE.map((row) => (
                <tr
                  key={row.code}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-3 py-2 text-center">
                    <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                      {row.code}
                    </span>
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono text-xs font-bold text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {row.runningFlickers}×
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center text-xs font-semibold text-amber-700 dark:border-slate-800 dark:text-amber-400">
                    {t('مضاءة', 'Allumé', 'Light')}
                  </td>
                  <td className="border-s border-slate-200 px-3.5 py-2 text-slate-800 dark:border-slate-800 dark:text-slate-200">
                    {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-xs">
                <th className="w-16 px-3 py-2.5 text-center">
                  {t('الكود', 'Code', 'Code')}
                </th>
                <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                  {t('العطل', 'Défaut', 'Failure')}
                </th>
                <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                  {t('السبب والحل', 'Cause et solution', 'Reason & Solution')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {TRIBOSS_INV2_MULTI_SPLIT_TABLE.map((row) => {
                const notes =
                  lang === 'ar' ? row.notesAr : lang === 'en' ? row.notesEn : row.notesFr;
                return (
                  <tr
                    key={row.key}
                    className="align-top hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2.5 text-center">
                      <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.code}
                      </span>
                    </td>
                    <td className="border-s border-slate-200 px-3.5 py-2.5 font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100">
                      {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                    </td>
                    <td className="border-s border-slate-200 px-3.5 py-2.5 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      <ol className="list-decimal space-y-1 ps-4">
                        {notes.map((n, idx) => (
                          <li key={idx}>{n}</li>
                        ))}
                      </ol>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
