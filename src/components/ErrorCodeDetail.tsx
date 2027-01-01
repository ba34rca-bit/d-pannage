import {
  Bookmark,
  Check,
  ClipboardPlus,
  Pencil,
  Printer,
  RotateCcw,
  ShieldAlert,
  Tag,
  Wrench,
  X,
  Copy,
} from 'lucide-react';
import { useState } from 'react';
import type { Brand, ErrorCode } from '../types';
import { BRAND_MAP, CATEGORY_MAP } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  translateUnitType,
} from '../data/translations';
import { getLocalizedErrorCode } from '../data/errorCodesFr';
import { getSeriesModels } from '../utils/branding';

interface ErrorCodeDetailProps {
  errorCode: ErrorCode;
  brandMap?: Record<string, Brand>;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  checkedSteps: number[];
  onToggleStep: (codeId: string, stepIndex: number) => void;
  onResetSteps: (codeId: string) => void;
  note: string;
  onSaveNote: (codeId: string, text: string) => void;
  onLogJob: (errorCode: ErrorCode) => void;
  onClose?: () => void;
  isModal?: boolean;
  canLogJob?: boolean;
  isAdmin?: boolean;
  onEditCode?: (errorCode: ErrorCode) => void;
  onRestoreCode?: (codeId: string) => void;
}

