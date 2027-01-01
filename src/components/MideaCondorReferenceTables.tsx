import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  MIDEA_CONDOR_AC_FAN_WINDINGS,
  MIDEA_CONDOR_COMP_WINDING_TABLE,
  MIDEA_CONDOR_DATA_CHECK_CHANNELS,
  MIDEA_CONDOR_DC_FAN_PINOUT,
  MIDEA_CONDOR_DISPLAY_CODES,
  MIDEA_CONDOR_DUAL_CODE_TABLE,
  MIDEA_CONDOR_INFO_INQUIRY,
  MIDEA_CONDOR_IPM_DIODE_TABLE,
  MIDEA_CONDOR_NO_CODE_PROTECTIONS,
  MIDEA_CONDOR_OUTDOOR_18K_LED_TABLE,
  MIDEA_CONDOR_OUTDOOR_DC_FAN_FEEDBACK,
  MIDEA_CONDOR_PC40_SUBCODES,
  MIDEA_CONDOR_SENSOR_RT_CURVE,
  MIDEA_CONDOR_ST_STOP_CODES,
} from '../data/mideaCondorReferenceData';

interface MideaCondorReferenceTablesProps {
  lang: AppLanguage;
}

type RefTab = 'dual' | 'outdoor18k' | 'components' | 'p4diag';

function LedBadge({ state, color }: { state: 'ON' | 'OFF' | 'FLASH' | 'LIGHT'; color: 'green' | 'red' }) {
  const isFlash = state === 'FLASH';
  const isOn = state === 'ON' || state === 'LIGHT';
  const dotClass = isFlash
    ? color === 'green'
      ? 'animate-pulse bg-emerald-500 ring-2 ring-emerald-200 dark:bg-emerald-400 dark:ring-emerald-900/60'
      : 'animate-pulse bg-rose-500 ring-2 ring-rose-200 dark:bg-rose-400 dark:ring-rose-900/60'
    : isOn
    ? color === 'green'
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : 'bg-rose-500 dark:bg-rose-400'
    : 'bg-slate-300 dark:bg-slate-600';

  const textClass = isFlash || isOn
    ? color === 'green'
      ? 'text-emerald-700 dark:text-emerald-300'
      : 'text-rose-700 dark:text-rose-300'
    : 'text-slate-400 dark:text-slate-500';

  return (
    <div className="inline-flex items-center justify-center gap-1.5">
      <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
      <span className={`code-ltr text-[11px] font-bold ${textClass}`}>{state}</span>
    </div>
  );
}

function formatLedCell(blinks: number, timer: 'OFF' | 'ON' | 'FLASH') {
  if (blinks <= 0) return '—';
  return `${blinks}× · ${timer}`;
}

