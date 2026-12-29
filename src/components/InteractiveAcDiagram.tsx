import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Pencil, Plus } from 'lucide-react';
import type { AcComponentId, Brand, ErrorCode } from '../types';
import { AC_COMPONENTS, BRAND_MAP, CATEGORY_MAP } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  getComponentDesc,
  getComponentLabel,
} from '../data/translations';
import { getLocalizedErrorCode } from '../data/errorCodesFr';
import { SafeImage } from './SafeImage';

interface InteractiveAcDiagramProps {
  errorCodes: ErrorCode[];
  brandMap?: Record<string, Brand>;
  onSelectCode: (code: ErrorCode) => void;
  imageUrl?: string;
  isAdmin?: boolean;
  onAddCodeForComponent?: (componentId: AcComponentId) => void;
  onEditCode?: (code: ErrorCode) => void;
}

const DEFAULT_CUTAWAY_IMAGE = '/src/assets/images/ac_system_cutaway_1798479192846.jpg';

const COMPONENT_COORDS: Record<AcComponentId, { x: number; y: number; num: string }> = {
  evap_sensor: { x: 24, y: 40, num: '1' },
  room_sensor: { x: 32, y: 27, num: '2' },
  indoor_fan: { x: 36, y: 46, num: '3' },
  indoor_pcb: { x: 46.5, y: 31, num: '4' },
  drain_system: { x: 22, y: 55, num: '5' },
  comm_cable: { x: 56, y: 49, num: '6' },
  refrigerant_pipes: { x: 57, y: 28, num: '7' },
  outdoor_fan: { x: 69, y: 63, num: '8' },
  cond_sensor: { x: 75, y: 41, num: '9' },
  outdoor_pcb: { x: 81.5, y: 43, num: '10' },
  compressor: { x: 80.5, y: 65, num: '11' },
  four_way_valve: { x: 86, y: 57, num: '12' },
};

