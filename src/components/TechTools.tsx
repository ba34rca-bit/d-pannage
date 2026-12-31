import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  REFRIGERANTS,
  NTC_PRESETS,
  calcNtcResistanceKOhm,
  calcNtcTempFromResistance,
  psiToBar,
} from '../data/technicianRef';
import type { Brand, NtcSensorType, NtcSpec } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import {
  REFRIGERANT_EN,
  REFRIGERANT_FR,
  getBrandDisplayName,
} from '../data/translations';
import { SafeImage } from './SafeImage';
import { formatTemp } from '../utils/branding';

const DEFAULT_TOOLS_IMAGE = '/src/assets/images/hvac_diagnostic_tools_1798479193258.jpg';

type ToolTab = 'ntc' | 'refrigerant' | 'btu';
type NtcMode = 'brand' | 'manual';

export type NtcSpecInput = Omit<NtcSpec, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>;

const SENSOR_TYPE_OPTIONS: Array<{
  id: NtcSensorType;
  ar: string;
  fr: string;
  en: string;
}> = [
  { id: 'room', ar: 'هواء الغرفة (Ambiance)', fr: 'Ambiance', en: 'Room air' },
  { id: 'evap', ar: 'ملف المبخر (Évap.)', fr: 'Évaporateur', en: 'Evap coil' },
  { id: 'cond', ar: 'المكثف (Cond.)', fr: 'Condenseur', en: 'Condenser' },
  { id: 'discharge', ar: 'الطرد (Refoulement)', fr: 'Refoulement', en: 'Discharge' },
  { id: 'other', ar: 'أخرى', fr: 'Autre', en: 'Other' },
];

const BETA_QUICK_VALUES = [3435, 3470, 3950, 4100];

interface TechToolsProps {
  defaultPressureUnit?: 'bar' | 'psi';
  defaultTempUnit?: 'C' | 'F';
  imageUrl?: string;
  brands?: Brand[];
  ntcSpecs?: NtcSpec[];
  isAdmin?: boolean;
  onAddNtcSpec?: (payload: NtcSpecInput) => Promise<void>;
  onUpdateNtcSpec?: (id: string, payload: NtcSpecInput) => Promise<void>;
  onDeleteNtcSpec?: (id: string) => Promise<void>;
}

