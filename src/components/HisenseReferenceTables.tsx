import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  HISENSE_FREQ_LIMIT_TABLE,
  HISENSE_INDOOR_DC_FAN,
  HISENSE_INDOOR_LED_TABLE,
  HISENSE_MODEL_SPECS,
  HISENSE_OUTDOOR_DC_FAN,
  HISENSE_OUTDOOR_LED_TABLE,
  HISENSE_SENSOR_15K_CURVE,
  HISENSE_SENSOR_187K_CURVE,
  type LedToken,
} from '../data/hisenseCodes';

interface HisenseReferenceTablesProps {
  lang: AppLanguage;
  titleLabel?: string;
}

type RefTab = 'indoor' | 'outdoor' | 'sensors' | 'fans';

function LedPill({ state }: { state: LedToken }) {
  if (state === '—') {
    return <span className="code-ltr text-[11px] font-semibold text-slate-300 dark:text-slate-600">—</span>;
  }
  const isFlash = state === 'FLASH';
  const isOn = state === 'ON';
  const dotClass = isFlash
    ? 'animate-pulse bg-amber-500 ring-2 ring-amber-200 dark:bg-amber-400 dark:ring-amber-900/60'
    : isOn
    ? 'bg-emerald-500 dark:bg-emerald-400'
    : 'bg-slate-300 dark:bg-slate-600';
  const textClass = isFlash
    ? 'text-amber-700 dark:text-amber-300'
    : isOn
    ? 'text-emerald-700 dark:text-emerald-300'
    : 'text-slate-400 dark:text-slate-500';
  return (
    <span className="inline-flex items-center justify-center gap-1">
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
      <span className={`code-ltr text-[10px] font-bold ${textClass}`}>
        {isFlash ? 'FLASH' : isOn ? 'ON' : 'OFF'}
      </span>
    </span>
  );
}

