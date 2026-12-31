import { useState } from 'react';
import { Grid3x3, MonitorSmartphone, Radio, SlidersHorizontal } from 'lucide-react';
import type { AppLanguage } from '../contexts/LanguageContext';
import {
  DAIKIN_ARC433B_SEQUENCE,
  DAIKIN_COMPAT_MATRIX,
} from '../data/daikinSmts3Data';

interface DaikinReferenceTablesProps {
  lang: AppLanguage;
}

type DaikinRefTab = 'matrix' | 'wired_remote' | 'wireless_remote' | 'residential_remote';
type MatrixGroup = 'all' | 'indoor' | 'outdoor' | 'system' | 'others';

export function DaikinReferenceTables({ lang }: DaikinReferenceTablesProps) {
  const [activeTab, setActiveTab] = useState<DaikinRefTab>('matrix');
  const [groupFilter, setGroupFilter] = useState<MatrixGroup>('all');

  const t = (ar: string, fr: string, en: string) =>
    lang === 'ar' ? ar : lang === 'en' ? en : fr;

  const tabs: { id: DaikinRefTab; label: string; icon: typeof Grid3x3 }[] = [
    {
      id: 'matrix',
      label: t('مصفوفة التوافق (SM-TS3)', 'Matrice de compatibilité', 'Compatibility Matrix'),
      icon: Grid3x3,
    },
    {
      id: 'wired_remote',
      label: t('ريموت سلكي (BRC)', 'Télécommande filaire (BRC)', 'Wired Remote (BRC)'),
      icon: MonitorSmartphone,
    },
    {
      id: 'wireless_remote',
      label: t('لاسلكي SkyAir / VRV', 'Sans fil SkyAir / VRV', 'Wireless SkyAir / VRV'),
      icon: Radio,
    },
    {
      id: 'residential_remote',
      label: t('ريموت منزلي (ARC)', 'Résidentiel (ARC)', 'Residential (ARC)'),
      icon: SlidersHorizontal,
    },
  ];

  const groupChips: { id: MatrixGroup; label: string }[] = [
    { id: 'all', label: t('الكل', 'Tous', 'All') },
    { id: 'indoor', label: t('داخلية (A/C)', 'Intérieure (A/C)', 'Indoor (A/C)') },
    { id: 'outdoor', label: t('خارجية (E/F/H/J/L/P)', 'Extérieure (E/F/H/J/L/P)', 'Outdoor (E/F/H/J/L/P)') },
    { id: 'system', label: t('نظام (U/M)', 'Système (U/M)', 'System (U/M)') },
    { id: 'others', label: t('أخرى (HRV / Chiller)', 'Autres (HRV / Chiller)', 'Others (HRV / Chiller)') },
  ];

  const filteredMatrix =
    groupFilter === 'all'
      ? DAIKIN_COMPAT_MATRIX
      : DAIKIN_COMPAT_MATRIX.filter((row) => row.group === groupFilter);

  const renderDot = (active: boolean) =>
    active ? (
      <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0b63ce] dark:bg-blue-400" />
    ) : (
      <span className="text-slate-300 dark:text-slate-700">—</span>
    );

  return (
    <section
      aria-label={t(
        'المراجع التقنية الرسمية لمكيفات دايكن SM-TS3',
        'Références techniques officielles Daikin SM-TS3',
        'Official Daikin SM-TS3 technical references'
      )}
      className="card-elevated mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t(
            'الدليل المرجعي الرسمي — Daikin SM-TS3 (التشخيص الذاتي)',
            'Guide de référence officiel — Daikin SM-TS3 (Autodiagnostic)',
            'Official Reference Guide — Daikin SM-TS3 (Self-Diagnosis)'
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

      {activeTab === 'matrix' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/60 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-wrap gap-1.5">
              {groupChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setGroupFilter(chip.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    groupFilter === chip.id
                      ? 'border-[#0b63ce] bg-blue-50 text-[#0b63ce] dark:border-blue-500/60 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {filteredMatrix.length} {t('كود', 'codes', 'codes')}
            </span>
          </div>

          <div className="max-h-[460px] overflow-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <th className="w-16 px-2.5 py-2.5 text-center">{t('الكود', 'Code', 'Code')}</th>
                  <th className="border-s border-slate-200 px-3 py-2.5 text-start dark:border-slate-700/80">
                    {t('الوصف', 'Désignation', 'Description')}
                  </th>
                  <th className="w-12 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">RA</th>
                  <th className="w-14 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">SkyAir</th>
                  <th className="w-12 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">VRV</th>
                  <th className="w-12 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">Pkg</th>
                  <th className="w-12 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">HRV</th>
                  <th className="w-14 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">Chiller</th>
                  <th className="w-14 border-s border-slate-200 px-1.5 py-2.5 text-center dark:border-slate-700/80">FanCoil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredMatrix.map((row, idx) => (
                  <tr
                    key={`${row.code}-${row.group}-${idx}`}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-2.5 py-2 text-center">
                      <span className="code-ltr font-bold text-[#0b63ce] dark:text-blue-400">
                        {row.code}
                      </span>
                    </td>
                    <td className="border-s border-slate-200 px-3 py-2 text-slate-800 dark:border-slate-800 dark:text-slate-200">
                      {lang === 'ar' ? row.labelAr : lang === 'en' ? row.labelEn : row.labelFr}
                    </td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.ra)}</td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.skyAir)}</td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.vrv)}</td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.pkg)}</td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.hrv)}</td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.chiller)}</td>
                    <td className="border-s border-slate-200 px-1.5 py-2 text-center dark:border-slate-800">{renderDot(row.fanCoil)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'wired_remote' && (
        <div className="grid gap-4 p-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <h4 className="text-sm font-bold text-[#0b63ce] dark:text-blue-400">BRC1C62</h4>
            <ol className="mt-2 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <li>
                {t(
                  'عند التوقف بسبب عطل يومض مؤشر التشغيل (LED) ويظهر رمز العطل على الشاشة.',
                  'En cas d’arrêt sur défaut, la LED de fonctionnement clignote et le code défaut s’affiche.',
                  'When stopped by malfunction, the operation LED blinks and the malfunction code is displayed.'
                )}
              </li>
              <li>
                {t(
                  'اضغط زر Inspection / Test Operation مرة واحدة لعرض كود العطل.',
                  'Appuyer une fois sur le bouton Inspection / Test Operation pour afficher le code défaut.',
                  'Press the Inspection / Test Operation button once to enter malfunction code display.'
                )}
              </li>
              <li>
                {t(
                  'التكرار: كود العطل ← موديل الداخلية ← موديل الخارجية ← وضع الاختبار ← الوضع العادي (أو انتظر 10 ثوانٍ).',
                  'Séquence : Code défaut → Modèle UI → Modèle UE → Mode test → Mode normal (ou attente 10 s).',
                  'Sequence: Malfunction code → Indoor model → Outdoor model → Test operation → Normal mode (or wait 10s).'
                )}
              </li>
              <li className="font-semibold text-amber-700 dark:text-amber-400">
                {t(
                  'لمسح سجل الأعطال: أثناء وضع الفحص اضغط مطولاً على زر ON/OFF لمدة 4 ثوانٍ أو أكثر.',
                  'Effacer l’historique : en mode inspection, maintenir ON/OFF pendant 4 secondes ou plus.',
                  'Clear history: in check mode, hold ON/OFF for 4 seconds or more.'
                )}
              </li>
            </ol>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <h4 className="text-sm font-bold text-[#0b63ce] dark:text-blue-400">BRC1E62</h4>
            <ol className="mt-2 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <li>
                {t(
                  'يومض مؤشر التشغيل وتظهر عبارة "Error: Push Menu button".',
                  'Le voyant clignote et l’écran affiche « Error: Push Menu button ».',
                  'Operation indicator blinks and screen displays "Error: Push Menu button".'
                )}
              </li>
              <li>
                {t(
                  'اضغط زر Menu/Enter لعرض رمز العطل مباشرة.',
                  'Appuyer sur Menu/Enter pour afficher directement le code défaut.',
                  'Press Menu/Enter to display the malfunction code.'
                )}
              </li>
              <li>
                {t(
                  'من القائمة الرئيسية اختر "Service Contact / Model Info" لعرض سجل الأعطال السابقة.',
                  'Depuis le menu principal, sélectionner « Service Contact / Model Info » pour consulter l’historique.',
                  'From Main Menu, select "Service Contact / Model Info" to view malfunction history.'
                )}
              </li>
              <li className="font-semibold text-amber-700 dark:text-amber-400">
                {t(
                  'لمسح سجل الأعطال: أثناء شاشة كود العطل اضغط زر ON/OFF الأيسر لمدة 4 ثوانٍ أو أكثر.',
                  'Effacer l’historique : sur l’écran code défaut, maintenir ON/OFF gauche pendant 4 secondes ou plus.',
                  'Clear history: in malfunction code display, hold left ON/OFF for 4 seconds or more.'
                )}
              </li>
            </ol>
          </div>
        </div>
      )}

      {activeTab === 'wireless_remote' && (
        <div className="space-y-3 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          <ol className="list-inside list-decimal space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <li>
              {t(
                'اضغط زر INSPECTION/TEST للدخول إلى وضع الفحص (يومض مؤشر Unit مع الرقم 0).',
                'Appuyer sur INSPECTION/TEST pour entrer en mode inspection (« Unit » clignote sur 0).',
                'Press INSPECTION/TEST to enter inspection mode ("Unit" flashes 0).'
              )}
            </li>
            <li>
              {t(
                'اختر رقم الوحدة بزرّي UP/DOWN حتى تسمع الصفارة: 3 صفارات قصيرة أو صفارة قصيرة = أكمل الخطوات، صفارة متواصلة = لا يوجد عطل.',
                'Choisir le n° d’unité via UP/DOWN : 3 bips courts ou 1 bip court = poursuivre ; bip continu = aucune anomalie.',
                'Select Unit No. with UP/DOWN: 3 short beeps or 1 short beep = continue; continuous beep = no abnormality.'
              )}
            </li>
            <li>
              {t(
                'اضغط زر MODE ليومض الرقم الأيسر (الأول)، ثم اضغط UP/DOWN حتى تسمع صفارتين قصيرتين (تطابق الحرف الأول).',
                'Appuyer sur MODE (chiffre de gauche clignote), puis UP/DOWN jusqu’à 2 bips courts (1er caractère trouvé).',
                'Press MODE (left/upper digit flashes), then UP/DOWN until 2 short beeps (upper digit matched).'
              )}
            </li>
            <li>
              {t(
                'اضغط MODE مرة أخرى ليومض الرقم الأيمن (الثاني)، ثم UP/DOWN حتى تسمع صفارة متواصلة (تطابق الكود الكامل).',
                'Appuyer à nouveau sur MODE (chiffre de droite clignote), puis UP/DOWN jusqu’au bip continu (code complet identifié).',
                'Press MODE again (right/lower digit flashes), then UP/DOWN until continuous beep (full code matched).'
              )}
            </li>
          </ol>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="font-bold text-[#0b63ce] dark:text-blue-400">
                {t('تسلسل الحرف الأول (الأيسر)', 'Cycle caractère supérieur (gauche)', 'Upper digit cycle (left)')}
              </div>
              <div className="code-ltr mt-1.5 font-mono text-[13px] font-bold text-slate-900 dark:text-slate-100">
                0 - A - C - E - H - F - J - L - P - U - 9 - 8 - 7 - 6 - 5 - 4
              </div>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="font-bold text-[#0b63ce] dark:text-blue-400">
                {t('تسلسل الحرف الثاني (الأيمن)', 'Cycle caractère inférieur (droite)', 'Lower digit cycle (right)')}
              </div>
              <div className="code-ltr mt-1.5 font-mono text-[13px] font-bold text-slate-900 dark:text-slate-100">
                0 - 1 - 2 - 3 - 4 - 5 - 6 - 7 - 8 - 9 - A - H - C - U - E - F
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'residential_remote' && (
        <div className="space-y-4 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
              <h4 className="font-bold text-[#0b63ce] dark:text-blue-400">ARC447A</h4>
              <p className="mt-1.5">
                {t(
                  'وجّه الريموت نحو الوحدة الداخلية واضغط مطولاً على زر Timer Cancel لمدة 5 ثوانٍ؛ تتحول شاشة الحرارة إلى كود العطل مع صفارة طويلة. (للإلغاء اضغط 5 ثوانٍ مجدداً أو انتظر دقيقة واحدة).',
                  'Orienter la télécommande vers l’UI et maintenir Timer Cancel pendant 5 s : le code défaut s’affiche avec un bip long. (Maintenir 5 s ou attendre 1 min pour quitter).',
                  'Point remote at IDU and hold Timer Cancel for 5 seconds: error code appears with a long beep. (Hold 5s again or wait 1 minute to cancel).'
                )}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
              <h4 className="font-bold text-[#0b63ce] dark:text-blue-400">
                ARC455A / 452A / 433B / 423A / 417A
              </h4>
              <p className="mt-1.5">
                <strong>{t('الطريقة 1:', 'Méthode 1 :', 'Method 1:')}</strong>{' '}
                {t(
                  'اضغط Timer Cancel لمدة 5 ثوانٍ (يومض 00)، ثم اضغطه تكراراً حتى تسمع صفارة متواصلة. (صفارة قصيرة + صفارتان = لا يطابق).',
                  'Maintenir Timer Cancel 5 s (00 clignote), puis appuyer répétitivement jusqu’au bip continu. (1 bip court + 2 bips = non correspondant).',
                  'Hold Timer Cancel 5s (00 flashes), then press repeatedly until continuous beep. (1 short + 2 consecutive beeps = non-matching).'
                )}
              </p>
              <p className="mt-1.5">
                <strong>{t('الطريقة 2:', 'Méthode 2 :', 'Method 2:')}</strong>{' '}
                {t(
                  'اضغط معاً TEMP▲ + TEMP▼ + MODE ← غيّر العشرات بـ TEMP حتى صفارتين قصيرتين ← اضغط MODE ← غيّر الآحاد حتى صفارة طويلة. اضغط ON/OFF مرتين للخروج.',
                  'Appuyer simultanément sur TEMP▲ + TEMP▼ + MODE → régler dizaines (2 bips courts) → MODE → régler unités (1 bip long). ON/OFF ×2 pour quitter.',
                  'Hold TEMP▲ + TEMP▼ + MODE → adjust tens (2 short beeps) → MODE → adjust ones (1 long beep). Press ON/OFF twice to exit.'
                )}
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              {t(
                'جدول تسلسل أكواد الفحص — ARC433B67 / 68 / 69 / 76 (33 كوداً)',
                'Séquence complète des codes de test — ARC433B67 / 68 / 69 / 76 (33 codes)',
                'Complete Test Code Sequence — ARC433B67 / 68 / 69 / 76 (33 codes)'
              )}
            </h4>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-11">
              {DAIKIN_ARC433B_SEQUENCE.map((item) => (
                <div
                  key={item.no}
                  className="flex flex-col items-center rounded-lg border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <span className="text-[10px] font-semibold text-slate-400">#{item.no}</span>
                  <span className="code-ltr font-mono text-xs font-extrabold text-[#0b63ce] dark:text-blue-400">
                    {item.code}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
