import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Save, Trash2, X } from 'lucide-react';
import type {
  AcComponentId,
  Brand,
  ErrorCode,
  FaultCategory,
  SeverityLevel,
  SystemType,
} from '../types';
import { AC_COMPONENTS, CATEGORIES } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  getComponentLabel,
} from '../data/translations';
import { getLocalizedErrorCode } from '../data/errorCodesFr';
import { getSeriesModels, sanitizeModelList } from '../utils/branding';
import { getSystemTypeLabel } from './BrandBrowserBar';

export interface CodeEditorPayload {
  code: string;
  brandId: string;
  systemType?: SystemType;
  series?: string;
  model?: string;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
  ledBlink?: string;
}

interface CodeEditorModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialCode?: ErrorCode | null;
  presetBrandId?: string;
  presetSystemType?: SystemType;
  presetSeries?: string;
  presetModel?: string;
  presetComponentId?: AcComponentId;
  presetCategory?: FaultCategory;
  brands: Brand[];
  brandMap: Record<string, Brand>;
  onSave: (payload: CodeEditorPayload, targetCode?: ErrorCode | null) => Promise<void>;
  onDelete?: (code: ErrorCode) => Promise<void>;
  onRestore?: (codeId: string) => Promise<void>;
  onClose: () => void;
}

