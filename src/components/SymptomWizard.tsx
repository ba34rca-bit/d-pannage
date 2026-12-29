import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, CheckCircle2, Pencil } from 'lucide-react';
import { SYMPTOM_FLOWS, type SymptomFlow, type SymptomOption, type SymptomOutcome } from '../data/symptoms';
import { SYMPTOM_FLOWS_FR } from '../data/symptomsFr';
import { SYMPTOM_FLOWS_EN } from '../data/symptomsEn';
import type { Brand, ErrorCode } from '../types';
import { BRAND_MAP } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import { getBrandDisplayName } from '../data/translations';
import { getLocalizedErrorCode } from '../data/errorCodesFr';

interface SymptomWizardProps {
  errorCodes: ErrorCode[];
  brandMap?: Record<string, Brand>;
  onSelectCode: (code: ErrorCode) => void;
  isAdmin?: boolean;
  onEditCode?: (code: ErrorCode) => void;
}

interface HistoryStep {
  question: string;
  chosenLabel: string;
}

export function SymptomWizard({
  errorCodes,
  brandMap = BRAND_MAP,
  onSelectCode,
  isAdmin = false,
  onEditCode,
}: SymptomWizardProps) {
  const { lang, dir, t } = useLanguage();
  const flows = lang === 'fr' ? SYMPTOM_FLOWS_FR : lang === 'en' ? SYMPTOM_FLOWS_EN : SYMPTOM_FLOWS;

  const [selectedFlow, setSelectedFlow] = useState<SymptomFlow | null>(null);
  const [currentNode, setCurrentNode] = useState<{
    question: string;
    options: SymptomOption[];
  } | null>(null);
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [outcome, setOutcome] = useState<SymptomOutcome | null>(null);

  useEffect(() => {
    setSelectedFlow(null);
    setCurrentNode(null);
    setHistory([]);
    setOutcome(null);
  }, [lang]);

  const startFlow = (flow: SymptomFlow) => {
    setSelectedFlow(flow);
    setCurrentNode({ question: flow.question, options: flow.options });
    setHistory([]);
    setOutcome(null);
  };

  const resetAll = () => {
    setSelectedFlow(null);
    setCurrentNode(null);
    setHistory([]);
    setOutcome(null);
  };

  const chooseOption = (option: SymptomOption) => {
    if (!currentNode) return;
    setHistory((prev) => [...prev, { question: currentNode.question, chosenLabel: option.label }]);
    if (option.outcome) {
      setOutcome(option.outcome);
      setCurrentNode(null);
    } else if (option.next) {
      setCurrentNode(option.next);
    }
  };

  const relatedCodes = outcome
    ? outcome.relatedCodeIds
        .map((id) => errorCodes.find((c) => c.id === id))
        .filter((c): c is ErrorCode => Boolean(c))
    : [];

  const ForwardArrow = dir === 'ltr' ? ArrowRight : ArrowLeft;
  const BackArrow = dir === 'ltr' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('المُشخِّص التفاعلي حسب العَرَض', 'Diagnostic guidé par symptôme', 'Guided Symptom Diagnostics')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(
              'عند عدم ظهور كود خطأ على الشاشة، اتبع الأسئلة للوصول إلى السبب الأرجح.',
              'En l’absence de code erreur affiché, suivez les questions pour identifier la cause probable.',
              'When no error code is shown, answer the questions to locate the likely cause.'
            )}
          </p>
        </div>

        {selectedFlow && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex h-9 items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t('بدء تشخيص جديد', 'Nouveau diagnostic', 'New diagnosis')}
          </button>
        )}
      </div>

      {!selectedFlow && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {flows.map((flow, index) => (
            <button
              key={flow.id}
              type="button"
              onClick={() => startFlow(flow)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-start transition-colors hover:border-[#0b63ce] dark:border-slate-800 dark:bg-[#0f1724] dark:hover:border-blue-500"
            >
              <div>
                <div className="code-ltr mb-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h2 className="text-base font-bold text-slate-900 group-hover:text-[#0b63ce] dark:text-slate-100 dark:group-hover:text-blue-400">
                  {flow.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {flow.shortDesc}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0b63ce] dark:text-blue-400">
                {t('بدء الفحص', 'Commencer', 'Start check')}
                <ForwardArrow
                  className={`h-3.5 w-3.5 transition-transform ${
                    dir === 'ltr' ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
                  }`}
                />
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedFlow && (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {currentNode && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724]">
                <div className="mb-1 text-xs font-semibold text-[#0b63ce] dark:text-blue-400">
                  {selectedFlow.title} ·{' '}
                  {t(`سؤال ${history.length + 1}`, `Question ${history.length + 1}`, `Question ${history.length + 1}`)}
                </div>
                <h2 className="text-xl font-bold leading-snug text-slate-900 dark:text-slate-100">
                  {currentNode.question}
                </h2>

                <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {currentNode.options.map((option, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => chooseOption(option)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-4 text-start text-sm font-medium text-slate-800 transition-colors hover:bg-[#eff6ff] hover:text-[#0b63ce] dark:text-slate-200 dark:hover:bg-[#0b63ce]/15 dark:hover:text-blue-300"
                    >
                      <span>{option.label}</span>
                      <ForwardArrow className="h-4 w-4 shrink-0 opacity-60" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {outcome && (
              <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724]">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#0b63ce] dark:text-blue-400" />
                  <div>
                    <div className="text-xs font-semibold text-[#0b63ce] dark:text-blue-400">
                      {t('نتيجة التشخيص المبدئي', 'Diagnostic préliminaire', 'Preliminary diagnosis')} ·{' '}
                      {outcome.likelihood}
                    </div>
                    <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                      {outcome.title}
                    </h2>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {outcome.summary}
                </p>

                <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t('خطوات الفحص الموصى بها', 'Contrôles recommandés', 'Recommended checks')}
                  </h3>
                  <ol className="space-y-2.5">
                    {outcome.actions.map((act, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200"
                      >
                        <span className="code-ltr mt-0.5 w-5 shrink-0 text-xs font-semibold text-slate-400">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {relatedCodes.length > 0 && (
                  <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                    <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {t(
                        'أكواد أعطال مشابهة',
                        'Codes erreur associés',
                        'Related error codes'
                      )}
                    </h3>
                    <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                      {relatedCodes.map((raw) => {
                        const code = getLocalizedErrorCode(raw, lang);
                        return (
                          <div
                            key={raw.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => onSelectCode(raw)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectCode(raw);
                              }
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="code-ltr w-14 shrink-0 text-left font-bold text-[#0b63ce] dark:text-blue-400">
                                {raw.code}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                  {code.title}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  {getBrandDisplayName(brandMap[raw.brandId], lang, raw.brandId)}
                                  {raw.series ? ` · ${raw.series}` : ''}
                                </div>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {isAdmin && onEditCode && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditCode(raw);
                                  }}
                                  aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                                  className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/40"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <ForwardArrow className="h-4 w-4 shrink-0 text-slate-400" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6]"
                  >
                    <BackArrow className="h-4 w-4" />
                    {t('العودة لاختيار عَرَض آخر', 'Choisir un autre symptôme', 'Choose another symptom')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t('مسار التشخيص الحالي', 'Parcours de diagnostic', 'Diagnosis trail')}
            </h3>
            {history.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t(
                  'اختر الإجابة الأقرب لحالة الجهاز لتتبع مسار الفحص.',
                  'Sélectionnez la réponse la plus proche de la situation.',
                  'Pick the closest answer to follow the diagnostic steps.'
                )}
              </p>
            ) : (
              <ol className="mt-3 space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                {history.map((step, idx) => (
                  <li key={idx} className="text-xs">
                    <div className="text-slate-500 dark:text-slate-400">
                      {idx + 1}. {step.question}
                    </div>
                    <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {step.chosenLabel}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
