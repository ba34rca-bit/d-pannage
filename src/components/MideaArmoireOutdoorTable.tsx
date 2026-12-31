import { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  MIDEA_ARMOIRE_OUTDOOR_LED_TABLE,
  type OutdoorLedState,
} from '../data/mideaArmoireCodes';

interface MideaArmoireOutdoorTableProps {
  lang: AppLanguage;
}

const WIRING_PHOTO_PATH = '/assets/aistudio/IMG_20220613_130604_1_dc361d8e.jpg';

function LedCell({ state }: { state: OutdoorLedState }) {
  const isFlash = state === 'FLASH';
  const label = isFlash ? 'Flash' : 'Off';
  return (
    <td className="border-l border-slate-200 px-2 py-2.5 text-center align-middle dark:border-slate-700/80 sm:px-3">
      <div className="inline-flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-1.5">
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            isFlash
              ? 'animate-pulse bg-amber-500 ring-2 ring-amber-200 dark:bg-amber-400 dark:ring-amber-900/60'
              : 'bg-slate-300 dark:bg-slate-600'
          }`}
        />
        <span
          className={`code-ltr text-[11px] font-bold sm:text-xs ${
            isFlash
              ? 'text-amber-700 dark:text-amber-300'
              : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {label}
        </span>
      </div>
    </td>
  );
}

export function MideaArmoireOutdoorTable({ lang }: MideaArmoireOutdoorTableProps) {
  const [showPhoto, setShowPhoto] = useState(false);
  const isAr = lang === 'ar';

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  return (
    <section
      aria-label={t(
        'دلالة أعطال الليدات للوحدة الخارجية Armoire Midea',
        'Indication des défauts LEDs (unité extérieure) Armoire Midea',
        'Outdoor unit LED fault indications Armoire Midea'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t(
              'دلالة أعطال الليدات LEDs (الوحدة الخارجية)',
              'Indication des défauts LEDs (unité extérieure)',
              'LED Fault Indications (Outdoor Unit)'
            )}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {t(
              'في التشغيل الطبيعي لا تُصدر الليدات أي إشارة، وعند حدوث عطل تومض بتردد 2Hz كما هو موضح في الجدول التالي:',
              'En fonctionnement normal les LEDs n’émettent aucun signal, mais en cas de défaut elles clignotent à une fréquence de 2 Hz :',
              'During normal operation the LEDs show no signal; when a fault occurs they flash at 2 Hz as shown below:'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPhoto((prev) => !prev)}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0b63ce]/50 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:text-blue-300"
        >
          {showPhoto ? <X className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
          <span>
            {showPhoto
              ? t('إخفاء المخطط', 'Masquer schéma', 'Hide diagram')
              : t('المخطط الكهربائي', 'Schéma électrique', 'Wiring diagram')}
          </span>
        </button>
      </div>

      {showPhoto && (
        <div className="border-b border-slate-200 bg-slate-950/95 p-3 dark:border-slate-800">
          <img
            src={WIRING_PHOTO_PATH}
            alt={t(
              'ملصق ومخطط الوحدة الخارجية Armoire Midea',
              'Étiquette et schéma électrique unité extérieure Armoire Midea',
              'Armoire Midea outdoor unit wiring diagram'
            )}
            className="mx-auto max-h-[520px] w-auto rounded-lg object-contain"
          />
        </div>
      )}

      <div className="overflow-x-auto" dir="ltr">
        <table className="w-full min-w-[500px] border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 sm:text-xs">
              <th className="w-12 border-r border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                N°
              </th>
              <th
                dir={isAr ? 'rtl' : 'ltr'}
                className={`px-3.5 py-2.5 sm:px-4 ${isAr ? 'text-right' : 'text-left'}`}
              >
                {t('الوصف (Contents)', 'Contents', 'Contents')}
              </th>
              <th className="w-20 border-l border-slate-200 px-2 py-2.5 text-center uppercase tracking-wide dark:border-slate-700/80 sm:w-24">
                LED1
              </th>
              <th className="w-20 border-l border-slate-200 px-2 py-2.5 text-center uppercase tracking-wide dark:border-slate-700/80 sm:w-24">
                LED2
              </th>
              <th className="w-20 border-l border-slate-200 px-2 py-2.5 text-center uppercase tracking-wide dark:border-slate-700/80 sm:w-24">
                LED3
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
            {MIDEA_ARMOIRE_OUTDOOR_LED_TABLE.map((row, index) => (
              <tr
                key={row.no}
                className={
                  index % 2 === 0
                    ? 'bg-white dark:bg-[#0f1724]'
                    : 'bg-slate-50/75 dark:bg-slate-900/40'
                }
              >
                <td className="border-r border-slate-200 px-2 py-2.5 text-center font-bold text-slate-700 dark:border-slate-700/80 dark:text-slate-300">
                  {row.no}
                </td>
                <td
                  dir={isAr ? 'rtl' : 'ltr'}
                  className={`px-3.5 py-2.5 align-middle sm:px-4 ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      {lang === 'ar'
                        ? row.errorAr
                        : lang === 'en'
                        ? row.errorEn
                        : row.errorFr}
                    </span>
                    {row.indoorCode && (
                      <span className="code-ltr shrink-0 text-[11px] font-bold text-[#0b63ce] dark:text-blue-400">
                        ({row.indoorCode})
                      </span>
                    )}
                  </div>
                  {lang === 'ar' && (
                    <div
                      dir="ltr"
                      className="mt-0.5 text-left text-[11px] leading-snug text-slate-500 dark:text-slate-400"
                    >
                      {row.errorFr}
                    </div>
                  )}
                </td>
                <LedCell state={row.led1} />
                <LedCell state={row.led2} />
                <LedCell state={row.led3} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-1 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 sm:text-xs">
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <span>
            <strong className="code-ltr font-bold text-slate-800 dark:text-slate-200">T3 :</strong>{' '}
            {t(
              'حساس حرارة ملف المكثف الخارجي (10kΩ @ 25°م)',
              'sonde de température du condenseur extérieur (10 kΩ à 25 °C)',
              'outdoor condenser coil temp sensor (10 kΩ at 25°C)'
            )}
          </span>
          <span>
            <strong className="code-ltr font-bold text-slate-800 dark:text-slate-200">T4 :</strong>{' '}
            {t(
              'حساس حرارة الهواء الخارجي (10kΩ @ 25°م)',
              'sonde de température ambiante extérieure (air, 10 kΩ à 25 °C)',
              'outdoor ambient air temp sensor (10 kΩ at 25°C)'
            )}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {t(
            'ملاحظة: في بعض ملصقات الوحدة الخارجية، تشترك حالة السطر 7 (LED2 Flash) أيضاً مع انقطاع حساس الطرد Tp (P7) أو حماية الضغط العالي HP (P11).',
            'Note : sur certaines étiquettes extérieures, la ligne 7 (LED2 Flash) signale également une coupure sonde de refoulement Tp (P7) ou une protection HP (P11).',
            'Note: on some outdoor unit stickers, row 7 (LED2 Flash) also covers an open Tp discharge sensor (P7) or high-pressure protection HP (P11).'
          )}
        </p>
      </div>
    </section>
  );
}
