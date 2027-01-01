import { useState } from 'react';
import { Check, Cpu, Gauge, TableProperties } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  GEANT_ARTICO_COMPAT_TABLE,
  GEANT_ARTICO_ODU_LED_TABLE,
  GEANT_ARTICO_SENSOR_TABLE,
  type GeantOduLedState,
} from '../data/geantArticoCodes';

interface GeantArticoReferenceTablesProps {
  lang: AppLanguage;
  titleLabel?: string;
}

type RefTab = 'odu_led' | 'sensors' | 'compat';

function OduLedCell({ state }: { state: GeantOduLedState }) {
  if (state === 'OFF') {
    return (
      <td className="border-l border-slate-200 px-2 py-2.5 text-center align-middle dark:border-slate-700/80 sm:px-3">
        <span
          className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-400 text-[10px] font-bold text-slate-500 dark:border-slate-500 dark:text-slate-400"
          title="Off"
          aria-label="Off"
        >
          O
        </span>
      </td>
    );
  }
  if (state === 'ON') {
    return (
      <td className="border-l border-slate-200 px-2 py-2.5 text-center align-middle dark:border-slate-700/80 sm:px-3">
        <span
          className="inline-block h-3.5 w-3.5 rounded-full bg-[#0b63ce] ring-2 ring-blue-200 dark:bg-blue-400 dark:ring-blue-900/60"
          title="On"
          aria-label="On"
        />
      </td>
    );
  }
  return (
    <td className="border-l border-slate-200 px-2 py-2.5 text-center align-middle dark:border-slate-700/80 sm:px-3">
      <span
        className="inline-flex animate-pulse items-center justify-center text-base font-black leading-none text-red-600 dark:text-red-400"
        title="Flash"
        aria-label="Flash"
      >
        ★
      </span>
    </td>
  );
}

