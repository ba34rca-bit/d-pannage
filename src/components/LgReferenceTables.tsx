import { useState } from 'react';
import { Layers, Lightbulb, Thermometer } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  LG_LED_TABLE,
  LG_MAX_CAPACITY_TABLE,
  LG_SENSOR_AIR_TABLE,
  LG_SENSOR_DISCHARGE_TABLE,
  LG_SENSOR_HEATSINK_TABLE,
  LG_SENSOR_PIPE_TABLE,
} from '../data/lgMultiInverterCodes';

interface LgReferenceTablesProps {
  lang: AppLanguage;
}

type LgTab = 'led' | 'sensors' | 'capacity';
type LgSensorKind = 'pipe' | 'air' | 'heatsink' | 'discharge';

export function LgReferenceTables({ lang }: LgReferenceTablesProps) {
  const [tab, setTab] = useState<LgTab>('led');
  const [sensorKind, setSensorKind] = useState<LgSensorKind>('pipe');

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const sensorRows =
    sensorKind === 'pipe'
      ? LG_SENSOR_PIPE_TABLE
      : sensorKind === 'air'
        ? LG_SENSOR_AIR_TABLE
        : sensorKind === 'heatsink'
          ? LG_SENSOR_HEATSINK_TABLE
          : LG_SENSOR_DISCHARGE_TABLE;

  return (
    <section
      aria-label={t(
        'جداول LG Multi Inverter المرجعية',
        'Tableaux de référence LG Multi Inverter',
        'LG Multi Inverter reference tables'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t(
              'جداول مرجعية — LG FT02 Multi Inverter',
              'Tableaux de référence — LG FT02 Multi Inverter',
              'Reference Tables — LG FT02 Multi Inverter'
            )}
          </h3>
          {tab === 'led' && (
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                {t('LED01G أحمر = العشرات', 'LED01G Rouge = Dizaine', 'LED01G Red = Tens')}
              </span>
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
                {t('LED02G أخضر = الآحاد', 'LED02G Verte = Unité', 'LED02G Green = Units')}
              </span>
            </div>
          )}
        </div>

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
            <span>{t('ومضات LED (36)', 'LED Dizaine / Unité (36)', 'LED Blinks (36)')}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('sensors')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              tab === 'sensors'
                ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0b63ce]/40 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-300'
            }`}
          >
            <Thermometer className="h-3.5 w-3.5 shrink-0" />
            <span>{t('قيم الحساسات (°C / kΩ / V)', 'Valeurs des Sondes', 'Sensor Values')}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('capacity')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              tab === 'capacity'
                ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0b63ce]/40 hover:text-[#0b63ce] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>{t('السعة القصوى (CH51)', 'Capacité max. (CH51)', 'Max Capacity (CH51)')}</span>
          </button>
        </div>

        {tab === 'sensors' && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(
              [
                ['pipe', t('حساس المواسير (5 kΩ)', 'Tuyauterie (5 kΩ)', 'Pipe (5 kΩ)')],
                ['air', t('حساس الهواء (10 kΩ)', 'Air (10 kΩ)', 'Air (10 kΩ)')],
                ['heatsink', t('حساس المبرد (10 kΩ)', 'Radiateur PCB', 'Heatsink PCB')],
                ['discharge', t('حساس الطرد (200 kΩ)', 'Refoulement (200 kΩ)', 'Discharge (200 kΩ)')],
              ] as [LgSensorKind, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSensorKind(id)}
                className={`h-7 rounded-md border px-2.5 text-[11px] font-semibold transition-colors ${
                  sensorKind === id
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'led' && (
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-xs">
                <th className="w-20 px-3 py-2.5 text-center">{t('الكود', 'Code', 'Code')}</th>
                <th className="w-24 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('الوحدة', 'Unité', 'Zone')}
                </th>
                <th className="w-24 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('العشرات (أحمر)', 'Dizaine (R)', 'Tens (R)')}
                </th>
                <th className="w-24 border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('الآحاد (أخضر)', 'Unité (V)', 'Units (G)')}
                </th>
                <th className="border-s border-slate-200 px-3.5 py-2.5 text-start dark:border-slate-700/80">
                  {t('الوصف', 'Description', 'Description')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {LG_LED_TABLE.map((row) => (
                <tr key={row.code} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 text-center">
                    <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                      {row.code}
                    </span>
                  </td>
                  <td className="border-s border-slate-200 px-2 py-2 text-center text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    {row.zone === 'indoor'
                      ? t('داخلية', 'Int.', 'IDU')
                      : t('خارجية', 'Ext.', 'ODU')}
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono text-xs font-bold text-red-700 dark:border-slate-800 dark:text-red-400">
                    {row.dizaine > 0 ? `${row.dizaine}×` : '—'}
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono text-xs font-bold text-emerald-700 dark:border-slate-800 dark:text-emerald-400">
                    {row.unite > 0 ? `${row.unite}×` : '—'}
                  </td>
                  <td className="border-s border-slate-200 px-3.5 py-2 text-slate-800 dark:border-slate-800 dark:text-slate-200">
                    {lang === 'ar' ? row.ar : lang === 'en' ? row.en : row.fr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sensors' && (
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-xs">
                <th className="px-3 py-2.5 text-center">{t('الحرارة (°C)', 'Temp (°C)', 'Temp (°C)')}</th>
                <th className="border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('المقاومة (kΩ)', 'Résistance (kΩ)', 'Resistance (kΩ)')}
                </th>
                <th className="border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('الجهد (V DC)', 'Tension (V DC)', 'Voltage (V DC)')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sensorRows.map((row) => (
                <tr
                  key={row.tempC}
                  className={
                    row.tempC === 25
                      ? 'bg-blue-50/70 font-bold dark:bg-blue-950/30'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  }
                >
                  <td className="px-3 py-2 text-center font-mono text-slate-800 dark:text-slate-200">
                    {row.tempC}°C
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono text-[#0b63ce] dark:border-slate-800 dark:text-blue-400">
                    {row.resKohm} kΩ
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {row.voltDc} V
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'capacity' && (
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-xs">
                <th className="px-3.5 py-2.5 text-start">
                  {t('الوحدة الخارجية', 'Unité extérieure', 'Outdoor Unit')}
                </th>
                <th className="border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('أقصى سعة قابلة للربط', 'Capacité max. raccordable', 'Max Connectable')}
                </th>
                <th className="border-s border-slate-200 px-3 py-2.5 text-center dark:border-slate-700/80">
                  {t('أقصى سعة للوحدة الداخلية', 'Capacité max. unité int.', 'Max Indoor Unit')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {LG_MAX_CAPACITY_TABLE.map((row) => (
                <tr
                  key={row.outdoorModel}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="code-ltr px-3.5 py-2 font-bold text-[#0b63ce] dark:text-blue-400">
                    {row.outdoorModel}
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
                    {row.maxConnectable}
                  </td>
                  <td className="border-s border-slate-200 px-3 py-2 text-center font-mono text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {row.maxIndoorUnit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