export function TechTools({
  defaultPressureUnit = 'bar',
  defaultTempUnit = 'C',
  imageUrl,
  brands = [],
  ntcSpecs = [],
  isAdmin = false,
  onAddNtcSpec,
  onUpdateNtcSpec,
  onDeleteNtcSpec,
}: TechToolsProps) {
  const { lang, dir, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ToolTab>('refrigerant');

  // NTC State: brand/model saved specs vs neutral manual R25/Beta
  const [ntcMode, setNtcMode] = useState<NtcMode>('brand');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');
  const [selectedSpecId, setSelectedSpecId] = useState<string>('');
  const [manualR25, setManualR25] = useState<string>('10');
  const [manualBeta, setManualBeta] = useState<string>('3435');
  const [tempC, setTempC] = useState(25);
  const [measuredKOhm, setMeasuredKOhm] = useState('10');

  // Admin inline NTC spec editor
  const [showNtcForm, setShowNtcForm] = useState(false);
  const [editingSpecId, setEditingSpecId] = useState<string | null>(null);
  const [formBrandId, setFormBrandId] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formSensorType, setFormSensorType] = useState<NtcSensorType>('room');
  const [formR25, setFormR25] = useState('10');
  const [formBeta, setFormBeta] = useState('3435');
  const [formNote, setFormNote] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteSpecId, setConfirmDeleteSpecId] = useState<string | null>(null);
  const [deletingSpecId, setDeletingSpecId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedBrandId && brands.length > 0) {
      setSelectedBrandId(brands[0].id);
    }
  }, [brands, selectedBrandId]);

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

  const brandNtcSpecs = useMemo(
    () =>
      ntcSpecs
        .filter((s) => !selectedBrandId || s.brandId === selectedBrandId)
        .sort((a, b) => a.model.localeCompare(b.model)),
    [ntcSpecs, selectedBrandId]
  );

  useEffect(() => {
    if (brandNtcSpecs.length > 0 && !brandNtcSpecs.some((s) => s.id === selectedSpecId)) {
      setSelectedSpecId(brandNtcSpecs[0].id);
    } else if (brandNtcSpecs.length === 0 && selectedSpecId) {
      setSelectedSpecId('');
    }
  }, [brandNtcSpecs, selectedSpecId]);

  const activeSavedSpec = useMemo(
    () => brandNtcSpecs.find((s) => s.id === selectedSpecId) ?? null,
    [brandNtcSpecs, selectedSpecId]
  );

  const activeR25 = useMemo(() => {
    if (ntcMode === 'brand' && activeSavedSpec) return activeSavedSpec.r25;
    const parsed = parseFloat(manualR25);
    return Number.isFinite(parsed) && parsed > 0 ? Math.min(1000, Math.max(0.1, parsed)) : 10;
  }, [ntcMode, activeSavedSpec, manualR25]);

  const activeBeta = useMemo(() => {
    if (ntcMode === 'brand' && activeSavedSpec) return activeSavedSpec.beta;
    const parsed = parseFloat(manualBeta);
    return Number.isFinite(parsed) && parsed >= 1000 ? Math.min(6000, parsed) : 3435;
  }, [ntcMode, activeSavedSpec, manualBeta]);

  const getSensorTypeLabel = (sensorType: NtcSensorType) => {
    const meta = SENSOR_TYPE_OPTIONS.find((o) => o.id === sensorType) ?? SENSOR_TYPE_OPTIONS[4];
    return lang === 'ar' ? meta.ar : lang === 'fr' ? meta.fr : meta.en;
  };

  const openAddNtcForm = () => {
    setEditingSpecId(null);
    setFormBrandId(selectedBrandId || brands[0]?.id || '');
    setFormModel('');
    setFormSensorType('room');
    setFormR25(manualR25 || '10');
    setFormBeta(manualBeta || '3435');
    setFormNote('');
    setFormError(null);
    setShowNtcForm(true);
  };

  const openEditNtcForm = (spec: NtcSpec) => {
    setEditingSpecId(spec.id);
    setFormBrandId(spec.brandId);
    setFormModel(spec.model);
    setFormSensorType(spec.sensorType);
    setFormR25(String(spec.r25));
    setFormBeta(String(spec.beta));
    setFormNote(spec.note ?? '');
    setFormError(null);
    setShowNtcForm(true);
  };

  const handleSaveNtcSpec = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const modelClean = formModel.trim().slice(0, 80);
    const r25Num = parseFloat(formR25);
    const betaNum = parseFloat(formBeta);

    if (!formBrandId) {
      setFormError(t('اختر الماركة أولاً.', 'Choisissez une marque.', 'Select a brand first.'));
      return;
    }
    if (!modelClean) {
      setFormError(
        t('أدخل اسم الطراز / الموديل.', 'Saisissez le modèle.', 'Enter the model name.')
      );
      return;
    }
    if (!Number.isFinite(r25Num) || r25Num < 0.1 || r25Num > 1000) {
      setFormError(
        t('قيمة R25 يجب أن تكون بين 0.1 و 1000 kΩ.', 'R25 doit être entre 0,1 et 1000 kΩ.', 'R25 must be between 0.1 and 1000 kΩ.')
      );
      return;
    }
    if (!Number.isFinite(betaNum) || betaNum < 1000 || betaNum > 6000) {
      setFormError(
        t('قيمة β يجب أن تكون بين 1000 و 6000.', 'β doit être entre 1000 et 6000.', 'β must be between 1000 and 6000.')
      );
      return;
    }

    const payload: NtcSpecInput = {
      brandId: formBrandId,
      model: modelClean,
      sensorType: formSensorType,
      r25: Number(r25Num.toFixed(2)),
      beta: Math.round(betaNum),
      note: formNote.trim().slice(0, 200) || undefined,
    };

    setFormSaving(true);
    try {
      if (editingSpecId && onUpdateNtcSpec) {
        await onUpdateNtcSpec(editingSpecId, payload);
      } else if (onAddNtcSpec) {
        await onAddNtcSpec(payload);
      }
      setSelectedBrandId(formBrandId);
      setNtcMode('brand');
      setShowNtcForm(false);
      setEditingSpecId(null);
    } catch {
      setFormError(
        t(
          'تعذر حفظ مواصفات الحساس. تحقق من الصلاحيات وحاول مجدداً.',
          'Impossible d’enregistrer la sonde. Réessayez.',
          'Failed to save sensor spec. Please try again.'
        )
      );
    } finally {
      setFormSaving(false);
    }
  };

  const handleDeleteNtcSpec = async (specId: string) => {
    if (!onDeleteNtcSpec) return;
    if (confirmDeleteSpecId !== specId) {
      setConfirmDeleteSpecId(specId);
      return;
    }
    setDeletingSpecId(specId);
    try {
      await onDeleteNtcSpec(specId);
      setConfirmDeleteSpecId(null);
    } finally {
      setDeletingSpecId(null);
    }
  };

  const brandMap = useMemo(
    () => Object.fromEntries(brands.map((b) => [b.id, b])),
    [brands]
  );

  const selectedBrand = brandMap[selectedBrandId];

  const expectedKOhm = useMemo(
    () => calcNtcResistanceKOhm(activeR25, activeBeta, tempC),
    [activeR25, activeBeta, tempC]
  );

  const estimatedTempFromMeasured = useMemo(() => {
    const val = parseFloat(measuredKOhm);
    if (Number.isNaN(val) || val <= 0) return null;
    return calcNtcTempFromResistance(activeR25, activeBeta, val);
  }, [activeR25, activeBeta, measuredKOhm]);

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
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {t(
                    'فحص حساس الحرارة (NTC)',
                    'Contrôle sonde NTC',
                    'NTC Thermistor Check'
                  )}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'تختلف قيم NTC حسب كل ماركة وطراز — اختر الطراز المسجّل أو أدخل القيمة يدوياً.',
                    'Les valeurs NTC varient selon la marque et le modèle — choisissez un modèle enregistré ou saisissez la valeur manuellement.',
                    'NTC values vary by brand and model — pick a saved model or enter the rating manually.'
                  )}
                </p>
              </div>
              {isAdmin && onAddNtcSpec && (
                <button
                  type="button"
                  onClick={openAddNtcForm}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#0b63ce] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t('إضافة حساس', 'Ajouter sonde', 'Add sensor')}
                </button>
              )}
            </div>

            {/* Mode Switch: By Brand/Model vs Manual */}
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setNtcMode('brand')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  ntcMode === 'brand'
                    ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {t('حسب الماركة / الطراز', 'Par marque / modèle', 'By brand / model')}
              </button>
              <button
                type="button"
                onClick={() => setNtcMode('manual')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  ntcMode === 'manual'
                    ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {t('إدخال يدوي حر', 'Saisie manuelle', 'Manual entry')}
              </button>
            </div>

            {/* Admin Inline Form for Brand/Model NTC Spec */}
            {isAdmin && showNtcForm && (
              <form
                onSubmit={handleSaveNtcSpec}
                className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/25"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0b63ce] dark:text-blue-300">
                    {editingSpecId
                      ? t('تعديل مواصفات الحساس', 'Modifier la sonde NTC', 'Edit NTC sensor')
                      : t('إضافة حساس لطراز محدد', 'Nouvelle sonde NTC par modèle', 'Add NTC spec for model')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNtcForm(false)}
                    className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                    aria-label={t('إغلاق', 'Fermer', 'Close')}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {t('الماركة', 'Marque', 'Brand')}
                    </label>
                    <select
                      value={formBrandId}
                      onChange={(e) => setFormBrandId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {getBrandDisplayName(b, lang, b.id)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {t('الطراز / السلسلة', 'Modèle / Série', 'Model / Series')}
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      placeholder={t('مثال: CS12-AF أو العام', 'Ex. CS12-AF', 'e.g. CS12-AF')}
                      className="code-ltr h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {t('موقع الحساس', 'Type / emplacement', 'Sensor location')}
                    </label>
                    <select
                      value={formSensorType}
                      onChange={(e) => setFormSensorType(e.target.value as NtcSensorType)}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {SENSOR_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {lang === 'ar' ? opt.ar : lang === 'fr' ? opt.fr : opt.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        R25 (kΩ)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="1000"
                        value={formR25}
                        onChange={(e) => setFormR25(e.target.value)}
                        className="code-ltr h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        β (Beta)
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="1000"
                        max="6000"
                        value={formBeta}
                        onChange={(e) => setFormBeta(e.target.value)}
                        className="code-ltr h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">β:</span>
                  {BETA_QUICK_VALUES.map((bv) => (
                    <button
                      key={bv}
                      type="button"
                      onClick={() => setFormBeta(String(bv))}
                      className={`code-ltr rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        Number(formBeta) === bv
                          ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                          : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {bv}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  maxLength={200}
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder={t(
                    'ملاحظة اختيارية (مثال: فيشة بيضاء 2 سن)',
                    'Note optionnelle (ex. connecteur blanc 2 broches)',
                    'Optional note (e.g. 2-pin white connector)'
                  )}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
                />

                {formError && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">{formError}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNtcForm(false)}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {t('إلغاء', 'Annuler', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={formSaving}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0b63ce] px-3 text-xs font-bold text-white hover:bg-[#094fa6] disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {t('حفظ', 'Enregistrer', 'Save')}
                  </button>
                </div>
              </form>
            )}

            {ntcMode === 'brand' ? (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="ntc-brand"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t('الماركة', 'Marque', 'Brand')}
                  </label>
                  <select
                    id="ntc-brand"
                    value={selectedBrandId}
                    onChange={(e) => setSelectedBrandId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {brands.map((b) => {
                      const count = ntcSpecs.filter((s) => s.brandId === b.id).length;
                      return (
                        <option key={b.id} value={b.id}>
                          {getBrandDisplayName(b, lang, b.id)}
                          {count > 0 ? ` (${count})` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {brandNtcSpecs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center dark:border-slate-700 dark:bg-slate-900/40">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t(
                        `لا توجد قيم NTC مدخلة بعد لماركة ${selectedBrand ? getBrandDisplayName(selectedBrand, lang) : ''}.`,
                        `Aucune sonde NTC enregistrée pour ${selectedBrand ? getBrandDisplayName(selectedBrand, lang) : 'cette marque'}.`,
                        `No NTC specs saved yet for ${selectedBrand ? getBrandDisplayName(selectedBrand, lang) : 'this brand'}.`
                      )}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {t(
                        'يتم إدخال قيمة كل طراز يدوياً حسب الماركة.',
                        'Chaque valeur est saisie manuellement selon le modèle de la marque.',
                        'Values are entered manually per brand model.'
                      )}
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {isAdmin && onAddNtcSpec && (
                        <button
                          type="button"
                          onClick={openAddNtcForm}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0b63ce] px-3 text-xs font-semibold text-white hover:bg-[#094fa6]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {t('إضافة طراز الآن', 'Ajouter un modèle', 'Add model now')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNtcMode('manual')}
                        className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {t('حساب يدوي مباشر', 'Calcul manuel', 'Use manual entry')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {brandNtcSpecs.map((spec) => {
                      const active = spec.id === selectedSpecId;
                      const confirming = confirmDeleteSpecId === spec.id;
                      return (
                        <div
                          key={spec.id}
                          onClick={() => setSelectedSpecId(spec.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedSpecId(spec.id);
                            }
                          }}
                          className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                            active
                              ? 'border-[#0b63ce] bg-[#eff6ff] dark:border-blue-500 dark:bg-blue-950/40'
                              : 'border-slate-200 bg-slate-50/60 hover:bg-white dark:border-slate-700 dark:bg-slate-900/50 dark:hover:bg-slate-900'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="code-ltr text-xs font-bold text-slate-900 dark:text-slate-100">
                                {spec.model}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                · {getSensorTypeLabel(spec.sensorType)}
                              </span>
                            </div>
                            <div className="code-ltr mt-0.5 text-xs font-semibold text-[#0b63ce] dark:text-blue-400">
                              {spec.r25} kΩ @ 25 °C · β={spec.beta}
                            </div>
                            {spec.note && (
                              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {spec.note}
                              </p>
                            )}
                          </div>

                          {isAdmin && (
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditNtcForm(spec);
                                }}
                                aria-label={t('تعديل', 'Modifier', 'Edit')}
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-[#0b63ce] dark:hover:bg-slate-800"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={deletingSpecId === spec.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleDeleteNtcSpec(spec.id);
                                }}
                                aria-label={t('حذف', 'Supprimer', 'Delete')}
                                className={`flex h-7 items-center justify-center rounded-lg px-1.5 text-[10px] font-semibold disabled:opacity-50 ${
                                  confirming
                                    ? 'bg-red-600 text-white'
                                    : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40'
                                }`}
                              >
                                {confirming ? t('تأكيد', 'OK', 'OK') : <Trash2 className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {NTC_PRESETS.map((p) => {
                    const isSelected =
                      Number(manualR25) === p.r25 && Number(manualBeta) === p.beta;
                    return (
                      <button
                        key={p.r25}
                        type="button"
                        onClick={() => {
                          setManualR25(String(p.r25));
                          setManualBeta(String(p.beta));
                        }}
                        className={`code-ltr rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        {p.r25} kΩ
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ntc-manual-r25"
                      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {t('قيمة R25 عند 25°م (kΩ)', 'R25 à 25 °C (kΩ)', 'R25 at 25 °C (kΩ)')}
                    </label>
                    <input
                      id="ntc-manual-r25"
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="1000"
                      value={manualR25}
                      onChange={(e) => setManualR25(e.target.value)}
                      className="code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ntc-manual-beta"
                      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {t('ثابت β (Beta)', 'Coefficient β', 'Beta (β)')}
                    </label>
                    <input
                      id="ntc-manual-beta"
                      type="number"
                      step="1"
                      min="1000"
                      max="6000"
                      value={manualBeta}
                      onChange={(e) => setManualBeta(e.target.value)}
                      className="code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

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
                  `جدول المقاومة السريع (${activeR25} kΩ · β=${activeBeta})`,
                  `Table rapide (${activeR25} kΩ · β=${activeBeta})`,
                  `Quick chart (${activeR25} kΩ · β=${activeBeta})`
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
                  const r = calcNtcResistanceKOhm(activeR25, activeBeta, tempVal);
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