export function CodeEditorModal({
  isOpen,
  mode,
  initialCode = null,
  presetBrandId,
  presetSystemType,
  presetSeries,
  presetModel,
  presetComponentId,
  presetCategory,
  brands,
  brandMap,
  onSave,
  onDelete,
  onRestore,
  onClose,
}: CodeEditorModalProps) {
  const { lang, isAr, t } = useLanguage();

  const [codeVal, setCodeVal] = useState('');
  const [brandId, setBrandId] = useState('lg');
  const [systemType, setSystemType] = useState<SystemType>('split');
  const [series, setSeries] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<FaultCategory>('sensors');
  const [componentId, setComponentId] = useState<AcComponentId>('indoor_pcb');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [causes, setCauses] = useState('');
  const [checkSteps, setCheckSteps] = useState('');
  const [safetyNote, setSafetyNote] = useState('');
  const [commonPart, setCommonPart] = useState('');
  const [ledBlink, setLedBlink] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setConfirmDelete(false);
    setSaving(false);
    setDeleting(false);

    if (mode === 'edit' && initialCode) {
      const displayCode = getLocalizedErrorCode(initialCode, lang);
      setCodeVal(displayCode.code);
      setBrandId(displayCode.brandId || brands[0]?.id || 'lg');
      setSystemType(
        displayCode.systemType ?? brandMap[displayCode.brandId]?.systemType ?? 'split'
      );
      setSeries(displayCode.series ?? '');
      setModel(displayCode.model ?? '');
      setCategory(displayCode.category);
      setComponentId(displayCode.componentId);
      setTitle(displayCode.title);
      setSummary(displayCode.summary);
      setCauses((displayCode.causes ?? []).join('\n'));
      setCheckSteps((displayCode.checkSteps ?? []).join('\n'));
      setSafetyNote(displayCode.safetyNote ?? '');
      setCommonPart(displayCode.commonPart ?? '');
      setLedBlink(displayCode.ledBlink ?? '');
    } else {
      const nextBrandId = presetBrandId && brandMap[presetBrandId] ? presetBrandId : brands[0]?.id || 'lg';
      setCodeVal('');
      setBrandId(nextBrandId);
      setSystemType(presetSystemType ?? brandMap[nextBrandId]?.systemType ?? 'split');
      setSeries(presetSeries ?? '');
      setModel(presetModel ?? '');
      setCategory(presetCategory ?? 'sensors');
      setComponentId(presetComponentId ?? 'indoor_pcb');
      setTitle('');
      setSummary('');
      setCauses('');
      setCheckSteps('');
      setSafetyNote(
        t(
          'افصل التيار الكهربائي قبل الفحص.',
          'Couper l’alimentation avant tout contrôle.',
          'Disconnect power before inspecting.'
        )
      );
      setCommonPart('');
      setLedBlink('');
    }
  }, [isOpen, mode, initialCode, presetBrandId, presetSystemType, presetSeries, presetModel, presetComponentId, presetCategory, brands, brandMap, lang]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !deleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, saving, deleting, onClose]);

  const seriesOptions = useMemo(() => brandMap[brandId]?.series ?? [], [brandMap, brandId]);
  const modelOptions = useMemo(() => {
    const b = brandMap[brandId];
    if (!b) return [];
    const brandModels = sanitizeModelList(b.models);
    const seriesModels = series.trim() ? getSeriesModels(b, series) : [];
    return sanitizeModelList([...seriesModels, ...brandModels], 80);
  }, [brandMap, brandId, series]);

  if (!isOpen) return null;

  const isBuiltInEdit = mode === 'edit' && Boolean(initialCode) && !initialCode?.isCustom;
  const isOverridden = Boolean(initialCode?.isOverride);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = codeVal.trim().toUpperCase().slice(0, 30);
    const cleanTitle = title.trim().slice(0, 160);

    if (!cleanCode) {
      setErrorMsg(
        t('يرجى إدخال رمز الكود.', 'Veuillez saisir le code erreur.', 'Please enter the error code.')
      );
      return;
    }
    if (cleanTitle.length < 2) {
      setErrorMsg(
        t(
          'يرجى إدخال عنوان واضح للعطل (حرفين على الأقل).',
          'Veuillez saisir un titre valide (au moins 2 caractères).',
          'Please enter a valid fault title (at least 2 characters).'
        )
      );
      return;
    }

    const parsedCauses = causes
      .split('\n')
      .map((s) => s.trim().slice(0, 400))
      .filter(Boolean)
      .slice(0, 15);
    const parsedSteps = checkSteps
      .split('\n')
      .map((s) => s.trim().slice(0, 400))
      .filter(Boolean)
      .slice(0, 20);

    const payload: CodeEditorPayload = {
      code: cleanCode,
      brandId: brandId.slice(0, 40),
      systemType,
      series: series.trim() ? series.trim().slice(0, 60) : undefined,
      model: model.trim() ? model.trim().slice(0, 80) : undefined,
      category,
      severity: mode === 'edit' && initialCode ? initialCode.severity ?? 'warning' : 'warning',
      componentId,
      title: cleanTitle,
      summary: (summary.trim() || cleanTitle).slice(0, 600),
      causes:
        parsedCauses.length > 0
          ? parsedCauses
          : [t('حسب الفحص الميداني', 'Selon diagnostic terrain', 'Per field check')],
      checkSteps:
        parsedSteps.length > 0
          ? parsedSteps
          : [
              t(
                'افحص التوصيلات والقياسات المرجعية.',
                'Vérifier les connexions et les valeurs de référence.',
                'Check wiring and reference measurements.'
              ),
            ],
      safetyNote: (
        safetyNote.trim() ||
        t(
          'افصل التيار الكهربائي قبل الفحص.',
          'Couper l’alimentation avant tout contrôle.',
          'Disconnect power before inspecting.'
        )
      ).slice(0, 300),
      commonPart: (
        commonPart.trim() ||
        t('حسب الفحص الميداني', 'Selon diagnostic terrain', 'Per field check')
      ).slice(0, 120),
      ledBlink: ledBlink.trim() ? ledBlink.trim().slice(0, 100) : undefined,
    };

    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave(payload, mode === 'edit' ? initialCode : null);
      onClose();
    } catch (err) {
      console.error('Failed to save error code:', err);
      setErrorMsg(
        t(
          'تعذر حفظ الكود. تأكد من صلاحيات الإدارة والاتصال بالإنترنت.',
          'Impossible d’enregistrer le code. Vérifiez votre connexion et vos droits.',
          'Failed to save code. Check your connection and admin permissions.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!initialCode || !onDelete) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    setErrorMsg(null);
    try {
      await onDelete(initialCode);
      onClose();
    } catch (err) {
      console.error('Failed to delete/hide code:', err);
      setErrorMsg(
        t(
          'تعذر حذف الكود. حاول مرة أخرى.',
          'Impossible de supprimer le code. Réessayez.',
          'Failed to delete code. Please try again.'
        )
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleRestoreClick = async () => {
    if (!initialCode || !onRestore) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await onRestore(initialCode.id);
      onClose();
    } catch (err) {
      console.error('Failed to restore built-in code:', err);
      setErrorMsg(
        t(
          'تعذر استعادة النسخة الأصلية. حاول مرة أخرى.',
          'Impossible de restaurer la version d’origine.',
          'Failed to restore default version.'
        )
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={() => {
        if (!saving && !deleting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="code-editor-modal-title"
    >
      <div
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white shadow-2xl dark:bg-[#0f1724] sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:rounded-2xl sm:border sm:border-slate-200 dark:sm:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2
              id="code-editor-modal-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              {mode === 'edit'
                ? t(
                    `تعديل الكود ${initialCode?.code ?? ''}`,
                    `Modifier le code ${initialCode?.code ?? ''}`,
                    `Edit code ${initialCode?.code ?? ''}`
                  )
                : t(
                    'إضافة كود عطل جديد',
                    'Ajouter un nouveau code erreur',
                    'Add new error code'
                  )}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'edit' && isBuiltInEdit
                ? t(
                    'كود أساسي — أي تعديل يُحفظ ويظهر فوراً لجميع الفنيين في كل الأقسام.',
                    'Code intégré — toute modification est synchronisée pour tous les techniciens.',
                    'Built-in code — edits sync immediately to all technicians across every section.'
                  )
                : t(
                    'يظهر الكود فوراً في الدليل، المخطط التفاعلي، والبحث لجميع الفنيين.',
                    'Le code apparaît immédiatement dans le guide, le schéma et la recherche.',
                    'The code appears immediately in the guide, diagram, and search.'
                  )}
            </p>
          </div>
          <button
            type="button"
            disabled={saving || deleting}
            onClick={onClose}
            aria-label={t('إغلاق', 'Fermer', 'Close')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {errorMsg && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('رمز الكود *', 'Code *', 'Code *')}
                </label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={codeVal}
                  onChange={(e) => setCodeVal(e.target.value)}
                  placeholder={t('مثال: CH05', 'Ex. CH05', 'e.g. CH05')}
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900 ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('الماركة', 'Marque', 'Brand')}
                </label>
                <select
                  value={brandId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setBrandId(nextId);
                    setSeries('');
                    if (mode === 'create' && !presetSystemType) {
                      setSystemType(brandMap[nextId]?.systemType ?? 'split');
                    }
                  }}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isAr ? `${b.nameAr} — ${b.nameEn}` : getBrandDisplayName(b, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('القسم / نوع النظام', 'Section / Type', 'Section / System')}
                </label>
                <select
                  value={systemType}
                  onChange={(e) => setSystemType(e.target.value as SystemType)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                >
                  <option value="split">{getSystemTypeLabel('split', t)}</option>
                  <option value="multi_split">{getSystemTypeLabel('multi_split', t)}</option>
                  <option value="hvac">{getSystemTypeLabel('hvac', t)}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('السلسلة / Série (اختياري)', 'Série (optionnel)', 'Series (optional)')}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  list="code-editor-series-list"
                  value={series}
                  onChange={(e) => setSeries(e.target.value)}
                  placeholder={t('مثال: ألفا / Alpha', 'Ex. Alpha', 'e.g. Alpha')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
                {seriesOptions.length > 0 && (
                  <datalist id="code-editor-series-list">
                    {seriesOptions.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('موديل المكيف (اختياري)', 'Modèle AC (optionnel)', 'AC model (optional)')}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  list="code-editor-model-list"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={t('مثال: CS12-AF', 'Ex. CS12-AF', 'e.g. CS12-AF')}
                  className="code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-left text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
                {modelOptions.length > 0 && (
                  <datalist id="code-editor-model-list">
                    {modelOptions.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                )}
                <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {t(
                    'اتركه فارغاً ليُطبَّق الكود على جميع موديلات السلسلة (أو افصل بين الموديلات بفاصلة).',
                    'Laisser vide pour tous les modèles de la série (ou séparer par des virgules).',
                    'Leave blank to apply to all series models (or separate models with commas).'
                  )}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('الفئة', 'Catégorie', 'Category')}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FaultCategory)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCategoryLabel(c, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('المكون بالمخطط', 'Composant du schéma', 'Diagram component')}
                </label>
                <select
                  value={componentId}
                  onChange={(e) => setComponentId(e.target.value as AcComponentId)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                >
                  {AC_COMPONENTS.map((comp) => (
                    <option key={comp.id} value={comp.id}>
                      {getComponentLabel(comp, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('القطعة الشائعة', 'Pièce courante', 'Common part')}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={commonPart}
                  onChange={(e) => setCommonPart(e.target.value)}
                  placeholder={t('مثال: حساس طرد 50kΩ', 'Ex. Sonde 50kΩ', 'e.g. 50kΩ sensor')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('عنوان العطل *', 'Titre de la panne *', 'Fault title *')}
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t(
                    'مثال: عطل اتصال بين الوحدة الداخلية والخارجية',
                    'Ex. Défaut de communication intérieur / extérieur',
                    'e.g. Indoor / outdoor communication fault'
                  )}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('وميض اللمبة (اختياري)', 'Clignotement LED (opt.)', 'LED blink (optional)')}
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={ledBlink}
                  onChange={(e) => setLedBlink(e.target.value)}
                  placeholder={t('مثال: 5 ومضات', 'Ex. 5 clignotements', 'e.g. 5 blinks')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('الشرح الفني', 'Description technique', 'Technical summary')}
                </label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t(
                    'الأسباب المحتملة (سطر لكل سبب)',
                    'Causes probables (une par ligne)',
                    'Causes (one per line)'
                  )}
                </label>
                <textarea
                  rows={4}
                  value={causes}
                  onChange={(e) => setCauses(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t(
                    'خطوات الفحص (سطر لكل خطوة)',
                    'Étapes de contrôle (une par ligne)',
                    'Check steps (one per line)'
                  )}
                </label>
                <textarea
                  rows={4}
                  value={checkSteps}
                  onChange={(e) => setCheckSteps(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('تنبيه السلامة', 'Consigne de sécurité', 'Safety note')}
                </label>
                <textarea
                  rows={4}
                  maxLength={300}
                  value={safetyNote}
                  onChange={(e) => setSafetyNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="pb-safe flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex flex-wrap items-center gap-2">
              {mode === 'edit' && initialCode && onDelete && (
                <button
                  type="button"
                  disabled={saving || deleting}
                  onClick={() => void handleDeleteClick()}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                    confirmDelete
                      ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                      : 'border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {confirmDelete
                    ? isBuiltInEdit
                      ? t('تأكيد إخفاء الكود؟', 'Confirmer le masquage ?', 'Confirm hide?')
                      : t('تأكيد الحذف؟', 'Confirmer ?', 'Confirm delete?')
                    : isBuiltInEdit
                    ? t('إخفاء الكود', 'Masquer', 'Hide code')
                    : t('حذف الكود', 'Supprimer', 'Delete')}
                </button>
              )}

              {mode === 'edit' && isBuiltInEdit && isOverridden && initialCode && onRestore && (
                <button
                  type="button"
                  disabled={saving || deleting}
                  onClick={() => void handleRestoreClick()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('استعادة الأصلي', 'Restaurer l’origine', 'Restore default')}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving || deleting}
                onClick={onClose}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {t('إلغاء', 'Annuler', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={saving || deleting}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving
                  ? t('جاري الحفظ...', 'Enregistrement...', 'Saving...')
                  : mode === 'edit'
                  ? t('حفظ التعديلات', 'Enregistrer', 'Save changes')
                  : t('إضافة الكود', 'Publier le code', 'Add code')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