export function InteractiveAcDiagram({
  errorCodes,
  brandMap = BRAND_MAP,
  onSelectCode,
  imageUrl,
  isAdmin = false,
  onAddCodeForComponent,
  onEditCode,
}: InteractiveAcDiagramProps) {
  const { lang, dir, t } = useLanguage();
  const [selectedId, setSelectedId] = useState<AcComponentId>('indoor_pcb');

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of errorCodes) {
      map[c.componentId] = (map[c.componentId] ?? 0) + 1;
    }
    return map;
  }, [errorCodes]);

  const activeMeta = AC_COMPONENTS.find((c) => c.id === selectedId)!;
  const matchingCodes = useMemo(
    () => errorCodes.filter((c) => c.componentId === selectedId),
    [errorCodes, selectedId]
  );

  const zones: Array<{ id: 'indoor' | 'between' | 'outdoor'; label: string }> = [
    { id: 'indoor', label: t('الوحدة الداخلية', 'Unité intérieure', 'Indoor unit') },
    { id: 'between', label: t('التوصيل والمواسير', 'Liaison & tuyauterie', 'Lines & wiring') },
    { id: 'outdoor', label: t('الوحدة الخارجية', 'Unité extérieure', 'Outdoor unit') },
  ];

  const ForwardArrow = dir === 'ltr' ? ArrowRight : ArrowLeft;
  const diagramSrc = imageUrl || DEFAULT_CUTAWAY_IMAGE;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('مخطط الأعطال التفاعلي', 'Schéma de pannes interactif', 'Interactive Fault Diagram')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(
              'اختر أي مكون على الرسم التوضيحي أو من القائمة لعرض جميع أكواد الأعطال المرتبطة به.',
              'Sélectionnez un composant sur le schéma ou dans la liste pour afficher les codes associés.',
              'Select any component on the diagram or list to view linked error codes.'
            )}
          </p>
        </div>
        <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {t(
            `${AC_COMPONENTS.length} مكوناً · ${errorCodes.length} كود`,
            `${AC_COMPONENTS.length} composants · ${errorCodes.length} codes`,
            `${AC_COMPONENTS.length} components · ${errorCodes.length} codes`
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            <div className="relative aspect-video w-full select-none bg-slate-100 dark:bg-slate-900">
              <SafeImage
                src={diagramSrc}
                alt={t(
                  'مقطع توضيحي لنظام تكييف سبليت إنفرتر',
                  'Vue en coupe d’un climatiseur split inverter',
                  'Cutaway view of a split inverter AC system'
                )}
                className="h-full w-full object-cover"
                fallbackTitle={t('مخطط نظام التكييف السبليت', 'Schéma climatisation split', 'Split AC diagram')}
              />
              <div className="pointer-events-none absolute inset-0 bg-slate-950/10" />

              {AC_COMPONENTS.map((comp) => {
                const pos = COMPONENT_COORDS[comp.id];
                const isActive = selectedId === comp.id;
                const label = getComponentLabel(comp, lang);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedId(comp.id)}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    title={label}
                    aria-label={`${pos.num} - ${label}`}
                    className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[10px] font-bold tabular-nums shadow-sm transition-transform duration-150 focus-visible:scale-125 sm:h-7 sm:w-7 sm:border-2 sm:text-xs ${
                      isActive
                        ? 'z-20 scale-125 border-white bg-[#0b63ce] text-white ring-2 ring-[#0b63ce]/40 shadow-lg'
                        : 'z-10 border-white/90 bg-slate-900/85 text-white hover:scale-110 hover:bg-[#0b63ce]'
                    }`}
                  >
                    {pos.num}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <span>
                {t('المكون المحدد: ', 'Composant sélectionné : ', 'Selected: ')}
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {COMPONENT_COORDS[activeMeta.id].num}. {getComponentLabel(activeMeta, lang)}
                </strong>
              </span>
              <span className="tabular-nums">
                {t(`${matchingCodes.length} كود`, `${matchingCodes.length} codes`, `${matchingCodes.length} codes`)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724] lg:col-span-4">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
            {t('مكونات دائرة التكييف', 'Composants du circuit', 'System components')}
          </h2>
          <div className="space-y-4">
            {zones.map((zone) => {
              const items = AC_COMPONENTS.filter((c) => c.zone === zone.id);
              return (
                <div key={zone.id}>
                  <div className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {zone.label}
                  </div>
                  <div className="space-y-1">
                    {items.map((comp) => {
                      const isActive = comp.id === selectedId;
                      const pos = COMPONENT_COORDS[comp.id];
                      return (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => setSelectedId(comp.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                            isActive
                              ? 'bg-[#eff6ff] font-semibold text-[#0b63ce] dark:bg-[#0b63ce]/15 dark:text-blue-400'
                              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={`code-ltr flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                                isActive
                                  ? 'bg-[#0b63ce] text-white'
                                  : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {pos.num}
                            </span>
                            <span className="truncate">{getComponentLabel(comp, lang)}</span>
                          </span>
                          <span className="code-ltr shrink-0 text-[11px] text-slate-400">
                            {counts[comp.id] ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {getComponentLabel(activeMeta, lang)}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {getComponentDesc(activeMeta, lang)}
            </p>
          </div>
          {isAdmin && onAddCodeForComponent && (
            <button
              type="button"
              onClick={() => onAddCodeForComponent(activeMeta.id)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6]"
            >
              <Plus className="h-4 w-4" />
              {t('إضافة كود هنا', 'Ajouter un code', 'Add code here')}
            </button>
          )}
        </div>

        {/* Mobile card list */}
        <div className="divide-y divide-slate-200 dark:divide-slate-800 md:hidden">
          {matchingCodes.map((raw) => {
            const code = getLocalizedErrorCode(raw, lang);
            const brand = brandMap[raw.brandId];
            const cat = CATEGORY_MAP[raw.category];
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
                className="flex w-full cursor-pointer items-start gap-3 px-4 py-3.5 text-start transition-colors active:bg-slate-50 dark:active:bg-slate-800/40"
              >
                <span className="code-ltr mt-0.5 flex h-9 min-w-[54px] shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] px-2 text-sm font-bold text-[#0b63ce] dark:bg-blue-950/50 dark:text-blue-300">
                  {raw.code}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {code.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {getBrandDisplayName(brand, lang, raw.brandId)}
                      {raw.series ? ` · ${raw.series}` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getCategoryLabel(cat, lang, raw.category)}</span>
                  </div>
                </div>
                <div className="mt-0.5 flex shrink-0 items-center gap-1">
                  {isAdmin && onEditCode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditCode(raw);
                      }}
                      aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/40"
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

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">{t('الكود', 'Code', 'Code')}</th>
                <th className="px-5 py-3 font-semibold">{t('الماركة', 'Marque', 'Brand')}</th>
                <th className="px-5 py-3 font-semibold">{t('وصف العطل', 'Description', 'Description')}</th>
                <th className="px-5 py-3 font-semibold">{t('الإجراء', 'Action', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {matchingCodes.map((raw) => {
                const code = getLocalizedErrorCode(raw, lang);
                const brand = brandMap[raw.brandId];
                return (
                  <tr
                    key={raw.id}
                    onClick={() => onSelectCode(raw)}
                    className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="code-ltr whitespace-nowrap px-5 py-3 font-bold text-[#0b63ce] dark:text-blue-400">
                      {raw.code}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {getBrandDisplayName(brand, lang, raw.brandId)}
                      {raw.series ? ` · ${raw.series}` : ''}
                    </td>
                    <td className="px-5 py-3 text-slate-900 dark:text-slate-100">{code.title}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-[#0b63ce] dark:text-blue-400">
                      <div className="inline-flex items-center gap-2">
                        {isAdmin && onEditCode && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditCode(raw);
                            }}
                            aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/40"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <span className="inline-flex items-center gap-1 font-medium">
                          {t('عرض الخطوات', 'Voir les étapes', 'View steps')}
                          <ForwardArrow className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