export function GeantArticoReferenceTables({
  lang,
  titleLabel = 'Géant Artico',
}: GeantArticoReferenceTablesProps) {
  const [activeTab, setActiveTab] = useState<RefTab>('odu_led');
  const isAr = lang === 'ar';

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: RefTab; label: string; icon: typeof Cpu }[] = [
    {
      id: 'odu_led',
      label: t('ليدات ODU (LED1–3)', 'LEDs ODU (LED1–3)', 'ODU LEDs (LED1–3)'),
      icon: Cpu,
    },
    {
      id: 'sensors',
      label: t('مقاومة الحساسات (25°م)', 'Sondes NTC (25 °C)', 'NTC Sensors (25°C)'),
      icon: Gauge,
    },
    {
      id: 'compat',
      label: t('الأجهزة ووميض IDU', 'Compatibilité & IDU', 'Compatibility & IDU'),
      icon: TableProperties,
    },
  ];

  return (
    <section
      aria-label={t(
        `جداول المرجع التقني لمكيف ${titleLabel}`,
        `Tableaux de référence technique ${titleLabel}`,
        `${titleLabel} technical reference tables`
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t(
            `المراجع التقنية — ${titleLabel} (إنفرتر / ON-OFF)`,
            `Références techniques — ${titleLabel} (Inverter / ON-OFF)`,
            `Technical Reference — ${titleLabel} (Inverter / ON-OFF)`
          )}
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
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

      {activeTab === 'odu_led' && (
        <div>
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 bg-slate-50/60 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-slate-400 text-[9px] font-bold">
                O
              </span>
              {t('منطفئ (OFF)', 'Éteinte (OFF)', 'Off')}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="inline-block h-3 w-3 rounded-full bg-[#0b63ce] dark:bg-blue-400" />
              {t('مضيء (ON)', 'Allumée (ON)', 'On')}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="text-sm font-black text-red-600 dark:text-red-400">★</span>
              {t('وميض (FLASH)', 'Clignote (FLASH)', 'Twinkle / Flash')}
            </span>
          </div>

          <div className="overflow-x-auto" dir="ltr">
            <table className="w-full min-w-[520px] border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 sm:text-xs">
                  <th className="w-16 px-2 py-2.5 text-center uppercase tracking-wide">LED1</th>
                  <th className="w-16 border-l border-slate-200 px-2 py-2.5 text-center uppercase tracking-wide dark:border-slate-700/80">
                    LED2
                  </th>
                  <th className="w-16 border-l border-slate-200 px-2 py-2.5 text-center uppercase tracking-wide dark:border-slate-700/80">
                    LED3
                  </th>
                  <th
                    dir={isAr ? 'rtl' : 'ltr'}
                    className={`border-l border-slate-200 px-3.5 py-2.5 dark:border-slate-700/80 sm:px-4 ${
                      isAr ? 'text-right' : 'text-left'
                    }`}
                  >
                    {t('العطل (Error)', 'Défaut (Error)', 'Error')}
                  </th>
                  <th className="w-24 border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                    {t('كود IDU', 'Code IDU', 'IDU Code')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GEANT_ARTICO_ODU_LED_TABLE.map((row) => (
                  <tr
                    key={row.iduCode}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <OduLedCell state={row.led1} />
                    <OduLedCell state={row.led2} />
                    <OduLedCell state={row.led3} />
                    <td
                      dir={isAr ? 'rtl' : 'ltr'}
                      className={`border-l border-slate-200 px-3.5 py-2.5 font-medium text-slate-800 dark:border-slate-700/80 dark:text-slate-100 sm:px-4 ${
                        isAr ? 'text-right' : 'text-left'
                      }`}
                    >
                      {t(row.labelAr, row.labelFr, row.labelEn)}
                    </td>
                    <td className="border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                      <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.iduCode}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'sensors' && (
        <div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 sm:text-xs">
                  <th className="w-20 px-3 py-2.5 text-center">{t('الكود', 'Code', 'Code')}</th>
                  <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                    {t('الحساس', 'Sonde', 'Sensor')}
                  </th>
                  <th className="w-32 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                    {t('المقاومة عند 25°م', 'Résistance à 25 °C', 'Resistance at 25°C')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GEANT_ARTICO_SENSOR_TABLE.map((row) => (
                  <tr
                    key={row.code}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2.5 text-center">
                      <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.code}
                      </span>
                    </td>
                    <td className="border-s border-slate-200 px-3.5 py-2.5 font-medium text-slate-800 dark:border-slate-700/80 dark:text-slate-100">
                      {t(row.labelAr, row.labelFr, row.labelEn)}
                    </td>
                    <td className="border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                      <span className="code-ltr font-bold text-slate-900 dark:text-slate-100">
                        {row.resistance25C}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
            {t(
              'خطوات الفحص السريع: 1) تحقق من تثبيت موصّل الحساس. 2) قس المقاومة عند 25°م (استبدل الحساس إن كان مقطوعاً أو منحرفاً). 3) إن كان الحساس والتوصيل سليمين فاستبدل اللوحة (PCB).',
              'Diagnostic rapide : 1) Rebranchez si le connecteur est desserré. 2) Mesurez à 25 °C (remplacez la sonde si coupée/dérivée). 3) Si tout est OK, remplacez la carte PCB.',
              'Quick check: 1) Reseat loose connector. 2) Measure at 25°C (replace broken/drifted sensor). 3) Otherwise replace the PCB.'
            )}
          </p>
        </div>
      )}

      {activeTab === 'compat' && (
        <div className="overflow-x-auto" dir="ltr">
          <table className="w-full min-w-[540px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                <th rowSpan={2} className="w-16 px-2 py-2 text-center">
                  {t('الكود', 'Code', 'Code')}
                </th>
                <th
                  rowSpan={2}
                  dir={isAr ? 'rtl' : 'ltr'}
                  className="border-l border-slate-200 px-3 py-2 text-center dark:border-slate-700/80"
                >
                  {t('وميض ليدات IDU', 'LED IDU', 'IDU LED Display')}
                </th>
                <th
                  colSpan={2}
                  className="border-l border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80"
                >
                  Wall-Mounted
                </th>
                <th
                  colSpan={2}
                  className="border-l border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80"
                >
                  Floor Standing
                </th>
              </tr>
              <tr className="border-b border-slate-300 bg-slate-100 text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                <th className="w-20 border-l border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                  ON/OFF
                </th>
                <th className="w-20 border-l border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                  Inverter
                </th>
                <th className="w-20 border-l border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                  ON/OFF
                </th>
                <th className="w-20 border-l border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                  Inverter
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {GEANT_ARTICO_COMPAT_TABLE.map((row) => (
                <tr
                  key={row.code}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-2 py-2 text-center">
                    <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                      {row.code}
                    </span>
                  </td>
                  <td
                    dir={isAr ? 'rtl' : 'ltr'}
                    className="border-l border-slate-200 px-3 py-2 text-center text-slate-700 dark:border-slate-700/80 dark:text-slate-200"
                  >
                    {t(row.ledAr, row.ledFr, row.ledEn)}
                  </td>
                  {[row.wallOnOff, row.wallInverter, row.floorOnOff, row.floorInverter].map(
                    (supported, idx) => (
                      <td
                        key={idx}
                        className="border-l border-slate-200 px-2 py-2 text-center dark:border-slate-700/80"
                      >
                        {supported ? (
                          <Check className="mx-auto h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
