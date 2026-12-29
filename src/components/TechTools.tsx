import { useEffect, useMemo, useState } from 'react';
import {
  REFRIGERANTS,
  NTC_PRESETS,
  calcNtcResistanceKOhm,
  calcNtcTempFromResistance,
  psiToBar,
} from '../data/technicianRef';
import { useLanguage } from '../contexts/LanguageContext';
import { NTC_PRESETS_EN, NTC_PRESETS_FR, REFRIGERANT_EN, REFRIGERANT_FR } from '../data/translations';
import { SafeImage } from './SafeImage';
import { formatTemp } from '../utils/branding';

const DEFAULT_TOOLS_IMAGE = '/src/assets/images/hvac_diagnostic_tools_1798479193258.jpg';

type ToolTab = 'ntc' | 'refrigerant' | 'btu';

interface TechToolsProps {
  defaultPressureUnit?: 'bar' | 'psi';
  defaultTempUnit?: 'C' | 'F';
  imageUrl?: string;
}

export function TechTools({
  defaultPressureUnit = 'bar',
  defaultTempUnit = 'C',
  imageUrl,
}: TechToolsProps) {
  const { lang, dir, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ToolTab>('refrigerant');

  // NTC State
  const [presetIdx, setPresetIdx] = useState(1);
  const [tempC, setTempC] = useState(25);
  const [measuredKOhm, setMeasuredKOhm] = useState('10');

  // Refrigerant State (defaults to bar or admin-configured default unit)
  const [refId, setRefId] = useState<'r410a' | 'r32' | 'r22' | 'r134a'>('r410a');
  const [unitPressure, setUnitPressure] = useState<'bar' | 'psi'>(defaultPressureUnit);
  const [unitTemp, setUnitTemp] = useState<'C' | 'F'>(defaultTempUnit);

  useEffect(() => {
    setUnitPressure(defaultPressureUnit);
  }, [defaultPressureUnit]);

  useEffect(() => {
    setUnitTemp(defaultTempUnit);
  }, [defaultTempUnit]);

  // BTU State
  const [areaM2, setAreaM2] = useState(20);
  const [ceilingM, setCeilingM] = useState(3);
  const [sunExposure, setSunExposure] = useState<'low' | 'medium' | 'high'>('medium');
  const [topFloor, setTopFloor] = useState(false);
  const [occupants, setOccupants] = useState(2);

  const ntcPreset = NTC_PRESETS[presetIdx];
  const expectedKOhm = useMemo(
    () => calcNtcResistanceKOhm(ntcPreset.r25, ntcPreset.beta, tempC),
    [ntcPreset, tempC]
  );

  const estimatedTempFromMeasured = useMemo(() => {
    const val = parseFloat(measuredKOhm);
    if (Number.isNaN(val) || val <= 0) return null;
    return calcNtcTempFromResistance(ntcPreset.r25, ntcPreset.beta, val);
  }, [ntcPreset, measuredKOhm]);

  const ntcDiffPct = useMemo(() => {
    const val = parseFloat(measuredKOhm);
    if (Number.isNaN(val) || val <= 0 || expectedKOhm <= 0) return null;
    return ((val - expectedKOhm) / expectedKOhm) * 100;
  }, [measuredKOhm, expectedKOhm]);

  const ntcTableTemps = [0, 5, 10, 15, 20, 25, 30, 35, 40, 50, 60];

  const activeRef = REFRIGERANTS.find((r) => r.id === refId)!;
  const activeRefLoc =
    lang === 'fr'
      ? REFRIGERANT_FR[activeRef.id]
      : lang === 'en'
      ? REFRIGERANT_EN[activeRef.id]
      : {
          safetyClass: activeRef.safetyClass,
          safetyNote: activeRef.safetyNote,
          glide: activeRef.glide,
          oilType: activeRef.oilType,
        };

  const btuResult = useMemo(() => {
    const safeArea = Math.max(4, Number(areaM2) || 4);
    const heightFactor = Math.max(0.85, (Number(ceilingM) || 3) / 3);
    const sunMultiplier = sunExposure === 'low' ? 600 : sunExposure === 'medium' ? 750 : 900;
    const floorBonus = topFloor ? 1.15 : 1.0;
    const peopleBtu = Math.max(0, (Number(occupants) || 1) - 2) * 600;
    const totalBtu = Math.round(safeArea * sunMultiplier * heightFactor * floorBonus + peopleBtu);
    const tons = totalBtu / 12000;

    let recommendedHp = t('1.5 حصان', '1,5 CV (12 000 BTU)', '12,000 BTU (1.0 Ton)');
    let standardBtu = 12000;
    if (totalBtu <= 12500) {
      recommendedHp = t('1.5 حصان', '1,5 CV (12 000 BTU)', '12,000 BTU (1.0 Ton)');
      standardBtu = 12000;
    } else if (totalBtu <= 18500) {
      recommendedHp = t('2.25 حصان', '2,25 CV (18 000 BTU)', '18,000 BTU (1.5 Ton)');
      standardBtu = 18000;
    } else if (totalBtu <= 25000) {
      recommendedHp = t('3 حصان', '3 CV (24 000 BTU)', '24,000 BTU (2.0 Ton)');
      standardBtu = 24000;
    } else if (totalBtu <= 31000) {
      recommendedHp = t('4 حصان', '4 CV (30 000 BTU)', '30,000 BTU (2.5 Ton)');
      standardBtu = 30000;
    } else {
      recommendedHp = t('5 حصان أو أكثر', '5 CV et plus', '36,000+ BTU (3+ Ton)');
      standardBtu = Math.ceil(totalBtu / 6000) * 6000;
    }

    return { totalBtu, tons, recommendedHp, standardBtu };
  }, [areaM2, ceilingM, sunExposure, topFloor, occupants, lang]);

  const toolsSrc = imageUrl || DEFAULT_TOOLS_IMAGE;

  return (
    <div className="space-y-6">
      <div className="grid items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724] md:grid-cols-12">
        <div className="flex flex-col justify-center p-4 sm:p-6 md:col-span-7">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {t('أدوات القياس والحسابات الميدانية', 'Outils de mesure et calculs terrain', 'Field Measurement & Calculators')}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t(
              'جداول وحاسبات سريعة لاختبار حساسات NTC ومقارنة ضغوط الفريون وحساب القدرة التبريدية.',
              'Calculateurs rapides pour contrôler les sondes NTC, comparer les pressions (P-T) et dimensionner une pièce.',
              'Quick calculators to verify NTC sensors, compare refrigerant P-T pressures and size room capacity.'
            )}
          </p>

          <div className="mt-4 grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 sm:mt-5 sm:inline-flex sm:w-auto sm:self-start sm:rounded-lg">
            {[
              { id: 'refrigerant' as ToolTab, label: t('الفريون', 'Fluides', 'Gas'), full: t('ضغوط الفريون', 'Pressions fluides', 'Refrigerant P-T') },
              { id: 'ntc' as ToolTab, label: t('حساس NTC', 'Sondes NTC', 'NTC'), full: t('حاسبة الحساسات NTC', 'Calculateur NTC', 'NTC Calculator') },
              { id: 'btu' as ToolTab, label: t('قدرة BTU', 'BTU', 'BTU'), full: t('حساب القدرة BTU', 'Calcul puissance BTU', 'BTU Sizing') },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-lg px-2 py-2.5 text-center text-xs font-semibold transition-colors sm:rounded-md sm:px-3.5 sm:py-2 ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">{tab.label}</span>
                <span className="hidden sm:inline">{tab.full}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hidden bg-slate-100 dark:bg-slate-900 md:col-span-5 md:block">
          <SafeImage
            src={toolsSrc}
            alt={t('أدوات فحص التكييف', 'Outils de diagnostic AC', 'AC diagnostic tools')}
            className="h-full w-full object-cover"
            fallbackTitle={t('أدوات القياس', 'Outils de mesure', 'Measurement tools')}
          />
        </div>
      </div>

      {/* TAB 1: NTC */}
      {activeTab === 'ntc' && (
        <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-12">
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724] sm:p-6 lg:col-span-7">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'فحص انحراف حساس الحرارة (NTC)',
                  'Vérification de dérive d’une sonde NTC',
                  'NTC Thermistor Drift Check'
                )}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t(
                  'حدد قيمة الحساس القياسية عند 25°م وأدخل درجة الحرارة أو قراءة الملتيميتر.',
                  'Sélectionnez la valeur nominale à 25 °C puis saisissez la température ou votre mesure au multimètre.',
                  'Select the nominal 25 °C rating and enter ambient temperature or your multimeter reading.'
                )}
              </p>
            </div>

            <div>
              <label
                htmlFor="ntc-preset"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {t('نوع الحساس القياسي', 'Type de sonde', 'Sensor rating')}
              </label>
              <select
                id="ntc-preset"
                value={presetIdx}
                onChange={(e) => setPresetIdx(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {NTC_PRESETS.map((p, idx) => (
                  <option key={p.r25} value={idx}>
                    {lang === 'fr'
                      ? NTC_PRESETS_FR[p.r25] ?? p.label
                      : lang === 'en'
                      ? NTC_PRESETS_EN[p.r25] ?? p.label
                      : p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ntc-temp"
                  className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <span>{t('درجة الحرارة الحالية', 'Température ambiante', 'Ambient temperature')}</span>
                  <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                    {formatTemp(tempC, unitTemp, 0)}
                  </span>
                </label>
                <input
                  id="ntc-temp"
                  type="range"
                  min={-5}
                  max={65}
                  step={1}
                  value={tempC}
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0b63ce]"
                />
                <div className="code-ltr mt-1 flex justify-between text-[11px] text-slate-400">
                  <span>{formatTemp(-5, unitTemp, 0)}</span>
                  <span>{formatTemp(25, unitTemp, 0)}</span>
                  <span>{formatTemp(65, unitTemp, 0)}</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ntc-measured"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('القراءة الفعلية بالملتيميتر (kΩ)', 'Mesure multimètre (kΩ)', 'Multimeter reading (kΩ)')}
                </label>
                <input
                  id="ntc-measured"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={measuredKOhm}
                  onChange={(e) => setMeasuredKOhm(e.target.value)}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    dir === 'ltr' ? 'text-left' : 'text-right'
                  }`}
                />
              </div>
            </div>

            <div className="grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('المقاومة المتوقعة', 'Résistance attendue', 'Expected resistance')}
                </div>
                <div className="code-ltr mt-1 text-2xl font-bold text-[#0b63ce] dark:text-blue-400">
                  {expectedKOhm.toFixed(2)} kΩ
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('الحرارة المكافئة', 'Température équivalente', 'Equivalent temp')}
                </div>
                <div className="code-ltr mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {estimatedTempFromMeasured !== null
                    ? formatTemp(estimatedTempFromMeasured, unitTemp, 1)
                    : '—'}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('تقييم الانحراف', 'Écart mesuré', 'Drift check')}
                </div>
                {ntcDiffPct !== null ? (
                  <div
                    className={`mt-1 text-sm font-bold ${
                      Math.abs(ntcDiffPct) <= 12
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {Math.abs(ntcDiffPct) <= 12
                      ? t('سليم ضمن المدى', 'OK — dans la tolérance', 'OK — within tolerance')
                      : t('منحرف — يُنصح بالاستبدال', 'Dérive — remplacer', 'Out of range — replace')}
                    <span className="code-ltr block text-xs font-medium opacity-80">
                      {ntcDiffPct >= 0 ? '+' : ''}
                      {ntcDiffPct.toFixed(1)}%
                    </span>
                  </div>
                ) : (
                  <div className="mt-1 text-sm text-slate-400">—</div>
                )}
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-5">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t(
                  `جدول المقاومة السريع (${ntcPreset.r25} kΩ · β=${ntcPreset.beta})`,
                  `Table rapide (${ntcPreset.r25} kΩ · β=${ntcPreset.beta})`,
                  `Quick chart (${ntcPreset.r25} kΩ · β=${ntcPreset.beta})`
                )}
              </h3>
            </div>
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">
                    {t('درجة الحرارة', 'Température', 'Temperature')}
                  </th>
                  <th className="px-5 py-2.5 font-semibold">
                    {t('المقاومة القياسية', 'Résistance', 'Resistance')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {ntcTableTemps.map((tempVal) => {
                  const r = calcNtcResistanceKOhm(ntcPreset.r25, ntcPreset.beta, tempVal);
                  const isCurrent = tempVal === tempC;
                  return (
                    <tr
                      key={tempVal}
                      onClick={() => setTempC(tempVal)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-[#eff6ff] font-semibold text-[#0b63ce] dark:bg-[#0b63ce]/15 dark:text-blue-400'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className={`code-ltr px-5 py-2 ${dir === 'ltr' ? 'text-left' : 'text-right'}`}>
                        {formatTemp(tempVal, unitTemp, 0)}
                      </td>
                      <td className={`code-ltr px-5 py-2 ${dir === 'ltr' ? 'text-left' : 'text-right'}`}>
                        {r.toFixed(2)} kΩ
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {/* TAB 2: Refrigerant P-T (bar default!) */}
      {activeTab === 'refrigerant' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
              {REFRIGERANTS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRefId(r.id)}
                  className={`code-ltr whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    refId === r.id
                      ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
                {(['bar', 'psi'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnitPressure(u)}
                    className={`code-ltr rounded-md px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
                      unitPressure === u
                        ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>

              <div className="inline-flex gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
                {(['C', 'F'] as const).map((tu) => (
                  <button
                    key={tu}
                    type="button"
                    onClick={() => setUnitTemp(tu)}
                    className={`code-ltr rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      unitTemp === tu
                        ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    °{tu}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-5">
              <div>
                <h2
                  className={`code-ltr text-2xl font-bold text-[#0b63ce] dark:text-blue-400 ${
                    dir === 'ltr' ? 'text-left' : 'text-right'
                  }`}
                >
                  {activeRef.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t(
                    `تصنيف السلامة: ${activeRefLoc.safetyClass}`,
                    `Classe de sécurité : ${activeRefLoc.safetyClass}`,
                    `Safety class: ${activeRefLoc.safetyClass}`
                  )}
                </p>
              </div>

              <dl className="divide-y divide-slate-200 border-t border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t('ضغط السحب الطبيعي (تبريد)', 'Pression d’aspiration (froid)', 'Typical suction (cooling)')}
                  </dt>
                  <dd className="code-ltr font-bold text-slate-900 dark:text-slate-100">
                    {unitPressure === 'bar'
                      ? `${psiToBar(activeRef.typicalCoolingSuctionPsi[0]).toFixed(1)}–${psiToBar(activeRef.typicalCoolingSuctionPsi[1]).toFixed(1)} bar`
                      : `${activeRef.typicalCoolingSuctionPsi[0]}–${activeRef.typicalCoolingSuctionPsi[1]} PSI`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t(
                      `الضغط الساكن عند ${formatTemp(30, unitTemp, 0)}`,
                      `Pression statique à ${formatTemp(30, unitTemp, 0)}`,
                      `Standing pressure at ${formatTemp(30, unitTemp, 0)}`
                    )}
                  </dt>
                  <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                    {unitPressure === 'bar'
                      ? `${psiToBar(activeRef.typicalStandingPsi30C).toFixed(1)} bar`
                      : `${activeRef.typicalStandingPsi30C} PSI`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t('ضغط اختبار النيتروجين', 'Test étanchéité azote', 'Nitrogen leak test')}
                  </dt>
                  <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                    {unitPressure === 'bar'
                      ? `${psiToBar(activeRef.nitrogenTestPsi).toFixed(1)} bar`
                      : `${activeRef.nitrogenTestPsi} PSI`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t('نوع الزيت المتوافق', 'Huile compatible', 'Compatible oil')}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {activeRefLoc.oilType}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t('الانزلاق الحراري (Glide)', 'Glissement (Glide)', 'Temperature glide')}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {activeRefLoc.glide}
                  </dd>
                </div>
              </dl>

              <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                {activeRefLoc.safetyNote}
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-7">
              <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t(
                    `جدول الضغط مقابل درجة التشبع (P-T) — ${activeRef.name}`,
                    `Tableau pression-température (P-T) — ${activeRef.name}`,
                    `Pressure-Temperature (P-T) Chart — ${activeRef.name}`
                  )}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-2.5 font-semibold">
                        {t(
                          `التشبع (°${unitTemp})`,
                          `Saturation (°${unitTemp})`,
                          `Saturation (°${unitTemp})`
                        )}
                      </th>
                      <th className="px-5 py-2.5 font-semibold">
                        {t(
                          `الضغط النسبي (${unitPressure === 'bar' ? 'bar' : 'PSI'})`,
                          `Pression relative (${unitPressure === 'bar' ? 'bar' : 'PSI'})`,
                          `Gauge pressure (${unitPressure === 'bar' ? 'bar' : 'PSI'})`
                        )}
                      </th>
                      <th className="px-5 py-2.5 font-semibold">
                        {t('ملاحظة', 'Remarque', 'Note')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {activeRef.ptTable.map((row) => {
                      const isEvap = row.tempC >= 2 && row.tempC <= 7;
                      const isCond = row.tempC >= 40 && row.tempC <= 45;
                      return (
                        <tr
                          key={row.tempC}
                          className={
                            isEvap
                              ? 'bg-[#eff6ff]/70 dark:bg-[#0b63ce]/10'
                              : isCond
                              ? 'bg-amber-50/50 dark:bg-amber-950/15'
                              : ''
                          }
                        >
                          <td
                            className={`code-ltr px-5 py-2 font-semibold text-slate-900 dark:text-slate-100 ${
                              dir === 'ltr' ? 'text-left' : 'text-right'
                            }`}
                          >
                            {formatTemp(row.tempC, unitTemp, 0)}
                          </td>
                          <td
                            className={`code-ltr px-5 py-2 font-bold text-[#0b63ce] dark:text-blue-400 ${
                              dir === 'ltr' ? 'text-left' : 'text-right'
                            }`}
                          >
                            {unitPressure === 'bar'
                              ? `${psiToBar(row.psi).toFixed(2)} bar`
                              : `${row.psi} PSI`}
                          </td>
                          <td className="px-5 py-2 text-slate-500 dark:text-slate-400">
                            {isEvap
                              ? t('نطاق التبخير المثالي', 'Plage idéale d’évaporation', 'Ideal evaporating range')
                              : isCond
                              ? t('نطاق التكثيف الصيفي', 'Plage de condensation estivale', 'Summer condensing range')
                              : row.tempC === 0
                              ? t('حد التجمد على المبخر', 'Seuil de givrage évaporateur', 'Coil freeze threshold')
                              : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BTU */}
      {activeTab === 'btu' && (
        <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-12">
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724] sm:p-6 lg:col-span-7">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t(
                  'تقدير السعة التبريدية المطلوبة للغرفة',
                  'Estimation de la puissance frigorifique',
                  'Cooling Capacity Estimator'
                )}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t(
                  'أدخل أبعاد الغرفة وظروفها الحرارية للحصول على السعة التقديرية.',
                  'Renseignez les dimensions et l’exposition pour obtenir la capacité recommandée.',
                  'Enter room dimensions and heat load factors for recommended capacity.'
                )}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="btu-area"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('مساحة الغرفة (م²)', 'Surface de la pièce (m²)', 'Room area (m²)')}
                </label>
                <input
                  id="btu-area"
                  type="number"
                  min={4}
                  max={200}
                  value={areaM2}
                  onChange={(e) => setAreaM2(Number(e.target.value))}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    dir === 'ltr' ? 'text-left' : 'text-right'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="btu-ceiling"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('ارتفاع السقف (متر)', 'Hauteur sous plafond (m)', 'Ceiling height (m)')}
                </label>
                <input
                  id="btu-ceiling"
                  type="number"
                  step="0.1"
                  min={2.2}
                  max={6}
                  value={ceilingM}
                  onChange={(e) => setCeilingM(Number(e.target.value))}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    dir === 'ltr' ? 'text-left' : 'text-right'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="btu-sun"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('التعرض لأشعة الشمس', 'Exposition solaire', 'Sun exposure')}
                </label>
                <select
                  id="btu-sun"
                  value={sunExposure}
                  onChange={(e) => setSunExposure(e.target.value as 'low' | 'medium' | 'high')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="low">{t('مظللة (منخفض)', 'Ombragée (faible)', 'Shaded (low)')}</option>
                  <option value="medium">{t('تعرض متوسط', 'Exposition moyenne', 'Moderate exposure')}</option>
                  <option value="high">{t('شمس مباشرة (مرتفع)', 'Ensoleillée (élevée)', 'Direct sun (high)')}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="btu-people"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('عدد الأشخاص', 'Nombre d’occupants', 'Occupants')}
                </label>
                <input
                  id="btu-people"
                  type="number"
                  min={1}
                  max={50}
                  value={occupants}
                  onChange={(e) => setOccupants(Number(e.target.value))}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    dir === 'ltr' ? 'text-left' : 'text-right'
                  }`}
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={topFloor}
                onChange={(e) => setTopFloor(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-[#0b63ce]"
              />
              <span>
                {t(
                  'الغرفة في الدور الأخير (سطح معرض للشمس)',
                  'Dernier étage (toiture exposée au soleil)',
                  'Top floor (sun-exposed roof)'
                )}
              </span>
            </label>
          </section>

          <aside className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('القدرة التجارية الموصى بها', 'Puissance commerciale recommandée', 'Recommended size')}
            </div>
            <div className="mt-2 text-3xl font-bold text-[#0b63ce] dark:text-blue-400 sm:text-4xl">
              {btuResult.recommendedHp}
            </div>

            <dl className="mt-5 divide-y divide-slate-200 border-t border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2 py-3">
                <dt className="text-slate-500 dark:text-slate-400">
                  {t('الحمل الحراري المحسوب', 'Charge thermique estimée', 'Estimated load')}
                </dt>
                <dd className="code-ltr font-bold text-slate-900 dark:text-slate-100">
                  {btuResult.totalBtu.toLocaleString('en-US')} BTU/h
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <dt className="text-slate-500 dark:text-slate-400">
                  {t('أقرب سعة قياسية', 'Palier standard le plus proche', 'Nearest standard size')}
                </dt>
                <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                  {btuResult.standardBtu.toLocaleString('en-US')} BTU/h
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <dt className="text-slate-500 dark:text-slate-400">
                  {t('المكافئ بالطن تبريد', 'Équivalent en tonnes froid', 'Cooling tons')}
                </dt>
                <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                  {btuResult.tons.toFixed(2)} Ton
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
}