export function HisenseReferenceTables({
  lang,
  titleLabel = 'Hisense Smart DC Inverter',
}: HisenseReferenceTablesProps) {
  const [tab, setTab] = useState<RefTab>('indoor');
  const isAr = lang === 'ar';
  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: RefTab; label: string }[] = [
    {
      id: 'indoor',
      label: t('ليدات الداخلية (4-LED / 3-LED)', 'LEDs intérieures (4 / 3 LED)', 'Indoor LEDs (4 / 3 LED)'),
    },
    {
      id: 'outdoor',
      label: t('ليدات الخارجية وتحديد التردد', 'LEDs extérieures & limite fréq.', 'Outdoor LEDs & Freq. Limit'),
    },
    {
      id: 'sensors',
      label: t('قيم الحساسات والموديلات', 'Sondes NTC & modèles', 'NTC Sensors & Models'),
    },
    {
      id: 'fans',
      label: t('المراوح DC والفحوصات', 'Ventilateurs DC & contrôles', 'DC Fans & Diagnostics'),
    },
  ];

  return (
    <section
      aria-label={`${t('الجداول المرجعية', 'Tableaux de référence', 'Reference tables')} — ${titleLabel}`}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      {/* Safety Banner */}
      <div className="flex items-start gap-2.5 border-b border-amber-200/90 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="leading-relaxed">
          <strong className="font-bold">
            {t('تنبيه أمان:', 'Sécurité :', 'Safety:')}
          </strong>{' '}
          {t(
            'افصل الكهرباء قبل الصيانة. لا تفصل/توصّل فيشة مروحة DC تحت التوتر. لا تسلّط جهداً متردداً AC على ضاغط الإنفرتر DC.',
            'Couper le secteur avant intervention. Ne pas brancher/débrancher le moteur ventilateur DC sous tension. Ne jamais appliquer d’AC au compresseur DC.',
            'Turn off mains power before servicing. Do not plug/unplug the DC fan motor while powered ON. Never apply AC voltage to the DC compressor.'
          )}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#0b63ce] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0b63ce]/50 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:text-blue-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="code-ltr text-[11px] font-bold text-slate-500 dark:text-slate-400">
          {titleLabel}
        </span>
      </div>

      {tab === 'indoor' && (
        <div className="space-y-3 p-4">
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3 text-xs text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-slate-200">
            <p className="font-bold text-[#0b63ce] dark:text-blue-300">
              {t(
                'طريقة عرض أكواد الأعطال (الوحدة الداخلية)',
                'Consultation des codes d’erreur (unité intérieure)',
                'Indoor Error Code Inquiry Method'
              )}
            </p>
            <p className="mt-1 leading-relaxed">
              {t(
                'اضغط زر Sleep على الريموت 4 مرات خلال 10 ثوانٍ (أو 10 مرات خلال 10 ثوانٍ في الريموت الجديد). عند وجود عطلين، أعد الضغط لعرض الكود الثاني. الكود EA يظهر تلقائياً على الشاشة.',
                'Appuyer 4× sur Sleep en moins de 10 s (ou 10× sur la nouvelle télécommande). Répéter pour un second défaut. Le code EA s’affiche automatiquement.',
                'Press Sleep 4× within 10s (or 10× on the new remote design). Repeat to view a second fault. Code EA appears automatically on the 7-segment display.'
              )}
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
            <table className="w-full min-w-[780px] border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                  <th className="w-12 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">Code</th>
                  <th className="border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80" colSpan={4}>
                    4-LED (Run · Timer · Sleep · Power)
                  </th>
                  <th className="border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80" colSpan={3}>
                    3-LED (Sleep · Timer · Run)
                  </th>
                  <th dir={isAr ? 'rtl' : 'ltr'} className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                    {t('الوصف', 'Description', 'Description')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                {HISENSE_INDOOR_LED_TABLE.map((row, idx) => (
                  <tr
                    key={row.code}
                    className={
                      idx % 2 === 0
                        ? 'bg-white dark:bg-[#0f1724]'
                        : 'bg-slate-50/75 dark:bg-slate-900/40'
                    }
                  >
                    <td className="code-ltr border-r border-slate-200 px-2 py-1.5 text-center font-extrabold text-[#0b63ce] dark:border-slate-700/80 dark:text-blue-400">
                      {row.code}
                    </td>
                    {row.led4.map((state, i) => (
                      <td
                        key={`l4-${row.code}-${i}`}
                        className="border-r border-slate-200/70 px-1.5 py-1.5 text-center dark:border-slate-700/60"
                      >
                        <LedPill state={state} />
                      </td>
                    ))}
                    {row.led3.map((state, i) => (
                      <td
                        key={`l3-${row.code}-${i}`}
                        className="border-r border-slate-200/70 px-1.5 py-1.5 text-center dark:border-slate-700/60"
                      >
                        <LedPill state={state} />
                      </td>
                    ))}
                    <td
                      dir={isAr ? 'rtl' : 'ltr'}
                      className={`px-3 py-1.5 font-medium text-slate-900 dark:text-slate-100 ${
                        isAr ? 'text-right' : 'text-left'
                      }`}
                    >
                      {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'outdoor' && (
        <div className="space-y-5 p-4">
          {/* Outdoor 3-LED Fault Table */}
          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'جدول ليدات اللوحة الخارجية (LED1 · LED2 · LED3)',
                'Tableau LEDs carte extérieure (LED1 · LED2 · LED3)',
                'Outdoor Control Board 3-LED Fault Table'
              )}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
              <table className="w-full min-w-[680px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="w-16 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">LED1</th>
                    <th className="w-16 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">LED2</th>
                    <th className="w-16 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">LED3</th>
                    <th className="w-14 border-r border-slate-200 px-1.5 py-2 text-center dark:border-slate-700/80">Cycle</th>
                    <th dir={isAr ? 'rtl' : 'ltr'} className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('العطل', 'Défaut', 'Failure')}
                    </th>
                    <th dir={isAr ? 'rtl' : 'ltr'} className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('الأسباب المحتملة', 'Causes possibles', 'Root Causes')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {HISENSE_OUTDOOR_LED_TABLE.map((row, idx) => (
                    <tr
                      key={row.descEn}
                      className={
                        row.flashPeriod === '2s'
                          ? 'bg-amber-50/70 dark:bg-amber-950/25'
                          : idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                        <LedPill state={row.led1} />
                      </td>
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                        <LedPill state={row.led2} />
                      </td>
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                        <LedPill state={row.led3} />
                      </td>
                      <td className="code-ltr border-r border-slate-200 px-1.5 py-1.5 text-center text-[11px] font-bold text-slate-500 dark:border-slate-700/80 dark:text-slate-400">
                        {row.flashPeriod}
                      </td>
                      <td
                        dir={isAr ? 'rtl' : 'ltr'}
                        className={`px-3 py-1.5 font-semibold text-slate-900 dark:text-slate-100 ${
                          isAr ? 'text-right' : 'text-left'
                        }`}
                      >
                        {lang === 'ar' ? row.descAr : lang === 'en' ? row.descEn : row.descFr}
                      </td>
                      <td
                        dir={isAr ? 'rtl' : 'ltr'}
                        className={`px-3 py-1.5 text-slate-600 dark:text-slate-300 ${
                          isAr ? 'text-right' : 'text-left'
                        }`}
                      >
                        {lang === 'ar' ? row.causesAr : lang === 'en' ? row.causesEn : row.causesFr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Compressor Frequency Limitation Table */}
          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'أسباب تحديد تردد الضاغط أثناء التشغيل (دورة الوميض 1s)',
                'Causes de limitation de fréquence compresseur en marche (cycle 1 s)',
                'Compressor Frequency Limitation LEDs (Running, cycle 1s)'
              )}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
              <table className="w-full min-w-[540px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="w-10 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">#</th>
                    <th className="w-16 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">LED1</th>
                    <th className="w-16 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">LED2</th>
                    <th className="w-16 border-r border-slate-200 px-2 py-2 text-center dark:border-slate-700/80">LED3</th>
                    <th dir={isAr ? 'rtl' : 'ltr'} className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('السبب', 'Raison', 'Reason')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {HISENSE_FREQ_LIMIT_TABLE.map((row, idx) => (
                    <tr
                      key={row.no}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center font-bold text-slate-600 dark:border-slate-700/80 dark:text-slate-300">
                        {row.no}
                      </td>
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                        <LedPill state={row.led1} />
                      </td>
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                        <LedPill state={row.led2} />
                      </td>
                      <td className="border-r border-slate-200 px-2 py-1.5 text-center dark:border-slate-700/80">
                        <LedPill state={row.led3} />
                      </td>
                      <td
                        dir={isAr ? 'rtl' : 'ltr'}
                        className={`px-3 py-1.5 font-medium text-slate-900 dark:text-slate-100 ${
                          isAr ? 'text-right' : 'text-left'
                        }`}
                      >
                        {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'sensors' && (
        <div className="space-y-5 p-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* 15K Sensor Table */}
            <div>
              <h4 className="mb-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'حساسات الغرفة، المبخر، المكثف والجو الخارجي',
                  'Sondes ambiance UI/UE, évaporateur et condenseur',
                  'Indoor Room/Coil & Outdoor Coil/Ambient Sensors'
                )}
              </h4>
              <p className="code-ltr mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                R(0) = 15 kΩ · B(0/100) = 3450 · Pull-down: 5.1 kΩ
              </p>
              <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full border-collapse text-center text-xs">
                  <thead className="sticky top-0 bg-slate-100 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="px-3 py-2">°C</th>
                      <th className="px-3 py-2">kΩ</th>
                      <th className="px-3 py-2">AD (V)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {HISENSE_SENSOR_15K_CURVE.map((row, idx) => (
                      <tr
                        key={row.tempC}
                        className={
                          row.tempC === 25 || row.tempC === 0
                            ? 'bg-blue-50/80 font-bold dark:bg-blue-950/35'
                            : idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200">{row.tempC} °C</td>
                        <td className="code-ltr px-3 py-1.5 font-semibold text-[#0b63ce] dark:text-blue-400">{row.resKohm}</td>
                        <td className="code-ltr px-3 py-1.5 text-slate-600 dark:text-slate-300">{row.voltV}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 187.25K Discharge Sensor Table */}
            <div>
              <h4 className="mb-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'حساس حرارة طرد الضاغط (الخارجي)',
                  'Sonde de température refoulement compresseur',
                  'Outdoor Compressor Discharge Sensor'
                )}
              </h4>
              <p className="code-ltr mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                R(0) = 187.25 kΩ · B(0/100) = 3979 · Pull-down: 6.8 kΩ
              </p>
              <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full border-collapse text-center text-xs">
                  <thead className="sticky top-0 bg-slate-100 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="px-3 py-2">°C</th>
                      <th className="px-3 py-2">kΩ</th>
                      <th className="px-3 py-2">AD (V)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {HISENSE_SENSOR_187K_CURVE.map((row, idx) => (
                      <tr
                        key={row.tempC}
                        className={
                          row.tempC === 25 || row.tempC === 0
                            ? 'bg-teal-50/80 font-bold dark:bg-teal-950/35'
                            : idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200">{row.tempC} °C</td>
                        <td className="code-ltr px-3 py-1.5 font-semibold text-teal-700 dark:text-teal-300">{row.resKohm}</td>
                        <td className="code-ltr px-3 py-1.5 text-slate-600 dark:text-slate-300">{row.voltV}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Model Specifications */}
          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'مواصفات الموديلات، شحنة R410A، الضواغط واللوحات',
                'Spécifications modèles, charge R410A, compresseurs et cartes',
                'Model Specifications, R410A Charge, Compressors & PCBs'
              )}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
              <table className="w-full min-w-[680px] border-collapse text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="px-2.5 py-2">Model</th>
                    <th className="px-2 py-2">R410A</th>
                    <th className="px-2 py-2">+g/m</th>
                    <th className="px-2 py-2">Pipes</th>
                    <th className="px-2.5 py-2">Compressor</th>
                    <th className="px-2 py-2">Indoor PCB</th>
                    <th className="px-2 py-2">Outdoor PCB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {HISENSE_MODEL_SPECS.map((row, idx) => (
                    <tr
                      key={row.model}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-2.5 py-1.5 font-extrabold text-[#0b63ce] dark:text-blue-400">{row.model}</td>
                      <td className="code-ltr px-2 py-1.5 font-bold text-slate-800 dark:text-slate-100">{row.chargeG}</td>
                      <td className="code-ltr px-2 py-1.5 text-slate-600 dark:text-slate-300">{row.addGPerM}</td>
                      <td className="code-ltr px-2 py-1.5 text-slate-700 dark:text-slate-300">{row.pipes}</td>
                      <td className="code-ltr px-2.5 py-1.5 text-slate-700 dark:text-slate-300">{row.compressor}</td>
                      <td className="code-ltr px-2 py-1.5 text-slate-600 dark:text-slate-300">{row.pcbIn}</td>
                      <td className="code-ltr px-2 py-1.5 text-slate-600 dark:text-slate-300">{row.pcbOut}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'fans' && (
        <div className="space-y-5 p-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Indoor DC Fan (7-pin) */}
            <div>
              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'مروحة الوحدة الداخلية DC (7 أطراف)',
                  'Ventilateur intérieur DC (7 broches)',
                  'Indoor DC Fan Motor (7-pin)'
                )}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full min-w-[320px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                      <th className="px-2.5 py-2">Pin</th>
                      <th className="px-2.5 py-2">{t('اللون', 'Couleur', 'Color')}</th>
                      <th className="px-2.5 py-2">Signal</th>
                      <th className="px-2.5 py-2">Voltage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {HISENSE_INDOOR_DC_FAN.map((row, idx) => (
                      <tr
                        key={row.pin}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200">{row.pin}</td>
                        <td className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                          {lang === 'ar' ? row.colorAr : lang === 'en' ? row.colorEn : row.colorFr}
                        </td>
                        <td className="code-ltr px-2.5 py-1.5 font-bold text-[#0b63ce] dark:text-blue-400">{row.signal}</td>
                        <td className="code-ltr px-2.5 py-1.5 text-slate-700 dark:text-slate-300">{row.voltage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Outdoor DC Fan (6-pin) */}
            <div>
              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'مروحة الوحدة الخارجية DC (6 أطراف)',
                  'Ventilateur extérieur DC (6 broches)',
                  'Outdoor DC Fan Motor (6-pin)'
                )}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full min-w-[320px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                      <th className="px-2.5 py-2">Pin</th>
                      <th className="px-2.5 py-2">{t('اللون', 'Couleur', 'Color')}</th>
                      <th className="px-2.5 py-2">Signal</th>
                      <th className="px-2.5 py-2">Voltage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {HISENSE_OUTDOOR_DC_FAN.map((row, idx) => (
                      <tr
                        key={row.pin}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200">{row.pin}</td>
                        <td className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                          {lang === 'ar' ? row.colorAr : lang === 'en' ? row.colorEn : row.colorFr}
                        </td>
                        <td className="code-ltr px-2.5 py-1.5 font-bold text-teal-700 dark:text-teal-300">{row.signal}</td>
                        <td className="code-ltr px-2.5 py-1.5 text-slate-700 dark:text-slate-300">{row.voltage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3 text-xs text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-slate-200">
              <p className="font-bold text-[#0b63ce] dark:text-blue-300">
                {t('اختبار Jumper الأزرق (CN804)', 'Test cavalier bleu (CN804)', 'Blue Jumper Test (CN804)')}
              </p>
              <p className="mt-1 leading-relaxed">
                {t(
                  'اقصر الطرفين الأزرقين CN804 على اللوحة الخارجية وأعد التشغيل لتشغيل الوحدة الخارجية منفردة (50–55Hz) لعزل أعطال الاتصال أو للتشغيل تحت 18°C.',
                  'Shunter les 2 broches bleues CN804 pour démarrer l’unité extérieure seule (50–55 Hz), isoler un défaut de communication ou forcer le froid sous 18 °C.',
                  'Short the two blue CN804 terminals to run the outdoor unit standalone (50–55 Hz) to rule out communication faults or run cooling below 18 °C.'
                )}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 text-xs text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-200">
              <p className="font-bold text-slate-900 dark:text-slate-100">
                {t('فحوصات سريعة (SI–N / المروحة / الفلتر / الضاغط)', 'Contrôles rapides (SI–N / Ventilo / Filtre / Comp.)', 'Quick Checks (SI–N / Fan / Filter / Comp.)')}
              </p>
              <ul className="mt-1 space-y-1 leading-relaxed">
                <li>• <span className="code-ltr font-semibold">SI–N</span>: {t('يتذبذب بين 0V و24V.', 'fluctue entre 0 V et 24 V.', 'fluctuates between 0V and 24V.')}</li>
                <li>• {t('مروحة DC: أدر المحرك دورة كاملة وقِس الأصفر–GND (0V و5V DC).', 'Ventilateur DC : 1 tour manuel, Jaune–GND alterne 0 V / 5 V DC.', 'DC fan: rotate 1+ turn, Yellow–GND repeats 0V and 5V DC.')}</li>
                <li>• {t('لوحة الفلتر: جهد الدخل = جهد الخرج.', 'Carte filtre : tension entrée = tension sortie.', 'Filter board: input voltage equals output voltage.')}</li>
                <li>• {t('الضاغط: الأطراف U/V/W متساوية (بضع أومات، وليست 0 أو ∞).', 'Compresseur : U/V/W égales (quelques Ω, ni 0 ni ∞).', 'Compressor: U/V/W equal (a few Ω, neither 0 nor ∞).')}</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