export function MideaCondorReferenceTables({ lang }: MideaCondorReferenceTablesProps) {
  const [tab, setTab] = useState<RefTab>('dual');
  const isAr = lang === 'ar';

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: RefTab; label: string }[] = [
    {
      id: 'dual',
      label: t('القائمتان والشاشة', '2 listes & affichage', '2 Lists & Display'),
    },
    {
      id: 'outdoor18k',
      label: t('ليدات الخارجية (18K+)', 'LEDs extérieures (18K+)', 'Outdoor LEDs (18K+)'),
    },
    {
      id: 'components',
      label: t('الحساسات، المراوح، IPM والضاغط', 'Sondes, ventilateurs, IPM & comp.', 'Sensors, Fans, IPM & Comp.'),
    },
    {
      id: 'p4diag',
      label: t('P4 / ST وفحص الريموت', 'P4 / ST & diagnostic', 'P4 / ST & Diagnostics'),
    },
  ];

  return (
    <section
      aria-label={t(
        'الجداول المرجعية لميديا إنفرتر وكوندور ألفا وكيوا SAA-WKB23',
        'Tableaux de référence Midea Inverter, Condor Alpha et KIOWA SAA-WKB23',
        'Midea Inverter, Condor Alpha & KIOWA SAA-WKB23 reference tables'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      {/* Safety Banner */}
      <div className="flex items-start gap-2.5 border-b border-amber-200/90 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="leading-relaxed">
          <strong className="font-bold">
            {t('تنبيه أمان (P–N):', 'Sécurité (P–N) :', 'Safety (P–N):')}
          </strong>{' '}
          {t(
            'المكثفات تحتفظ بالشحنة بعد فصل الكهرباء. قِس الجهد المستمر DC بين P وN خلف اللوحة الرئيسية: التفريغ آمن عندما يكون أقل من 36V DC.',
            'Les condensateurs restent chargés hors tension. Mesurer la tension continue entre P et N : décharge sûre sous 36 V DC.',
            'Capacitors stay charged after power off. Check DC voltage between P and N on the main PCB: safe when below 36V DC.'
          )}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/70">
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

      {tab === 'dual' && (
        <div className="space-y-4 p-4">
          {/* Code Anatomy & Flash Timing */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3 text-xs text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-slate-200">
              <p className="font-bold text-[#0b63ce] dark:text-blue-300">
                {t('بنية الكود الجديد (مثال: PC04)', 'Structure du nouveau code (ex. PC04)', 'New Code Structure (e.g. PC04)')}
              </p>
              <div className="mt-1.5 space-y-1 leading-relaxed">
                <p>
                  <span className="code-ltr font-bold">1st:</span>{' '}
                  <span className="code-ltr font-semibold">E</span> = {t('خطأ', 'Erreur', 'Error')} ·{' '}
                  <span className="code-ltr font-semibold">P</span> = {t('حماية', 'Protection', 'Protection')} ·{' '}
                  <span className="code-ltr font-semibold">F</span> = {t('عطل', 'Défaut', 'Faulty')} ·{' '}
                  <span className="code-ltr font-semibold">L</span> = {t('تحديد تردد', 'Limite fréq.', 'Freq. Limit')}
                </p>
                <p>
                  <span className="code-ltr font-bold">2nd:</span>{' '}
                  <span className="code-ltr font-semibold">H</span> = {t('داخلي', 'Intérieur', 'Indoor')} ·{' '}
                  <span className="code-ltr font-semibold">C</span> = {t('خارجي', 'Extérieur', 'Outdoor')} ·{' '}
                  <span className="code-ltr font-semibold">L</span> = {t('أخرى', 'Autre', 'Other')}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 text-xs text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-200">
              <p className="font-bold text-slate-900 dark:text-slate-100">
                {t('توقيت وميض الليد (2Hz)', 'Cycle de clignotement LED (2 Hz)', 'LED Flash Timing (2Hz)')}
              </p>
              <p className="mt-1.5 leading-relaxed">
                <span className="code-ltr font-bold">1s · 0.4s · 1.2s · 0.4s</span>{' '}
                {t(
                  '(☆ = وميض بتردد 2Hz، X = OFF، O = ON). يتوقف التتابع بتوقف مؤقت بين كل مجموعة ومضات.',
                  '(☆ = clignote 2 Hz, X = OFF, O = ON). Chaque série est séparée par une pause.',
                  '(☆ = flashes at 2Hz, X = OFF, O = ON). Repeated with a pause between cycles.'
                )}
              </p>
            </div>
          </div>

          {/* Dual Error Code Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
            <table className="w-full min-w-[640px] border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                  <th className="w-24 border-r border-slate-200 px-2.5 py-2.5 text-center dark:border-slate-700/80">
                    {t('كلاسيك', 'Liste 1', 'List 1')}
                  </th>
                  <th className="w-24 border-r border-slate-200 px-2.5 py-2.5 text-center dark:border-slate-700/80">
                    {t('ومضات / مؤقت', 'Op / Timer', 'Op / Timer')}
                  </th>
                  <th className="w-20 border-r border-slate-200 px-2.5 py-2.5 text-center dark:border-slate-700/80">
                    {t('حديث', 'Liste 2', 'List 2')}
                  </th>
                  <th className="w-24 border-r border-slate-200 px-2.5 py-2.5 text-center dark:border-slate-700/80">
                    {t('ومضات / مؤقت', 'Op / Timer', 'Op / Timer')}
                  </th>
                  <th
                    dir={isAr ? 'rtl' : 'ltr'}
                    className={`px-3.5 py-2.5 ${isAr ? 'text-right' : 'text-left'}`}
                  >
                    {t('الوصف (Error Information)', 'Description', 'Error Information')}
                  </th>
                  <th className="w-14 border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                    Ref
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                {MIDEA_CONDOR_DUAL_CODE_TABLE.map((row, idx) => (
                  <tr
                    key={`${row.classicCode}-${row.extendedCode}`}
                    className={
                      idx % 2 === 0
                        ? 'bg-white dark:bg-[#0f1724]'
                        : 'bg-slate-50/75 dark:bg-slate-900/40'
                    }
                  >
                    <td className="code-ltr border-r border-slate-200 px-2.5 py-2 text-center font-extrabold text-[#0b63ce] dark:border-slate-700/80 dark:text-blue-400">
                      {row.classicCode}
                    </td>
                    <td className="code-ltr border-r border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:text-slate-300">
                      {formatLedCell(row.classicOpBlinks, row.classicTimer)}
                    </td>
                    <td className="code-ltr border-r border-slate-200 px-2.5 py-2 text-center font-extrabold text-teal-700 dark:border-slate-700/80 dark:text-teal-300">
                      {row.extendedCode}
                    </td>
                    <td className="code-ltr border-r border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:text-slate-300">
                      {formatLedCell(row.extOpBlinks, row.extTimer)}
                    </td>
                    <td
                      dir={isAr ? 'rtl' : 'ltr'}
                      className={`px-3.5 py-2 font-medium text-slate-900 dark:text-slate-100 ${
                        isAr ? 'text-right' : 'text-left'
                      }`}
                    >
                      {lang === 'ar' ? row.descAr : lang === 'en' ? row.descEn : row.descFr}
                    </td>
                    <td className="code-ltr border-l border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-500 dark:border-slate-700/80 dark:text-slate-400">
                      {row.solutionPage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Protections without codes + Indoor display codes */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80">
              <div className="border-b border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-100">
                {t(
                  'حمايات توقف الضاغط بدون كود خطأ',
                  'Protections arrêt compresseur sans code erreur',
                  'Compressor-Stop Protections Without Error Codes'
                )}
              </div>
              <table className="w-full border-collapse text-xs">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_NO_CODE_PROTECTIONS.map((row, idx) => (
                    <tr
                      key={row.no}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="w-8 px-2.5 py-2 text-center font-bold text-slate-500 dark:text-slate-400">
                        {row.no}
                      </td>
                      <td className="px-2.5 py-2 font-medium text-slate-900 dark:text-slate-100">
                        {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                      </td>
                      <td className="code-ltr whitespace-nowrap px-2.5 py-2 text-center text-[11px] font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.thresholds}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80">
              <div className="border-b border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-100">
                {t(
                  'رموز شاشة الوحدة الداخلية (Display Codes)',
                  'Codes d’affichage unité intérieure',
                  'Indoor Display Codes'
                )}
              </div>
              <table className="w-full border-collapse text-xs">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_DISPLAY_CODES.map((row, idx) => (
                    <tr
                      key={row.code}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr w-14 px-2.5 py-2 text-center font-extrabold text-teal-700 dark:text-teal-300">
                        {row.code}
                      </td>
                      <td className="px-2.5 py-2 font-medium text-slate-900 dark:text-slate-100">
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

      {tab === 'outdoor18k' && (
        <div className="overflow-x-auto" dir="ltr">
          <div
            dir={isAr ? 'rtl' : 'ltr'}
            className="border-b border-slate-200 bg-white px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0f1724] dark:text-slate-400"
          >
            {t(
              'جدول ليدات اللوحة الخارجية (LED خضراء وحمراء) لموديلات 18K فأعلى:',
              'Carte extérieure 18K et plus — 2 LEDs (VERTE et ROUGE) :',
              'Outdoor main board for 18K and above — GREEN & RED LEDs:'
            )}
          </div>
          <table className="w-full min-w-[520px] border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                <th className="w-10 border-r border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                  No.
                </th>
                <th
                  dir={isAr ? 'rtl' : 'ltr'}
                  className={`px-3.5 py-2.5 ${isAr ? 'text-right' : 'text-left'}`}
                >
                  {t('الحالة / العطل (Problem)', 'Problème', 'Problem')}
                </th>
                <th className="w-24 border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                  LED (GREEN)
                </th>
                <th className="w-24 border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                  LED (RED)
                </th>
                <th className="w-16 border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                  Sol.
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
              {MIDEA_CONDOR_OUTDOOR_18K_LED_TABLE.map((row, idx) => (
                <tr
                  key={row.no}
                  className={
                    idx % 2 === 0
                      ? 'bg-white dark:bg-[#0f1724]'
                      : 'bg-slate-50/75 dark:bg-slate-900/40'
                  }
                >
                  <td className="border-r border-slate-200 px-2 py-2.5 text-center font-bold text-slate-700 dark:border-slate-700/80 dark:text-slate-300">
                    {row.no}
                  </td>
                  <td
                    dir={isAr ? 'rtl' : 'ltr'}
                    className={`px-3.5 py-2.5 font-medium text-slate-900 dark:text-slate-100 ${
                      isAr ? 'text-right' : 'text-left'
                    }`}
                  >
                    {lang === 'ar' ? row.problemAr : lang === 'en' ? row.problemEn : row.problemFr}
                  </td>
                  <td className="border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                    <LedBadge state={row.green} color="green" />
                  </td>
                  <td className="border-l border-slate-200 px-2 py-2.5 text-center dark:border-slate-700/80">
                    <LedBadge state={row.red} color="red" />
                  </td>
                  <td className="code-ltr border-l border-slate-200 px-2 py-2.5 text-center text-[11px] font-bold text-[#0b63ce] dark:border-slate-700/80 dark:text-blue-400">
                    {row.solution}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'components' && (
        <div className="space-y-5 p-4">
          {/* Sensor R-T Curve */}
          <div>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'قيم مقاومة الحساسات (T1–T4: 10 kΩ @ 25°C | T5 / TP: طرد الضاغط ≈ 56 kΩ @ 25°C)',
                  'Courbe R–T des sondes (T1–T4 : 10 kΩ @ 25 °C | T5 / TP : refoulement ≈ 56 kΩ @ 25 °C)',
                  'Temperature Sensor R–T Values (T1–T4: 10 kΩ @ 25 °C | T5 / TP: discharge ≈ 56 kΩ @ 25 °C)'
                )}
              </h4>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t(
                  'قيم تقريبية (≈) مقروءة من منحنى الدليل',
                  'Valeurs approximatives (≈) lues sur la courbe du manuel',
                  'Approximate values (≈) read from manual R–T graph'
                )}
              </span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
              <table className="w-full min-w-[380px] border-collapse text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="px-3 py-2">°C</th>
                    <th className="px-3 py-2">T1 / T2 / T3 / T4 (kΩ)</th>
                    <th className="px-3 py-2">T5 / TP (kΩ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_SENSOR_RT_CURVE.map((row, idx) => (
                    <tr
                      key={row.tempC}
                      className={
                        row.tempC === 25
                          ? 'bg-blue-50/80 font-bold dark:bg-blue-950/35'
                          : idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200">
                        {row.tempC} °C
                      </td>
                      <td className="code-ltr px-3 py-1.5 font-semibold text-[#0b63ce] dark:text-blue-400">
                        {row.t1to4Kohm}
                      </td>
                      <td className="code-ltr px-3 py-1.5 font-semibold text-teal-700 dark:text-teal-300">
                        {row.t5Kohm}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AC Fan Windings */}
          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'مقاومة ملفات مروحة الوحدة الداخلية AC (عند 20°C)',
                'Résistance des enroulements ventilateur intérieur AC (à 20 °C)',
                'Indoor AC Fan Motor Winding Resistance (at 20 °C)'
              )}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
              <table className="w-full min-w-[440px] border-collapse text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="px-3 py-2">Model</th>
                    <th className="px-3 py-2">Black – Red</th>
                    <th className="px-3 py-2">White – Black</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_AC_FAN_WINDINGS.map((row, idx) => (
                    <tr
                      key={row.model}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-3 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                        {row.model}
                      </td>
                      <td className="code-ltr px-3 py-1.5 text-slate-700 dark:text-slate-300">
                        {row.blackRed}
                      </td>
                      <td className="code-ltr px-3 py-1.5 text-slate-700 dark:text-slate-300">
                        {row.whiteBlack}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t(
                'فحص خرج اللوحة (AC): وضع المروحة العالية بعد 15 ثانية — الجهد بين Pin 1 وPin 2 (أحمر-أسود) أقل من 100V (شبكة 220V) أو 50V (شبكة 115V) يعني عطل اللوحة الداخلية.',
                'Test sortie carte (AC) : grande vitesse après 15 s — tension Pin 1–2 (Rouge–Noir) < 100 V (208–240 V) ou < 50 V (115 V) = carte intérieure défectueuse.',
                'PCB output check (AC): high fan after 15s — voltage Pin 1–2 (Red–Black) < 100V (208–240V supply) or < 50V (115V supply) = replace indoor PCB.'
              )}
            </p>
          </div>

          {/* Indoor DC Fan (6-pin) & Outdoor DC Fan Feedback (5-pin) */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'مروحة DC داخلية (6 أطراف — شريحة مدمجة)',
                  'Ventilateur DC intérieur (6 broches, puce intégrée)',
                  'Indoor DC Fan (6-pin, integrated chip)'
                )}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full min-w-[360px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                      <th className="px-2 py-2">Pin</th>
                      <th className="px-2 py-2">{t('اللون', 'Couleur', 'Color')}</th>
                      <th className="px-2 py-2">Signal</th>
                      <th className="px-2 py-2">220–240V~</th>
                      <th className="px-2 py-2">115V~</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {MIDEA_CONDOR_DC_FAN_PINOUT.map((row, idx) => (
                      <tr
                        key={row.pin}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-2 py-1.5 font-bold text-slate-800 dark:text-slate-200">
                          {row.pin}
                        </td>
                        <td className="px-2 py-1.5 text-slate-700 dark:text-slate-300">
                          {lang === 'ar' ? row.colorAr : lang === 'en' ? row.colorEn : row.colorFr}
                        </td>
                        <td className="code-ltr px-2 py-1.5 font-bold text-[#0b63ce] dark:text-blue-400">
                          {row.signal}
                        </td>
                        <td className="code-ltr px-2 py-1.5 text-slate-700 dark:text-slate-300">
                          {row.v220}
                        </td>
                        <td className="code-ltr px-2 py-1.5 text-slate-700 dark:text-slate-300">
                          {row.v115}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'مروحة DC خارجية — فيشة التغذية الراجعة (5 أطراف)',
                  'Ventilateur DC ext. — connecteur feedback (5 broches)',
                  'Outdoor DC Fan — Feedback Connector (5-pin)'
                )}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full min-w-[340px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                      <th className="px-2 py-2">Pin</th>
                      <th className="px-2 py-2">{t('اللون', 'Couleur', 'Color')}</th>
                      <th className="px-2 py-2">Signal</th>
                      <th className="px-2 py-2">{t('الفحص', 'Contrôle', 'Check')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {MIDEA_CONDOR_OUTDOOR_DC_FAN_FEEDBACK.map((row, idx) => (
                      <tr
                        key={row.pin}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-2 py-1.5 font-bold text-slate-800 dark:text-slate-200">
                          {row.pin}
                        </td>
                        <td className="px-2 py-1.5 text-slate-700 dark:text-slate-300">
                          {lang === 'ar' ? row.colorAr : lang === 'en' ? row.colorEn : row.colorFr}
                        </td>
                        <td className="code-ltr px-2 py-1.5 font-bold text-teal-700 dark:text-teal-300">
                          {row.signal}
                        </td>
                        <td className="code-ltr px-2 py-1.5 text-slate-600 dark:text-slate-300">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {t(
                  'فيشة UVW الخارجية: أصفر = U · أزرق = V · أحمر = W (يجب تساوي U–V، U–W، V–W).',
                  'Connecteur UVW ext. : Jaune = U · Bleu = V · Rouge = W (U–V = U–W = V–W).',
                  'Outdoor UVW connector: Yellow = U · Blue = V · Red = W (U–V, U–W, V–W must be equal).'
                )}
              </p>
            </div>
          </div>

          {/* IPM Diode Test & Compressor Windings */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'فحص موديول IPM بوضع الدايود (Diode Mode)',
                  'Test module IPM en mode diode',
                  'IPM Conductivity Check (Diode Mode)'
                )}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full min-w-[320px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                      <th className="px-3 py-2 text-rose-600 dark:text-rose-400">Red (+)</th>
                      <th className="px-3 py-2 text-slate-800 dark:text-slate-200">Black (−)</th>
                      <th className="px-3 py-2">{t('القيمة السليمة', 'Valeur normale', 'Normal Value')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {MIDEA_CONDOR_IPM_DIODE_TABLE.map((row, idx) => (
                      <tr
                        key={`${row.redLead}-${row.blackLead}`}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-3 py-1.5 font-bold text-rose-700 dark:text-rose-300">
                          {row.redLead}
                        </td>
                        <td className="code-ltr px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200">
                          {row.blackLead}
                        </td>
                        <td className="code-ltr px-3 py-1.5 font-semibold text-[#0b63ce] dark:text-blue-400">
                          {row.normalValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {t(
                  'مقاومة المفاعل (Reactor): قريبة من 0–1 Ω (وليس Open).',
                  'Résistance de la self (Reactor) : environ 0–1 Ω (non ouverte).',
                  'Reactor normal resistance: around 0–1 Ω (not open).'
                )}
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'مقاومة ملفات الضاغط (U–V = V–W = U–W عند 20°C)',
                  'Résistance enroulements compresseur (U–V = V–W = U–W à 20 °C)',
                  'Compressor Winding Resistance (U–V = V–W = U–W at 20 °C)'
                )}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
                <table className="w-full min-w-[300px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                      <th className="px-3 py-2">Compressor Model</th>
                      <th className="px-3 py-2">20 °C (Ω)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                    {MIDEA_CONDOR_COMP_WINDING_TABLE.map((row, idx) => (
                      <tr
                        key={row.model}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#0f1724]'
                            : 'bg-slate-50/75 dark:bg-slate-900/40'
                        }
                      >
                        <td className="code-ltr px-3 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                          {row.model}
                        </td>
                        <td className="code-ltr px-3 py-1.5 font-semibold text-[#0b63ce] dark:text-blue-400">
                          {row.resistance20C}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {t(
                  'أطراف الضاغط: 1 أزرق = U · 2 أحمر = V · 3 أسود = W.',
                  'Bornes compresseur : 1 Bleu = U · 2 Rouge = V · 3 Noir = W.',
                  'Compressor terminals: 1 Blue = U · 2 Red = V · 3 Black = W.'
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'p4diag' && (
        <div className="space-y-5 p-4">
          {/* P4 / PC40-PC49 Sub-codes */}
          <div>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'الأكواد الفرعية لعطل P4 / PC04 (تظهر عبر JC-01 أو DR.Smart أو CH 0)',
                  'Sous-codes détaillés P4 / PC04 (testeur JC-01, DR.Smart ou CH 0)',
                  'Detailed P4 / PC04 Sub-codes (JC-01, DR.Smart tester, or CH 0)'
                )}
              </h4>
              <span className="code-ltr text-[11px] text-slate-500 dark:text-slate-400">
                JC-01: 17222000A55250 · DR.Smart: 17222000A55927
              </span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
              <table className="w-full min-w-[560px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="w-20 px-3 py-2 text-center">Code</th>
                    <th className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('المعنى', 'Signification', 'Meaning')}
                    </th>
                    <th className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('الخطوات المقترحة بالترتيب', 'Intervention (dans l’ordre)', 'Service Suggestion (in order)')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_PC40_SUBCODES.map((row, idx) => (
                    <tr
                      key={row.code}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-3 py-2 text-center font-extrabold text-rose-700 dark:text-rose-400">
                        {row.code}
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                        {lang === 'ar' ? row.meaningAr : lang === 'en' ? row.meaningEn : row.meaningFr}
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                        {lang === 'ar' ? row.suggestionAr : lang === 'en' ? row.suggestionEn : row.suggestionFr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Information Inquiry (LED x3 + SWING x3) */}
          <div className="space-y-2.5">
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3 text-xs text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-slate-200">
              <p className="font-bold text-[#0b63ce] dark:text-blue-300">
                {t(
                  'فحص القيم عبر الريموت (Parameter Checking / Information Inquiry)',
                  'Mode diagnostic télécommande (Parameter Checking)',
                  'Parameter Checking Mode (Information Inquiry)'
                )}
              </p>
              <p className="mt-1 leading-relaxed">
                {t(
                  'اضغط LED (أو DO NOT DISTURB) ثلاث مرات ثم SWING (أو AIR DIRECTION) ثلاث مرات خلال 10 ثوانٍ حتى تسمع صفارة لمدة ثانيتين. بعدها LED للتالي وSWING للسابق (يظهر الرمز ثانيتين ثم القيمة 25 ثانية).',
                  'Appuyer 3× sur LED (ou DO NOT DISTURB) puis 3× sur SWING (ou AIR DIRECTION) en moins de 10 s (bip 2 s). LED = suivant, SWING = précédent (code 2 s, valeur 25 s).',
                  'Press LED (or DO NOT DISTURB) 3× then SWING (or AIR DIRECTION) 3× within 10s (2s beep). LED = next, SWING = previous (code 2s, value 25s).'
                )}
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
              <table className="w-full min-w-[440px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="w-16 px-3 py-2 text-center">Code</th>
                    <th className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('القيمة المعروضة', 'Signification', 'Meaning')}
                    </th>
                    <th className="w-40 px-3 py-2 text-center">
                      {t('النطاق', 'Plage', 'Range')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_INFO_INQUIRY.map((row, idx) => (
                    <tr
                      key={row.code}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-3 py-1.5 text-center font-extrabold text-[#0b63ce] dark:text-blue-400">
                        {row.code}
                      </td>
                      <td className="px-3 py-1.5 font-medium text-slate-800 dark:text-slate-100">
                        {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                      </td>
                      <td className="code-ltr px-3 py-1.5 text-center text-slate-600 dark:text-slate-300">
                        {row.range}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Checking Mode (BreezeleSS+ / AllEasy Pro / Xtreme) */}
          <div className="space-y-2.5">
            <div className="rounded-xl border border-teal-200/80 bg-teal-50/70 p-3 text-xs text-slate-800 dark:border-teal-900/60 dark:bg-teal-950/35 dark:text-slate-200">
              <p className="font-bold text-teal-800 dark:text-teal-300">
                {t(
                  'وضع القنوات (Data Checking: BreezeleSS+ / AllEasy Pro / Xtreme)',
                  'Mode canaux Data Checking (BreezeleSS+ / AllEasy Pro / Xtreme)',
                  'Data Checking Mode (BreezeleSS+ / AllEasy Pro / Xtreme)'
                )}
              </p>
              <p className="mt-1 leading-relaxed">
                {t(
                  'اضغط زر التشغيل (Power) + المروحة (Fan) لمدة 7 ثوانٍ للدخول، واضغطهما 2 ثانية للخروج (يخرج تلقائياً بعد 60 ثانية). تنقل بأزرار Up/Down بين القنوات CH 0–30.',
                  'Maintenir Power + Fan pendant 7 s pour entrer, 2 s pour sortir (sortie auto après 60 s). Up/Down pour parcourir CH 0–30.',
                  'Hold Power + Fan for 7s to enter, 2s to exit (auto-exit after 60s). Use Up/Down to browse CH 0–30.'
                )}
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
              <table className="w-full min-w-[460px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="w-12 px-2 py-2 text-center">CH</th>
                    <th className="w-16 px-2 py-2 text-center">Code</th>
                    <th className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('المعنى', 'Signification', 'Meaning')}
                    </th>
                    <th className="w-28 px-2 py-2 text-center">{t('ملاحظة', 'Remarque', 'Remark')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_DATA_CHECK_CHANNELS.map((row, idx) => (
                    <tr
                      key={row.ch}
                      className={
                        row.ch === 0
                          ? 'bg-teal-50/70 font-semibold dark:bg-teal-950/30'
                          : idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-2 py-1.5 text-center font-bold text-teal-700 dark:text-teal-300">
                        {row.ch}
                      </td>
                      <td className="code-ltr px-2 py-1.5 text-center font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.code}
                      </td>
                      <td className="px-3 py-1.5 text-slate-800 dark:text-slate-100">
                        {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                      </td>
                      <td className="code-ltr px-2 py-1.5 text-center text-slate-600 dark:text-slate-300">
                        {row.remark}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Causes of Compressor Stop (ST 1-51) */}
          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'جدول أسباب توقف الضاغط (رمز ST: 1–51)',
                'Causes d’arrêt du compresseur (code ST : 1–51)',
                'Causes of Compressor Stop (ST code: 1–51)'
              )}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
              <table className="w-full min-w-[420px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="w-14 px-2.5 py-2 text-center">ST</th>
                    <th className={`px-3 py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      {t('سبب توقف الضاغط', 'Raison de l’arrêt', 'Reason of Compressor Stop')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
                  {MIDEA_CONDOR_ST_STOP_CODES.map((row, idx) => (
                    <tr
                      key={row.code}
                      className={
                        idx % 2 === 0
                          ? 'bg-white dark:bg-[#0f1724]'
                          : 'bg-slate-50/75 dark:bg-slate-900/40'
                      }
                    >
                      <td className="code-ltr px-2.5 py-1.5 text-center font-extrabold text-[#0b63ce] dark:text-blue-400">
                        {row.code}
                      </td>
                      <td className="px-3 py-1.5 text-slate-800 dark:text-slate-100">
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
    </section>
  );
}
