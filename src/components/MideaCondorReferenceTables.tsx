import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  MIDEA_CONDOR_DC_FAN_PINOUT,
  MIDEA_CONDOR_DUAL_CODE_TABLE,
  MIDEA_CONDOR_INFO_INQUIRY,
  MIDEA_CONDOR_OUTDOOR_18K_LED_TABLE,
} from '../data/mideaCondorReferenceData';

interface MideaCondorReferenceTablesProps {
  lang: AppLanguage;
}

type RefTab = 'dual' | 'outdoor18k' | 'diagnostics';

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

export function MideaCondorReferenceTables({ lang }: MideaCondorReferenceTablesProps) {
  const [tab, setTab] = useState<RefTab>('dual');
  const isAr = lang === 'ar';

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: RefTab; label: string }[] = [
    {
      id: 'dual',
      label: t('القائمتان (E/F/P ↔ EH/EC/PC)', '2 listes (E/F/P ↔ EH/EC/PC)', '2 Lists (E/F/P ↔ EH/EC/PC)'),
    },
    {
      id: 'outdoor18k',
      label: t('ليدات الخارجية (18K+)', 'LEDs extérieures (18K+)', 'Outdoor LEDs (18K+)'),
    },
    {
      id: 'diagnostics',
      label: t('فحص الريموت ومروحة DC', 'Mode diagnostic & ventilateur DC', 'Inquiry & DC Fan'),
    },
  ];

  return (
    <section
      aria-label={t(
        'الجداول المرجعية لميديا إنفرتر وكوندور ألفا',
        'Tableaux de référence Midea Inverter et Condor Alpha',
        'Midea Inverter & Condor Alpha reference tables'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      {/* Safety Banner from PDF p.3 */}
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
        <div className="overflow-x-auto" dir="ltr">
          <table className="w-full min-w-[620px] border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                <th className="w-16 border-r border-slate-200 px-2.5 py-2.5 text-center dark:border-slate-700/80">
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
                  key={row.classicCode}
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
                    {row.classicOpBlinks}× · {row.classicTimer}
                  </td>
                  <td className="code-ltr border-r border-slate-200 px-2.5 py-2 text-center font-extrabold text-teal-700 dark:border-slate-700/80 dark:text-teal-300">
                    {row.extendedCode}
                  </td>
                  <td className="code-ltr border-r border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:text-slate-300">
                    {row.extOpBlinks}× · {row.extTimer}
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

      {tab === 'diagnostics' && (
        <div className="space-y-4 p-4">
          {/* Remote Inquiry How-to */}
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3 text-xs text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-slate-200">
            <p className="font-bold text-[#0b63ce] dark:text-blue-300">
              {t(
                'الدخول لوضع فحص القيم عبر الريموت (Information Inquiry)',
                'Accès au mode diagnostic télécommande (Information Inquiry)',
                'How to enter Remote Information Inquiry Mode'
              )}
            </p>
            <p className="mt-1 leading-relaxed">
              {t(
                'اضغط زر LED (أو DO NOT DISTURB) ثلاث مرات، ثم زر SWING (أو AIR DIRECTION) ثلاث مرات خلال 10 ثوانٍ حتى تسمع صفارة لمدة ثانيتين. بعدها استخدم LED للتالي وSWING للسابق (يظهر الرمز ثانيتين ثم القيمة 25 ثانية).',
                'Appuyer 3 fois sur LED (ou DO NOT DISTURB), puis 3 fois sur SWING (ou AIR DIRECTION) en moins de 10 s (bip de 2 s). LED = suivant, SWING = précédent (code 2 s, valeur 25 s).',
                'Press LED (or DO NOT DISTURB) 3 times, then SWING (or AIR DIRECTION) 3 times within 10s (2s beep confirms). Use LED for next, SWING for previous (code shows 2s, value 25s).'
              )}
            </p>
          </div>

          {/* Inquiry Parameters Table */}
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

          {/* DC Fan Pinout Table */}
          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'جدول جهود فيشة محرك مروحة DC (6 أطراف — شريحة مدمجة)',
                'Tensions connecteur ventilateur DC (6 broches, puce intégrée)',
                'DC Fan Motor Connector Voltages (6-pin, integrated chip)'
              )}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80" dir="ltr">
              <table className="w-full min-w-[460px] border-collapse text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                    <th className="px-2.5 py-2">Pin</th>
                    <th className="px-2.5 py-2">{t('اللون', 'Couleur', 'Color')}</th>
                    <th className="px-2.5 py-2">Signal</th>
                    <th className="px-2.5 py-2">220–240V~</th>
                    <th className="px-2.5 py-2">115V~</th>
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
                      <td className="code-ltr px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200">
                        {row.pin}
                      </td>
                      <td className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                        {lang === 'ar' ? row.colorAr : lang === 'en' ? row.colorEn : row.colorFr}
                      </td>
                      <td className="code-ltr px-2.5 py-1.5 font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.signal}
                      </td>
                      <td className="code-ltr px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                        {row.v220}
                      </td>
                      <td className="code-ltr px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                        {row.v115}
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
