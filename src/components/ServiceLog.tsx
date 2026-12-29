import { useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Brand, ServiceLogEntry } from '../types';
import { BRANDS, BRAND_MAP } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';

interface ServiceLogProps {
  entries: ServiceLogEntry[];
  brands?: Brand[];
  brandMap?: Record<string, Brand>;
  onAdd: (entry: Omit<ServiceLogEntry, 'id' | 'ownerId' | 'ownerUsername'>) => void;
  onUpdate?: (
    id: string,
    entry: Omit<ServiceLogEntry, 'id' | 'ownerId' | 'ownerUsername'>
  ) => void | Promise<void>;
  onUpdateStatus: (id: string, status: ServiceLogEntry['status']) => void;
  onDelete: (id: string) => void;
  draftPrefill: {
    brandId: string;
    series?: string;
    code: string;
    diagnosis: string;
  } | null;
  onClearPrefill: () => void;
  readOnly?: boolean;
}

const STATUS_COLOR: Record<ServiceLogEntry['status'], string> = {
  resolved: 'text-teal-700 dark:text-teal-400',
  waiting_parts: 'text-amber-700 dark:text-amber-400',
  follow_up: 'text-blue-700 dark:text-blue-400',
};

export function ServiceLog({
  entries,
  brands = BRANDS,
  brandMap = BRAND_MAP,
  onAdd,
  onUpdate,
  onUpdateStatus,
  onDelete,
  draftPrefill,
  onClearPrefill,
  readOnly = false,
}: ServiceLogProps) {
  const { lang, isAr, t } = useLanguage();
  const [showForm, setShowForm] = useState(!readOnly && Boolean(draftPrefill));
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | ServiceLogEntry['status']>('all');

  const [siteName, setSiteName] = useState('');
  const [brandId, setBrandId] = useState(draftPrefill?.brandId ?? 'lg');
  const [model, setModel] = useState(draftPrefill?.series ?? '');
  const [code, setCode] = useState(draftPrefill?.code ?? '');
  const [diagnosis, setDiagnosis] = useState(draftPrefill?.diagnosis ?? '');
  const [actionTaken, setActionTaken] = useState('');
  const [status, setStatus] = useState<ServiceLogEntry['status']>('resolved');
  const [technicianNote, setTechnicianNote] = useState('');

  useEffect(() => {
    if (!readOnly && draftPrefill) {
      setEditingEntryId(null);
      setEditingDate(null);
      setBrandId(draftPrefill.brandId);
      setModel(draftPrefill.series ?? '');
      setCode(draftPrefill.code);
      setDiagnosis(draftPrefill.diagnosis);
      setShowForm(true);
    }
  }, [draftPrefill, readOnly]);

  const selectedBrandSeries = useMemo(
    () => brandMap[brandId]?.series ?? [],
    [brandMap, brandId]
  );

  const statusLabel = (s: ServiceLogEntry['status']) => {
    if (s === 'resolved') return t('تم الإصلاح', 'Résolu', 'Resolved');
    if (s === 'waiting_parts') return t('بانتظار قطع غيار', 'Attente pièces', 'Waiting parts');
    return t('تحتاج متابعة', 'À suivre', 'Follow-up');
  };

  const filteredEntries = useMemo(() => {
    if (filterStatus === 'all') return entries;
    return entries.filter((e) => e.status === filterStatus);
  }, [entries, filterStatus]);

  const resetForm = () => {
    setEditingEntryId(null);
    setEditingDate(null);
    setSiteName('');
    setBrandId('lg');
    setModel('');
    setCode('');
    setDiagnosis('');
    setActionTaken('');
    setTechnicianNote('');
    setStatus('resolved');
    setShowForm(false);
    onClearPrefill();
  };

  const startEdit = (entry: ServiceLogEntry) => {
    if (readOnly) return;
    setEditingEntryId(entry.id);
    setEditingDate(entry.date);
    setSiteName(entry.siteName);
    setBrandId(entry.brandId);
    setModel(entry.model);
    setCode(entry.code === '—' ? '' : entry.code);
    setDiagnosis(entry.diagnosis);
    setActionTaken(entry.actionTaken);
    setStatus(entry.status);
    setTechnicianNote(entry.technicianNote);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !siteName.trim() || !diagnosis.trim()) return;

    const payload: Omit<ServiceLogEntry, 'id' | 'ownerId' | 'ownerUsername'> = {
      date: editingDate || new Date().toISOString().slice(0, 10),
      siteName: siteName.trim(),
      brandId,
      model: model.trim() || t('غير محدد', 'Non précisé', 'Not specified'),
      code: code.trim() || '—',
      diagnosis: diagnosis.trim(),
      actionTaken: actionTaken.trim() || t('فحص أولي', 'Contrôle initial', 'Initial check'),
      status,
      technicianNote: technicianNote.trim(),
    };

    if (editingEntryId && onUpdate) {
      await onUpdate(editingEntryId, payload);
    } else {
      onAdd(payload);
    }

    resetForm();
  };

  const handleExportCsv = () => {
    const headers = [
      t('التاريخ', 'Date', 'Date'),
      t('العميل / الموقع', 'Client / Site', 'Client / Site'),
      t('الماركة', 'Marque', 'Brand'),
      t('الموديل', 'Modèle', 'Model'),
      t('الكود', 'Code', 'Code'),
      t('التشخيص', 'Diagnostic', 'Diagnosis'),
      t('الإجراء المنفذ', 'Action', 'Action'),
      t('الحالة', 'Statut', 'Status'),
      t('ملاحظات', 'Notes', 'Notes'),
    ];
    const rows = entries.map((e) => [
      e.date,
      e.siteName,
      getBrandDisplayName(brandMap[e.brandId], lang, e.brandId),
      e.model,
      e.code,
      e.diagnosis,
      e.actionTaken,
      statusLabel(e.status),
      e.technicianNote,
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `service-log-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('سجل الصيانة الميداني', 'Journal d’interventions', 'Field Service Log')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(
              'وثّق الأعطال والإجراءات المنفذة لكل عميل مع إمكانية التصدير إلى Excel (CSV).',
              'Consignez les pannes et réparations par client avec export Excel (CSV).',
              'Track faults and repairs per site with Excel (CSV) export.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:h-9 sm:flex-initial"
            >
              <Download className="h-3.5 w-3.5" />
              {t('تصدير CSV', 'Exporter CSV', 'Export CSV')}
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={() => {
                if (showForm && editingEntryId) {
                  resetForm();
                } else {
                  setEditingEntryId(null);
                  setEditingDate(null);
                  setShowForm((v) => !v);
                }
              }}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6] sm:h-9 sm:flex-initial"
            >
              <Plus className="h-4 w-4" />
              {t('تسجيل صيانة جديدة', 'Nouvelle intervention', 'New log entry')}
            </button>
          )}
        </div>
      </div>

      {readOnly && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          {t(
            'وضع القراءة فقط — إضافة وتعديل وحذف سجلات الصيانة متاحة للإدارة فقط.',
            'Mode lecture seule — l’ajout, la modification et la suppression des fiches sont réservés aux administrateurs.',
            'Read-only mode — adding, editing, and deleting service logs is restricted to administrators.'
          )}
        </div>
      )}

      {!readOnly && showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1724]"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {editingEntryId
                ? t('تعديل سجل الصيانة', 'Modifier l’intervention', 'Edit service entry')
                : t('إضافة سجل عمل جديد', 'Ajouter une intervention', 'Add service entry')}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              aria-label={t('إغلاق النموذج', 'Fermer le formulaire', 'Close form')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('اسم العميل / الموقع *', 'Client / Site *', 'Client / Site *')}
              </label>
              <input
                type="text"
                required
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder={t(
                  'مثال: شركة النور — الدور 3',
                  'Ex. Bureau Horizon — 3e étage',
                  'e.g. Horizon Office — 3rd Floor'
                )}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('الماركة', 'Marque', 'Brand')}
              </label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {isAr ? `${b.nameAr} (${b.nameEn})` : getBrandDisplayName(b, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('كود العطل', 'Code erreur', 'Error code')}
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t('مثال: CH05', 'Ex. CH05', 'e.g. CH05')}
                className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('السلسلة / الموديل', 'Série / Modèle', 'Series / Model')}
              </label>
              <input
                type="text"
                list="service-log-series-options"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={t(
                  'مثال: ألفا إنفرتر 18000 BTU',
                  'Ex. Alpha Inverter 18 000 BTU',
                  'e.g. Alpha Inverter 18,000 BTU'
                )}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {selectedBrandSeries.length > 0 && (
                <datalist id="service-log-series-options">
                  {selectedBrandSeries.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('الحالة', 'Statut', 'Status')}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceLogEntry['status'])}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="resolved">{statusLabel('resolved')}</option>
                <option value="waiting_parts">{statusLabel('waiting_parts')}</option>
                <option value="follow_up">{statusLabel('follow_up')}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('الإجراء المنفذ', 'Action effectuée', 'Action taken')}
              </label>
              <input
                type="text"
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder={t(
                  'مثال: استبدال حساس NTC 10kΩ',
                  'Ex. Remplacement sonde NTC 10kΩ',
                  'e.g. Replaced 10kΩ NTC sensor'
                )}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('التشخيص *', 'Diagnostic *', 'Diagnosis *')}
              </label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder={t(
                  'وصف العطل المكتشف...',
                  'Description de la panne...',
                  'Describe the fault found...'
                )}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('ملاحظة إضافية', 'Note complémentaire', 'Additional note')}
              </label>
              <input
                type="text"
                value={technicianNote}
                onChange={(e) => setTechnicianNote(e.target.value)}
                placeholder={t(
                  'الضغط (bar)، الأمبير، رقم القطعة...',
                  'Pression (bar), ampérage, réf. pièce...',
                  'Pressure (bar), amps, part no...'
                )}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t('إلغاء', 'Annuler', 'Cancel')}
            </button>
            <button
              type="submit"
              className="h-9 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              {editingEntryId
                ? t('حفظ التعديلات', 'Mettre à jour', 'Save changes')
                : t('حفظ السجل', 'Enregistrer', 'Save entry')}
            </button>
          </div>
        </form>
      )}

      {entries.length > 0 && (
        <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
          {[
            {
              id: 'all' as const,
              label: t(
                `الكل (${entries.length})`,
                `Tous (${entries.length})`,
                `All (${entries.length})`
              ),
            },
            { id: 'resolved' as const, label: statusLabel('resolved') },
            { id: 'waiting_parts' as const, label: statusLabel('waiting_parts') },
            { id: 'follow_up' as const, label: statusLabel('follow_up') },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterStatus === tab.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#0f1724] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-[#0f1724]">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {t(
              'سجل الصيانة فارغ حالياً',
              'Aucune intervention enregistrée',
              'No service entries yet'
            )}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {readOnly
              ? t(
                  'لم تقم الإدارة بنشر أي سجل صيانة حتى الآن.',
                  'Aucune fiche d’intervention n’a encore été publiée par l’administration.',
                  'No service logs have been published by the administrator yet.'
                )
              : t(
                  'سجّل أول عملية فحص أو إصلاح هنا، أو اضغط «تسجيل في السجل» مباشرة من داخل أي كود عطل في الدليل.',
                  'Ajoutez votre première intervention ici ou utilisez le bouton « Consigner » depuis une fiche code erreur.',
                  'Add your first service entry here or tap “Log job” directly from any error code detail.'
                )}
          </p>
          {!readOnly && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              <Plus className="h-4 w-4" />
              {t('إضافة أول سجل', 'Ajouter la première fiche', 'Add first entry')}
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
          {/* Mobile card list */}
          <div className="divide-y divide-slate-200 dark:divide-slate-800 md:hidden">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                      {entry.siteName}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="code-ltr">{entry.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getBrandDisplayName(brandMap[entry.brandId], lang, entry.brandId)}</span>
                      {entry.model && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.model}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <span className="code-ltr shrink-0 rounded-md bg-[#eff6ff] px-2 py-1 text-xs font-bold text-[#0b63ce] dark:bg-blue-950/50 dark:text-blue-300">
                    {entry.code}
                  </span>
                </div>

                <div>
                  <div className="text-sm text-slate-800 dark:text-slate-200">{entry.diagnosis}</div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {t('الإجراء: ', 'Action : ', 'Action: ')}
                    {entry.actionTaken}
                    {entry.technicianNote ? ` · ${entry.technicianNote}` : ''}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  {readOnly ? (
                    <span className={`text-xs font-semibold ${STATUS_COLOR[entry.status]}`}>
                      {statusLabel(entry.status)}
                    </span>
                  ) : (
                    <>
                      <select
                        value={entry.status}
                        onChange={(e) =>
                          onUpdateStatus(entry.id, e.target.value as ServiceLogEntry['status'])
                        }
                        className={`h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 ${
                          STATUS_COLOR[entry.status]
                        }`}
                      >
                        <option value="resolved">{statusLabel('resolved')}</option>
                        <option value="waiting_parts">{statusLabel('waiting_parts')}</option>
                        <option value="follow_up">{statusLabel('follow_up')}</option>
                      </select>
                      <div className="flex items-center gap-1.5">
                        {onUpdate && (
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/30 dark:hover:text-blue-400"
                            aria-label={t('تعديل السجل', 'Modifier la fiche', 'Edit entry')}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDelete(entry.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                          aria-label={t('حذف السجل', 'Supprimer la fiche', 'Delete entry')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t('التاريخ', 'Date', 'Date')}</th>
                  <th className="px-4 py-3 font-semibold">
                    {t('الموقع / العميل', 'Client / Site', 'Client / Site')}
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    {t('الماركة والكود', 'Marque & Code', 'Brand & Code')}
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    {t('التشخيص والإجراء', 'Diagnostic & Action', 'Diagnosis & Action')}
                  </th>
                  <th className="px-4 py-3 font-semibold">{t('الحالة', 'Statut', 'Status')}</th>
                  {!readOnly && (
                    <th className="px-4 py-3 font-semibold">
                      {t('إجراءات', 'Actions', 'Actions')}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="code-ltr whitespace-nowrap px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {entry.date}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {entry.siteName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.model}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {getBrandDisplayName(brandMap[entry.brandId], lang, entry.brandId)}
                      </div>
                      <div className="code-ltr text-sm font-bold text-[#0b63ce] dark:text-blue-400">
                        {entry.code}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-900 dark:text-slate-100">{entry.diagnosis}</div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {t('الإجراء: ', 'Action : ', 'Action: ')}
                        {entry.actionTaken}
                        {entry.technicianNote ? ` · ${entry.technicianNote}` : ''}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {readOnly ? (
                        <span className={`text-xs font-semibold ${STATUS_COLOR[entry.status]}`}>
                          {statusLabel(entry.status)}
                        </span>
                      ) : (
                        <select
                          value={entry.status}
                          onChange={(e) =>
                            onUpdateStatus(entry.id, e.target.value as ServiceLogEntry['status'])
                          }
                          className={`rounded-md border border-slate-200 bg-transparent px-2 py-1 text-xs font-semibold dark:border-slate-700 ${
                            STATUS_COLOR[entry.status]
                          }`}
                        >
                          <option value="resolved">{statusLabel('resolved')}</option>
                          <option value="waiting_parts">{statusLabel('waiting_parts')}</option>
                          <option value="follow_up">{statusLabel('follow_up')}</option>
                        </select>
                      )}
                    </td>
                    {!readOnly && (
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-1">
                          {onUpdate && (
                            <button
                              type="button"
                              onClick={() => startEdit(entry)}
                              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-blue-50 hover:text-[#0b63ce] dark:hover:bg-blue-950/30 dark:hover:text-blue-400"
                              aria-label={t('تعديل السجل', 'Modifier la fiche', 'Edit entry')}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDelete(entry.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                            aria-label={t('حذف السجل', 'Supprimer la fiche', 'Delete entry')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
