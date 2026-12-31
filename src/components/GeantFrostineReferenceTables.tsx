import { useState } from 'react';
import { Cable, Cpu, Gauge, ShieldAlert, Zap } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  GEANT_FROSTINE_CONNECTORS,
  GEANT_FROSTINE_EXHAUST_NTC_TABLE,
  GEANT_FROSTINE_NTC_5K_TABLE,
  GEANT_FROSTINE_ODU_BLINKS,
  GEANT_FROSTINE_V5_BLINKS,
} from '../data/geantFrostineCodes';

interface GeantFrostineReferenceTablesProps {
  lang: AppLanguage;
  titleLabel?: string;
}

type FrostineRefTab = 'odu_blink' | 'v5_blink' | 'ntc' | 'connectors';

export function GeantFrostineReferenceTables({
  lang,
  titleLabel = 'Géant Frostine',
}: GeantFrostineReferenceTablesProps) {
  const [activeTab, setActiveTab] = useState<FrostineRefTab>('odu_blink');

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: FrostineRefTab; label: string; icon: typeof Cpu }[] = [
    {
      id: 'odu_blink',
      label: t('وميض ODU (1–33)', 'LED ODU (1–33)', 'ODU Blinks (1–33)'),
      icon: Cpu,
    },
    {
      id: 'v5_blink',
      label: t('لوحة V5 (1–26)', 'Carte V5 (1–26)', 'V5 Board (1–26)'),
      icon: Zap,
    },
    {
      id: 'ntc',
      label: t('جداول NTC (5k / 20k)', 'Sondes NTC (5k / 20k)', 'NTC Tables (5k / 20k)'),
      icon: Gauge,
    },
    {
      id: 'connectors',
      label: t('الموصلات والسلامة', 'Connecteurs & Sécurité', 'Connectors & Safety'),
      icon: Cable,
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
            `المراجع التقنية — ${titleLabel} (DC Inverter)`,
            `Références techniques — ${titleLabel} (DC Inverter)`,
            `Technical Reference — ${titleLabel} (DC Inverter)`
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

      {activeTab === 'odu_blink' && (
        <div>
          <p className="border-b border-slate-200 bg-slate-50/60 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
            {t(
              'دورة الوميض على لوحة التغذية الخارجية: مضيء 0.5 ثانية / مطفأ 0.5 ثانية × عدد الومضات (n)، ثم انطفاء 3 ثوانٍ.',
              'Cycle LED sur la carte d’alimentation extérieure : 0,5 s allumée / 0,5 s éteinte × n clignotements, puis pause de 3 s.',
              'Outdoor power board LED cycle: 0.5 s ON / 0.5 s OFF × n blinks, then 3 s OFF.'
            )}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 sm:text-xs">
                  <th className="w-20 px-3 py-2.5 text-center">
                    {t('الومضات', 'Nb', 'Blinks')}
                  </th>
                  <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                    {t('رسالة العطل', 'Message de défaut', 'Fault message')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GEANT_FROSTINE_ODU_BLINKS.map((row) => (
                  <tr
                    key={row.blinks}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2 text-center">
                      <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.blinks}
                      </span>
                    </td>
                    <td className="border-s border-slate-200 px-3.5 py-2 font-medium text-slate-800 dark:border-slate-700/80 dark:text-slate-100">
                      {t(row.labelAr, row.labelFr, row.labelEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'v5_blink' && (
        <div>
          <p className="border-b border-slate-200 bg-slate-50/60 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
            {t(
              'لوحة V5 المدمجة (All-in-One: تغذية + PFC + IPM في لوحة واحدة). الومضات 27–30 محجوزة.',
              'Carte V5 tout-en-un (Alimentation + PFC + IPM intégrés). Les codes 27 à 30 sont réservés.',
              'V5 All-in-One board (Power + PFC + IPM integrated). Counts 27–30 are reserved.'
            )}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 sm:text-xs">
                  <th className="w-20 px-3 py-2.5 text-center">
                    {t('الومضات', 'Nb', 'Blinks')}
                  </th>
                  <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                    {t('رسالة العطل', 'Message de défaut', 'Fault message')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GEANT_FROSTINE_V5_BLINKS.map((row) => (
                  <tr
                    key={row.blinks}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2 text-center">
                      <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.blinks}
                      </span>
                    </td>
                    <td className="border-s border-slate-200 px-3.5 py-2 font-medium text-slate-800 dark:border-slate-700/80 dark:text-slate-100">
                      {t(row.labelAr, row.labelFr, row.labelEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'ntc' && (
        <div className="space-y-4 p-3.5 sm:p-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-100">
              {t(
                'حساسات IRT / IPT / OPT / الجو الخارجي — R25°C = 5 kΩ ±2% (B25/50 = 3470K)',
                'Sondes IRT / IPT / OPT / Amb. ext. — R25 °C = 5 kΩ ±2 % (B25/50 = 3470 K)',
                'IRT / IPT / OPT / Outdoor Ambient — R25°C = 5 kΩ ±2% (B25/50 = 3470K)'
              )}
            </div>
            <div className="overflow-x-auto" dir="ltr">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/70 font-bold text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-300">
                    <th className="px-3 py-2 text-center">TEMP (°C)</th>
                    <th className="border-l border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                      R (kΩ)
                    </th>
                    <th className="border-l border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                      Voltage (V DC)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {GEANT_FROSTINE_NTC_5K_TABLE.map((row) => (
                    <tr
                      key={row.tempC}
                      className={
                        row.tempC === 25
                          ? 'bg-blue-50/70 font-bold dark:bg-blue-950/30'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="code-ltr px-3 py-1.5 text-center text-slate-800 dark:text-slate-100">
                        {row.tempC}°C
                      </td>
                      <td className="code-ltr border-l border-slate-200 px-3 py-1.5 text-center text-slate-900 dark:border-slate-700/80 dark:text-slate-100">
                        {row.rKohm}
                      </td>
                      <td className="code-ltr border-l border-slate-200 px-3 py-1.5 text-center text-slate-600 dark:border-slate-700/80 dark:text-slate-300">
                        {row.voltageV} V
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-100">
              {t(
                'حساس طرد الضاغط (Exhaust / CN2) — R25°C = 20 kΩ | R85°C = 2.113 kΩ ±3% (B25/85 = 4000K)',
                'Sonde refoulement (CN2) — R25 °C = 20 kΩ | R85 °C = 2,113 kΩ ±3 % (B25/85 = 4000 K)',
                'Exhaust Sensor (CN2) — R25°C = 20 kΩ | R85°C = 2.113 kΩ ±3% (B25/85 = 4000K)'
              )}
            </div>
            <div className="overflow-x-auto" dir="ltr">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/70 font-bold text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-300">
                    <th className="px-3 py-2 text-center">TEMP (°C)</th>
                    <th className="border-l border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                      Rmin (kΩ)
                    </th>
                    <th className="border-l border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                      R(t) (kΩ)
                    </th>
                    <th className="border-l border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                      Rmax (kΩ)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {GEANT_FROSTINE_EXHAUST_NTC_TABLE.map((row) => (
                    <tr
                      key={row.tempC}
                      className={
                        row.tempC === 25 || row.tempC === 85
                          ? 'bg-blue-50/70 font-bold dark:bg-blue-950/30'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="code-ltr px-3 py-1.5 text-center text-slate-800 dark:text-slate-100">
                        {row.tempC}°C
                      </td>
                      <td className="code-ltr border-l border-slate-200 px-3 py-1.5 text-center text-slate-500 dark:border-slate-700/80 dark:text-slate-400">
                        {row.rMin}
                      </td>
                      <td className="code-ltr border-l border-slate-200 px-3 py-1.5 text-center text-slate-900 dark:border-slate-700/80 dark:text-slate-100">
                        {row.rNom}
                      </td>
                      <td className="code-ltr border-l border-slate-200 px-3 py-1.5 text-center text-slate-500 dark:border-slate-700/80 dark:text-slate-400">
                        {row.rMax}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'connectors' && (
        <div className="space-y-3">
          <div className="mx-3.5 mt-3.5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 sm:mx-4">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <strong>
                {t('احتياطات استبدال اللوحات:', 'Précautions remplacement PCB :', 'PCB replacement cautions:')}
              </strong>{' '}
              {t(
                'انتظر 30 ثانية لتفريغ المكثفات (DC+ / DC−). عند استبدال موديول IPM افرد معجون السيليكون الحراري بسمك 0.1–0.3 مم واربط البراغي بالتسلسل ① ثم ②. عزم شد براغي PFC: 7±0.5 kgf·cm.',
                'Attendez 30 s pour la décharge des condensateurs (DC+ / DC−). Pour l’IPM, appliquez une fine couche de graisse thermique (0,1–0,3 mm) et serrez ① puis ②. Couple PFC : 7 ± 0,5 kgf·cm.',
                'Wait 30 s for capacitor discharge (DC+ / DC−). For IPM, apply 0.1–0.3 mm thermal grease and tighten screws ① then ②. PFC torque: 7 ± 0.5 kgf·cm.'
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-xs">
              <thead>
                <tr className="border-y border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
                  <th className="w-28 px-3 py-2 text-center">
                    {t('الموصّل', 'Connecteur', 'Connector')}
                  </th>
                  <th className="w-28 border-s border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                    {t('الرمز', 'Repère', 'Label')}
                  </th>
                  <th className="w-28 border-s border-slate-200 px-3 py-2 text-center dark:border-slate-700/80">
                    {t('الإشارة', 'Signal', 'Signal')}
                  </th>
                  <th className="border-s border-slate-200 px-3 py-2 text-start dark:border-slate-700/80">
                    {t('الوظيفة', 'Fonction', 'Description')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GEANT_FROSTINE_CONNECTORS.map((row) => (
                  <tr
                    key={row.label}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="code-ltr px-3 py-2 text-center font-bold text-[#0b63ce] dark:text-blue-400">
                      {row.label}
                    </td>
                    <td className="code-ltr border-s border-slate-200 px-3 py-2 text-center font-semibold text-slate-800 dark:border-slate-700/80 dark:text-slate-200">
                      {row.desc}
                    </td>
                    <td className="code-ltr border-s border-slate-200 px-3 py-2 text-center text-slate-600 dark:border-slate-700/80 dark:text-slate-300">
                      {row.signal}
                    </td>
                    <td className="border-s border-slate-200 px-3 py-2 text-slate-800 dark:border-slate-700/80 dark:text-slate-100">
                      {t(row.noteAr, row.noteFr, row.noteEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