export function ErrorCodeDetail({
  errorCode,
  brandMap = BRAND_MAP,
  isBookmarked,
  onToggleBookmark,
  checkedSteps,
  onToggleStep,
  onResetSteps,
  note,
  onSaveNote,
  onLogJob,
  onClose,
  isModal = false,
  canLogJob = true,
  isAdmin = false,
  onEditCode,
  onRestoreCode,
}: ErrorCodeDetailProps) {
  const { lang, dir, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const code = getLocalizedErrorCode(errorCode, lang);
  const brand = brandMap[code.brandId];
  const category = CATEGORY_MAP[code.category];
  const brandLabel = getBrandDisplayName(brand, lang, code.brandId);
  const seriesLabel = code.series?.trim() || '';
  const modelLabel = code.model?.trim() || '';
  const codeModelTokens = modelLabel
    ? modelLabel
        .split(/[,،]/)
        .map((m) => m.trim())
        .filter(Boolean)
    : [];
  const seriesModels = brand && seriesLabel ? getSeriesModels(brand, seriesLabel) : [];
  const compatibleModels = codeModelTokens.length > 0 ? codeModelTokens : seriesModels;
  const categoryLabel = getCategoryLabel(category, lang, code.category);

  const completedCount = checkedSteps.length;
  const totalSteps = code.checkSteps.length;
  const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  const handleCopySummary = () => {
    const scopeLine = [brandLabel, seriesLabel].filter(Boolean).join(' — ');
    const modelsLine = compatibleModels.join(', ');
    const text =
      lang === 'fr'
        ? [
            `[${scopeLine}] Code erreur : ${code.code}`,
            ...(modelsLine ? [`Modèles compatibles : ${modelsLine}`] : []),
            `Titre : ${code.title}`,
            `Catégorie : ${categoryLabel}`,
            `Description : ${code.summary}`,
            `Étapes de contrôle :`,
            ...code.checkSteps.map((s, i) => `${i + 1}. ${s}`),
            `Sécurité : ${code.safetyNote}`,
          ].join('\n')
        : lang === 'en'
        ? [
            `[${scopeLine}] Error code: ${code.code}`,
            ...(modelsLine ? [`Compatible models: ${modelsLine}`] : []),
            `Title: ${code.title}`,
            `Category: ${categoryLabel}`,
            `Summary: ${code.summary}`,
            `Check steps:`,
            ...code.checkSteps.map((s, i) => `${i + 1}. ${s}`),
            `Safety: ${code.safetyNote}`,
          ].join('\n')
        : [
            `[${scopeLine}] كود العطل: ${code.code}`,
            ...(modelsLine ? [`الموديلات المتوافقة: ${modelsLine}`] : []),
            `العنوان: ${code.title}`,
            `التصنيف: ${categoryLabel}`,
            `الشرح: ${code.summary}`,
            `أهم خطوات الفحص:`,
            ...code.checkSteps.map((s, i) => `${i + 1}. ${s}`),
            `تنبيه سلامة: ${code.safetyNote}`,
          ].join('\n');

    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <article
      className={`flex h-full flex-col bg-white dark:bg-[#0f1724] ${
        isModal
          ? 'rounded-none border-0 border-slate-200 dark:border-slate-800 sm:rounded-2xl sm:border'
          : dir === 'ltr'
          ? 'border-l border-slate-200 dark:border-slate-800'
          : 'border-r border-slate-200 dark:border-slate-800'
      }`}
    >
      {isModal && (
        <div className="pt-safe flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
      )}

      {/* Header */}
      <div className="border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-6 sm:py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar'
                  ? `${brand?.nameAr ?? code.brandId}${brand?.nameEn ? ` (${brand.nameEn})` : ''}`
                  : brandLabel}
              </span>
              {seriesLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0b63ce] dark:text-blue-400">
                    {t(`السلسلة: ${seriesLabel}`, `Série : ${seriesLabel}`, `Series: ${seriesLabel}`)}
                  </span>
                </>
              )}
              {codeModelTokens.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  {codeModelTokens.map((m) => (
                    <span
                      key={m}
                      className="code-ltr rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {m}
                    </span>
                  ))}
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{categoryLabel}</span>
            </div>

            <div className="mt-2 flex items-baseline gap-3">
              <span className="code-ltr shrink-0 text-3xl font-bold tracking-tight text-[#0b63ce] dark:text-blue-400">
                {code.code}
              </span>
              <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-slate-100">
                {code.title}
              </h2>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {t('الأنواع: ', 'Types : ', 'Types: ')}
                {code.unitTypes.map((u) => translateUnitType(u, lang)).join(lang === 'ar' ? '، ' : ', ')}
              </span>
              {code.ledBlink && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t('الوميض: ', 'Clignotement : ', 'Blink: ')}
                    {code.ledBlink}
                  </span>
                </>
              )}
            </div>

            {seriesModels.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <Tag className="h-3 w-3" />
                  {codeModelTokens.length > 0
                    ? t('موديلات السلسلة (نفس الأكواد):', 'Modèles de la série :', 'Series models:')
                    : t(
                        'متوافق مع موديلات السلسلة:',
                        'Compatible avec les modèles :',
                        'Compatible series models:'
                      )}
                </span>
                {seriesModels.map((m) => (
                  <span
                    key={m}
                    className="code-ltr rounded-md border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                  >
                    {m}
                  </span>
                ))}
              </div>
            )}
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              aria-label={t('إغلاق التفاصيل', 'Fermer les détails', 'Close details')}
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Action bar */}
        <div className="no-print mt-4 flex flex-wrap items-center gap-2">
          {canLogJob && (
            <button
              type="button"
              onClick={() => onLogJob(code)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6]"
            >
              <ClipboardPlus className="h-4 w-4" />
              {t('تسجيل في السجل', 'Consigner', 'Log job')}
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleBookmark(code.id)}
            className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
              isBookmarked
                ? 'border-[#0b63ce]/40 bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
            {isBookmarked ? t('محفوظ', 'Enregistré', 'Saved') : t('حفظ', 'Favori', 'Save')}
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? t('تم النسخ', 'Copié', 'Copied') : t('نسخ', 'Copier', 'Copy')}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            {t('طباعة', 'Imprimer', 'Print')}
          </button>

          {isAdmin && onEditCode && (
            <button
              type="button"
              onClick={() => onEditCode(errorCode)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0b63ce]/30 bg-[#eff6ff] px-3 text-xs font-semibold text-[#0b63ce] transition-colors hover:bg-blue-100/80 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-950"
            >
              <Pencil className="h-3.5 w-3.5" />
              {t('تعديل الكود', 'Modifier', 'Edit code')}
            </button>
          )}

          {isAdmin && errorCode.isOverride && onRestoreCode && (
            <button
              type="button"
              onClick={() => onRestoreCode(errorCode.id)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('استعادة الأصلي', 'Origine', 'Restore default')}
            </button>
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
        <section>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {code.summary}
          </p>
        </section>

        <section className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed dark:border-amber-900/60 dark:bg-amber-950/30">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <div>
            <span className="font-semibold text-amber-800 dark:text-amber-300">
              {t('تنبيه سلامة: ', 'Sécurité : ', 'Safety: ')}
            </span>
            <span className="text-slate-700 dark:text-slate-200">{code.safetyNote}</span>
          </div>
        </section>

        {code.measurements.length > 0 && (
          <section>
            <h3 className="mb-2.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              {t('القياسات المرجعية المطلوبة', 'Mesures de référence', 'Reference measurements')}
            </h3>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">
                      {t('نقطة القياس', 'Point de mesure', 'Test point')}
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold">
                      {t('القيمة الطبيعية', 'Valeur normale', 'Normal value')}
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold">
                      {t('الأداة', 'Appareil', 'Tool')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {code.measurements.map((m, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                        {m.label}
                      </td>
                      <td
                        className={`code-ltr px-3.5 py-2.5 font-semibold text-[#0b63ce] dark:text-blue-400 ${
                          dir === 'ltr' ? 'text-left' : 'text-right'
                        }`}
                      >
                        {m.expectedValue}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-500 dark:text-slate-400">
                        {m.tool}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {code.causes.length > 0 && (
          <section>
            <h3 className="mb-2.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              {t('الأسباب المحتملة', 'Causes probables', 'Probable causes')}
            </h3>
            <ol className="space-y-2 border-t border-slate-200 pt-2.5 dark:border-slate-800">
              {code.causes.map((cause, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  <span className="code-ltr mt-0.5 w-5 shrink-0 text-xs font-semibold text-slate-400 dark:text-slate-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{cause}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {code.checkSteps.length > 0 && (
          <section>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t('خطوات الفحص الميداني', 'Check-list de diagnostic', 'Field diagnostic checklist')}
              </h3>
              <div className="flex items-center gap-3">
                <span className="code-ltr text-xs text-slate-500 dark:text-slate-400">
                  {completedCount}/{totalSteps}
                </span>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onResetSteps(code.id)}
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t('تصفير', 'Réinitialiser', 'Reset')}
                  </button>
                )}
              </div>
            </div>

            <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full bg-[#0b63ce] transition-transform duration-200 ease-out dark:bg-blue-500 ${
                  dir === 'ltr' ? 'origin-left' : 'origin-right'
                }`}
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>

            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {code.checkSteps.map((step, idx) => {
                const isChecked = checkedSteps.includes(idx);
                return (
                  <label
                    key={idx}
                    className={`flex cursor-pointer items-start gap-3 px-4 py-3 text-sm transition-colors ${
                      isChecked
                        ? 'bg-slate-50 text-slate-400 line-through dark:bg-slate-900/60 dark:text-slate-500'
                        : 'text-slate-800 hover:bg-slate-50/70 dark:text-slate-200 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleStep(code.id, idx)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0b63ce] dark:border-slate-600"
                    />
                    <span className="leading-relaxed">{step}</span>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Wrench className="h-3.5 w-3.5" />
            {t('القطعة الشائعة:', 'Pièce courante :', 'Common part:')}
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {code.commonPart}
          </span>
        </section>

        <section className="no-print border-t border-slate-200 pt-4 dark:border-slate-800">
          <label
            htmlFor={`note-${code.id}`}
            className="mb-2 block text-sm font-bold text-slate-900 dark:text-slate-100"
          >
            {t('ملاحظاتي الميدانية على هذا الكود', 'Mes notes terrain sur ce code', 'My field notes for this code')}
          </label>
          <textarea
            id={`note-${code.id}`}
            rows={3}
            value={note}
            onChange={(e) => onSaveNote(code.id, e.target.value)}
            placeholder={t(
              'اكتب ملاحظتك الفنية أو خبرتك السابقة مع هذا العطل (تُحفظ تلقائياً)...',
              'Notez vos observations ou retours d’expérience (sauvegarde automatique)...',
              'Write your observations or field notes (auto-saved)...'
            )}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
          />
        </section>
      </div>
    </article>
  );
}
