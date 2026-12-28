import { useMemo, useState } from 'react';
import {
  REFRIGERANTS,
  NTC_PRESETS,
  calcNtcResistanceKOhm,
  calcNtcTempFromResistance,
  psiToBar,
} from '../data/technicianRef';
import { useLanguage } from '../contexts/LanguageContext';
import { NTC_PRESETS_FR, REFRIGERANT_FR } from '../data/translations';
import { SafeImage } from './SafeImage';

const TOOLS_IMAGE = '/src/assets/images/hvac_diagnostic_tools_1798479193258.jpg';

type ToolTab = 'ntc' | 'refrigerant' | 'btu';

export function TechTools() {
  const { isFr } = useLanguage();
  const [activeTab, setActiveTab] = useState<ToolTab>('ntc');

  // NTC State
  const [presetIdx, setPresetIdx] = useState(1);
  const [tempC, setTempC] = useState(25);
  const [measuredKOhm, setMeasuredKOhm] = useState('10');

  // Refrigerant State
  const [refId, setRefId] = useState<'r410a' | 'r32' | 'r22' | 'r134a'>('r410a');
  const [unitPressure, setUnitPressure] = useState<'psi' | 'bar'>('psi');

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
  const activeRefFr = REFRIGERANT_FR[activeRef.id];

  const btuResult = useMemo(() => {
    const safeArea = Math.max(4, Number(areaM2) || 4);
    const heightFactor = Math.max(0.85, (Number(ceilingM) || 3) / 3);
    const sunMultiplier = sunExposure === 'low' ? 600 : sunExposure === 'medium' ? 750 : 900;
    const floorBonus = topFloor ? 1.15 : 1.0;
    const peopleBtu = Math.max(0, (Number(occupants) || 1) - 2) * 600;
    const totalBtu = Math.round(safeArea * sunMultiplier * heightFactor * floorBonus + peopleBtu);
    const tons = totalBtu / 12000;

    let recommendedHp = isFr ? '1,5 CV (12 000 BTU)' : '1.5 حصان';
    let standardBtu = 12000;
    if (totalBtu <= 12500) {
      recommendedHp = isFr ? '1,5 CV (12 000 BTU)' : '1.5 حصان';
      standardBtu = 12000;
    } else if (totalBtu <= 18500) {
      recommendedHp = isFr ? '2,25 CV (18 000 BTU)' : '2.25 حصان';
      standardBtu = 18000;
    } else if (totalBtu <= 25000) {
      recommendedHp = isFr ? '3 CV (24 000 BTU)' : '3 حصان';
      standardBtu = 24000;
    } else if (totalBtu <= 31000) {
      recommendedHp = isFr ? '4 CV (30 000 BTU)' : '4 حصان';
      standardBtu = 30000;
    } else {
      recommendedHp = isFr ? '5 CV et plus' : '5 حصان أو أكثر';
      standardBtu = Math.ceil(totalBtu / 6000) * 6000;
    }

    return { totalBtu, tons, recommendedHp, standardBtu };
  }, [areaM2, ceilingM, sunExposure, topFloor, occupants, isFr]);

  return (
    <div className="space-y-6">
      <div className="grid items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724] md:grid-cols-12">
        <div className="flex flex-col justify-center p-4 sm:p-6 md:col-span-7">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {isFr ? 'Outils de mesure et calculs terrain' : 'أدوات القياس والحسابات الميدانية'}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isFr
              ? 'Calculateurs rapides pour contrôler les sondes NTC, comparer les pressions de réfrigérant (P-T) et dimensionner une pièce.'
              : 'جداول وحاسبات هندسية سريعة لاختبار مقاومة حساسات NTC ومقارنة ضغوط الفريون وحساب القدرة التبريدية المطلوبة للغرفة.'}
          </p>

          <div className="mt-4 grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 sm:mt-5 sm:inline-flex sm:w-auto sm:self-start sm:rounded-lg">
            {[
              { id: 'ntc' as ToolTab, label: isFr ? 'Sondes NTC' : 'حساس NTC', full: isFr ? 'Calculateur NTC' : 'حاسبة الحساسات NTC' },
              { id: 'refrigerant' as ToolTab, label: isFr ? 'Fluides' : 'الفريون', full: isFr ? 'Pressions fluides' : 'ضغوط الفريون' },
              { id: 'btu' as ToolTab, label: isFr ? 'BTU' : 'قدرة BTU', full: isFr ? 'Calcul puissance BTU' : 'حساب القدرة BTU' },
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
            src={TOOLS_IMAGE}
            alt={isFr ? 'Outils de diagnostic CVC' : 'أدوات فحص التكييف: مانيفولد رقمي وملتيميتر وقاطعة نحاس'}
            className="h-full w-full object-cover"
            fallbackTitle={isFr ? 'Outils de mesure' : 'أدوات القياس'}
          />
        </div>
      </div>

      {/* TAB 1: NTC */}
      {activeTab === 'ntc' && (
        <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-12">
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724] sm:p-6 lg:col-span-7">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {isFr
                  ? 'Vérification de dérive d’une sonde NTC'
                  : 'فحص انحراف حساس الحرارة (NTC Thermistor)'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Sélectionnez la valeur nominale à 25 °C puis saisissez la température ou votre mesure au multimètre.'
                  : 'حدد قيمة الحساس القياسية عند 25°م وأدخل درجة الحرارة الحالية أو قراءة الملتيميتر للتحقق من صلاحيته.'}
              </p>
            </div>

            <div>
              <label
                htmlFor="ntc-preset"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isFr ? 'Type de sonde' : 'نوع الحساس القياسي'}
              </label>
              <select
                id="ntc-preset"
                value={presetIdx}
                onChange={(e) => setPresetIdx(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {NTC_PRESETS.map((p, idx) => (
                  <option key={p.r25} value={idx}>
                    {isFr ? NTC_PRESETS_FR[p.r25] ?? p.label : p.label}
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
                  <span>{isFr ? 'Température ambiante' : 'درجة الحرارة الحالية'}</span>
                  <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                    {tempC} °C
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
                  <span>-5°C</span>
                  <span>25°C</span>
                  <span>65°C</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ntc-measured"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isFr ? 'Mesure multimètre (kΩ)' : 'القراءة الفعلية بالملتيميتر (kΩ)'}
                </label>
                <input
                  id="ntc-measured"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={measuredKOhm}
                  onChange={(e) => setMeasuredKOhm(e.target.value)}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    isFr ? 'text-left' : 'text-right'
                  }`}
                />
              </div>
            </div>

            <div className="grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr ? 'Résistance attendue' : 'المقاومة المتوقعة'}
                </div>
                <div className="code-ltr mt-1 text-2xl font-bold text-[#0b63ce] dark:text-blue-400">
                  {expectedKOhm.toFixed(2)} kΩ
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr ? 'Température équivalente' : 'الحرارة المكافئة لقراءتك'}
                </div>
                <div className="code-ltr mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {estimatedTempFromMeasured !== null
                    ? `${estimatedTempFromMeasured.toFixed(1)} °C`
                    : '—'}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr ? 'Écart mesuré' : 'تقييم الانحراف'}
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
                      ? isFr
                        ? 'OK — dans la tolérance'
                        : 'سليم ضمن المدى'
                      : isFr
                      ? 'Dérive — remplacer'
                      : 'منحرف — يُنصح بالاستبدال'}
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
                {isFr
                  ? `Table rapide (${ntcPreset.r25} kΩ · β=${ntcPreset.beta})`
                  : `جدول المقاومة السريع (${ntcPreset.r25} kΩ · β=${ntcPreset.beta})`}
              </h3>
            </div>
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">
                    {isFr ? 'Température' : 'درجة الحرارة'}
                  </th>
                  <th className="px-5 py-2.5 font-semibold">
                    {isFr ? 'Résistance' : 'المقاومة القياسية'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {ntcTableTemps.map((t) => {
                  const r = calcNtcResistanceKOhm(ntcPreset.r25, ntcPreset.beta, t);
                  const isCurrent = t === tempC;
                  return (
                    <tr
                      key={t}
                      onClick={() => setTempC(t)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-[#eff6ff] font-semibold text-[#0b63ce] dark:bg-[#0b63ce]/15 dark:text-blue-400'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className={`code-ltr px-5 py-2 ${isFr ? 'text-left' : 'text-right'}`}>
                        {t} °C
                      </td>
                      <td className={`code-ltr px-5 py-2 ${isFr ? 'text-left' : 'text-right'}`}>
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

      {/* TAB 2: Refrigerant P-T */}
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

            <div className="inline-flex gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
              {(['psi', 'bar'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnitPressure(u)}
                  className={`code-ltr rounded-md px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
                    unitPressure === u
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#0f1724] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-5">
              <div>
                <h2
                  className={`code-ltr text-2xl font-bold text-[#0b63ce] dark:text-blue-400 ${
                    isFr ? 'text-left' : 'text-right'
                  }`}
                >
                  {activeRef.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {isFr
                    ? `Classe de sécurité : ${activeRefFr.safetyClass}`
                    : `تصنيف السلامة: ${activeRef.safetyClass}`}
                </p>
              </div>

              <dl className="divide-y divide-slate-200 border-t border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isFr ? 'Pression d’aspiration (froid)' : 'ضغط السحب الطبيعي (تبريد)'}
                  </dt>
                  <dd className="code-ltr font-bold text-slate-900 dark:text-slate-100">
                    {unitPressure === 'psi'
                      ? `${activeRef.typicalCoolingSuctionPsi[0]}–${activeRef.typicalCoolingSuctionPsi[1]} PSI`
                      : `${psiToBar(activeRef.typicalCoolingSuctionPsi[0]).toFixed(1)}–${psiToBar(activeRef.typicalCoolingSuctionPsi[1]).toFixed(1)} bar`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isFr ? 'Pression statique à 30 °C' : 'الضغط الساكن عند 30°م'}
                  </dt>
                  <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                    {unitPressure === 'psi'
                      ? `${activeRef.typicalStandingPsi30C} PSI`
                      : `${psiToBar(activeRef.typicalStandingPsi30C).toFixed(1)} bar`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isFr ? 'Test étanchéité azote' : 'ضغط اختبار النيتروجين'}
                  </dt>
                  <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                    {unitPressure === 'psi'
                      ? `${activeRef.nitrogenTestPsi} PSI`
                      : `${psiToBar(activeRef.nitrogenTestPsi).toFixed(1)} bar`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isFr ? 'Huile compatible' : 'نوع الزيت المتوافق'}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {isFr ? activeRefFr.oilType : activeRef.oilType}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isFr ? 'Glissement (Glide)' : 'الانزلاق الحراري (Glide)'}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {isFr ? activeRefFr.glide : activeRef.glide}
                  </dd>
                </div>
              </dl>

              <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                {isFr ? activeRefFr.safetyNote : activeRef.safetyNote}
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-7">
              <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {isFr
                    ? `Tableau pression-température (P-T) — ${activeRef.name}`
                    : `جدول الضغط مقابل درجة التشبع (P-T Chart) — ${activeRef.name}`}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-2.5 font-semibold">
                        {isFr ? 'Saturation (°C)' : 'درجة التشبع (°C)'}
                      </th>
                      <th className="px-5 py-2.5 font-semibold">
                        {isFr
                          ? `Pression relative (${unitPressure.toUpperCase()})`
                          : `الضغط النسبي (${unitPressure.toUpperCase()})`}
                      </th>
                      <th className="px-5 py-2.5 font-semibold">
                        {isFr ? 'Remarque' : 'ملاحظة تشغيلية'}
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
                              isFr ? 'text-left' : 'text-right'
                            }`}
                          >
                            {row.tempC} °C
                          </td>
                          <td
                            className={`code-ltr px-5 py-2 font-bold text-[#0b63ce] dark:text-blue-400 ${
                              isFr ? 'text-left' : 'text-right'
                            }`}
                          >
                            {unitPressure === 'psi'
                              ? `${row.psi} PSI`
                              : `${psiToBar(row.psi).toFixed(2)} bar`}
                          </td>
                          <td className="px-5 py-2 text-slate-500 dark:text-slate-400">
                            {isEvap
                              ? isFr
                                ? 'Plage idéale d’évaporation (froid)'
                                : 'نطاق التبخير المثالي (التبريد)'
                              : isCond
                              ? isFr
                                ? 'Plage de condensation estivale'
                                : 'نطاق التكثيف الصيفي المعتاد'
                              : row.tempC === 0
                              ? isFr
                                ? 'Seuil de givrage évaporateur'
                                : 'حد التجمد على المبخر'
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
                {isFr
                  ? 'Estimation de la puissance frigorifique'
                  : 'تقدير السعة التبريدية المطلوبة للغرفة'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Renseignez les dimensions et l’exposition pour obtenir la capacité recommandée.'
                  : 'أدخل أبعاد الغرفة وظروفها الحرارية للحصول على السعة التقديرية بالـ BTU والحصان والطن تبريد.'}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="btu-area"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isFr ? 'Surface de la pièce (m²)' : 'مساحة الغرفة (م²)'}
                </label>
                <input
                  id="btu-area"
                  type="number"
                  min={4}
                  max={200}
                  value={areaM2}
                  onChange={(e) => setAreaM2(Number(e.target.value))}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    isFr ? 'text-left' : 'text-right'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="btu-ceiling"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isFr ? 'Hauteur sous plafond (m)' : 'ارتفاع السقف (متر)'}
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
                    isFr ? 'text-left' : 'text-right'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="btu-sun"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isFr ? 'Exposition solaire' : 'التعرض لأشعة الشمس'}
                </label>
                <select
                  id="btu-sun"
                  value={sunExposure}
                  onChange={(e) => setSunExposure(e.target.value as 'low' | 'medium' | 'high')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="low">{isFr ? 'Ombragée / Nord (faible)' : 'مظللة / بحري (منخفض)'}</option>
                  <option value="medium">{isFr ? 'Exposition moyenne' : 'تعرض متوسط للشمس'}</option>
                  <option value="high">{isFr ? 'Ensoleillée / Sud (élevée)' : 'واجهة شمس مباشرة / قبلي (مرتفع)'}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="btu-people"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isFr ? 'Nombre moyen d’occupants' : 'متوسط عدد الأشخاص'}
                </label>
                <input
                  id="btu-people"
                  type="number"
                  min={1}
                  max={50}
                  value={occupants}
                  onChange={(e) => setOccupants(Number(e.target.value))}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                    isFr ? 'text-left' : 'text-right'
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
                {isFr
                  ? 'Dernier étage (toiture directement exposée au soleil)'
                  : 'الغرفة في الدور الأخير (سطح معرض للشمس مباشرة)'}
              </span>
            </label>
          </section>

          <aside className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isFr ? 'Puissance commerciale recommandée' : 'القدرة التجارية الموصى بها'}
            </div>
            <div className="mt-2 text-3xl font-bold text-[#0b63ce] dark:text-blue-400 sm:text-4xl">
              {btuResult.recommendedHp}
            </div>

            <dl className="mt-5 divide-y divide-slate-200 border-t border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2 py-3">
                <dt className="text-slate-500 dark:text-slate-400">
                  {isFr ? 'Charge thermique estimée' : 'الحمل الحراري المحسوب'}
                </dt>
                <dd className="code-ltr font-bold text-slate-900 dark:text-slate-100">
                  {btuResult.totalBtu.toLocaleString('en-US')} BTU/h
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <dt className="text-slate-500 dark:text-slate-400">
                  {isFr ? 'Palier standard le plus proche' : 'أقرب سعة قياسية'}
                </dt>
                <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                  {btuResult.standardBtu.toLocaleString('en-US')} BTU/h
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <dt className="text-slate-500 dark:text-slate-400">
                  {isFr ? 'Équivalent en tonnes froid' : 'المكافئ بالطن تبريد'}
                </dt>
                <dd className="code-ltr font-semibold text-slate-900 dark:text-slate-100">
                  {btuResult.tons.toFixed(2)} Ton
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {isFr
                ? 'Estimation rapide pour locaux résidentiels et bureaux. Ajouter une marge en cas de grandes baies vitrées ou d’appareils dégageant de la chaleur.'
                : 'ملاحظة: هذا حساب تقديري سريع للأعمال المنزلية والمكتبية. للغرف ذات الأجهزة الحرارية الكثيرة أو الواجهات الزجاجية الكبيرة يُضاف هامش حمل إضافي.'}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
