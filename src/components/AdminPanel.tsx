import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  Clock,
  Settings,
  Database,
  ClipboardList,
} from 'lucide-react';
import type {
  AcComponentId,
  ErrorCode,
  FaultCategory,
  PublicSettings,
  ServiceLogEntry,
  SeverityLevel,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';
import { AC_COMPONENTS, BRANDS, BRAND_MAP, CATEGORIES, SEVERITY_META } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  getComponentLabel,
  getSeverityLabel,
} from '../data/translations';

interface AdminPanelProps {
  currentAdminUid: string;
  users: UserProfile[];
  settings: PublicSettings;
  customCodes: ErrorCode[];
  allServiceLogs: ServiceLogEntry[];
  onUpdateUserStatus: (uid: string, status: UserStatus) => Promise<void>;
  onUpdateUserRole: (uid: string, role: UserRole) => Promise<void>;
  onUpdateUserNote: (uid: string, note: string) => Promise<void>;
  onDeleteUser: (uid: string) => Promise<void>;
  onSaveSettings: (next: Pick<PublicSettings, 'allowRegistration' | 'maintenanceMode' | 'announcement'>) => Promise<void>;
  onAddCustomCode: (payload: {
    code: string;
    brandId: string;
    category: FaultCategory;
    severity: SeverityLevel;
    componentId: AcComponentId;
    title: string;
    summary: string;
    causes: string[];
    checkSteps: string[];
    safetyNote: string;
    commonPart: string;
  }) => Promise<void>;
  onDeleteCustomCode: (id: string) => Promise<void>;
  onDeleteLog: (id: string) => Promise<void>;
}

type AdminTab = 'users' | 'codes' | 'logs' | 'settings';

export function AdminPanel({
  currentAdminUid,
  users,
  settings,
  customCodes,
  allServiceLogs,
  onUpdateUserStatus,
  onUpdateUserRole,
  onUpdateUserNote,
  onDeleteUser,
  onSaveSettings,
  onAddCustomCode,
  onDeleteCustomCode,
  onDeleteLog,
}: AdminPanelProps) {
  const { lang, isFr } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [userFilter, setUserFilter] = useState<'all' | UserStatus>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [editingNoteUid, setEditingNoteUid] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const [allowReg, setAllowReg] = useState(settings.allowRegistration);
  const [maintMode, setMaintMode] = useState(settings.maintenanceMode);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setAllowReg(settings.allowRegistration);
    setMaintMode(settings.maintenanceMode);
    setAnnouncement(settings.announcement);
  }, [settings.allowRegistration, settings.maintenanceMode, settings.announcement]);

  const [showCodeForm, setShowCodeForm] = useState(false);
  const [cCode, setCCode] = useState('');
  const [cBrand, setCBrand] = useState('lg');
  const [cCategory, setCCategory] = useState<FaultCategory>('sensors');
  const [cSeverity, setCSeverity] = useState<SeverityLevel>('warning');
  const [cComponent, setCComponent] = useState<AcComponentId>('indoor_pcb');
  const [cTitle, setCTitle] = useState('');
  const [cSummary, setCSummary] = useState('');
  const [cCauses, setCCauses] = useState('');
  const [cSteps, setCSteps] = useState('');
  const [cSafety, setCSafety] = useState(
    isFr ? 'Couper l’alimentation avant tout contrôle.' : 'افصل التيار الكهربائي قبل الفحص.'
  );
  const [cPart, setCPart] = useState('');
  const [savingCode, setSavingCode] = useState(false);

  const statusMeta = (status: UserStatus) => {
    if (status === 'pending') {
      return {
        text: isFr ? 'En attente' : 'بانتظار التفعيل',
        cls: 'text-amber-700 dark:text-amber-400',
      };
    }
    if (status === 'active') {
      return { text: isFr ? 'Actif' : 'مفعّل', cls: 'text-teal-700 dark:text-teal-400' };
    }
    return { text: isFr ? 'Suspendu' : 'موقوف', cls: 'text-red-700 dark:text-red-400' };
  };

  const logStatusLabel = (s: ServiceLogEntry['status']) => {
    if (isFr) {
      return s === 'resolved' ? 'Résolu' : s === 'waiting_parts' ? 'Attente pièces' : 'Suivi';
    }
    return s === 'resolved' ? 'تم الإصلاح' : s === 'waiting_parts' ? 'بانتظار قطع' : 'متابعة';
  };

  const counts = useMemo(() => {
    const pending = users.filter((u) => u.status === 'pending').length;
    const active = users.filter((u) => u.status === 'active').length;
    const suspended = users.filter((u) => u.status === 'suspended').length;
    return { total: users.length, pending, active, suspended };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const sorted = [...users].sort((a, b) => {
      const order: Record<UserStatus, number> = { pending: 0, active: 1, suspended: 2 };
      return order[a.status] - order[b.status];
    });
    if (userFilter === 'all') return sorted;
    return sorted.filter((u) => u.status === userFilter);
  }, [users, userFilter]);

  const runUserAction = async (uid: string, fn: () => Promise<void>) => {
    setBusyUid(uid);
    try {
      await fn();
    } finally {
      setBusyUid(null);
    }
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings({
      allowRegistration: allowReg,
      maintenanceMode: maintMode,
      announcement: announcement.trim(),
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const handleAddCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim() || !cTitle.trim()) return;
    setSavingCode(true);
    try {
      await onAddCustomCode({
        code: cCode.trim().toUpperCase(),
        brandId: cBrand,
        category: cCategory,
        severity: cSeverity,
        componentId: cComponent,
        title: cTitle.trim(),
        summary: cSummary.trim() || cTitle.trim(),
        causes: cCauses
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        checkSteps: cSteps
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        safetyNote:
          cSafety.trim() ||
          (isFr ? 'Couper l’alimentation avant contrôle.' : 'افصل التيار الكهربائي قبل الفحص.'),
        commonPart: cPart.trim() || (isFr ? 'Selon diagnostic terrain' : 'حسب الفحص الميداني'),
      });
      setCCode('');
      setCTitle('');
      setCSummary('');
      setCCauses('');
      setCSteps('');
      setCPart('');
      setShowCodeForm(false);
    } finally {
      setSavingCode(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {isFr ? 'Administration de la plateforme' : 'لوحة إدارة النظام'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {isFr
            ? 'Validation des comptes techniciens, gestion des codes personnalisés, suivi des interventions et paramètres.'
            : 'تحكم كامل في تفعيل عضويات الفنيين، وصلاحيات الوصول، وإضافة أكواد أعطال جديدة، ومتابعة جميع بلاغات الصيانة.'}
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: isFr ? 'Total des comptes' : 'إجمالي الحسابات', value: counts.total, accent: 'text-slate-900 dark:text-slate-100' },
          { label: isFr ? 'En attente' : 'بانتظار التفعيل', value: counts.pending, accent: 'text-amber-700 dark:text-amber-400' },
          { label: isFr ? 'Techniciens actifs' : 'فنيون مفعّلون', value: counts.active, accent: 'text-teal-700 dark:text-teal-400' },
          { label: isFr ? 'Interventions totales' : 'سجلات الصيانة الكلية', value: allServiceLogs.length, accent: 'text-[#0b63ce] dark:text-blue-400' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0f1724]"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </div>
            <div className={`code-ltr mt-1 text-3xl font-bold ${kpi.accent}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/75 p-1 dark:bg-slate-800/80">
        {[
          {
            id: 'users' as AdminTab,
            label: isFr
              ? `Techniciens (${counts.pending} nouveaux)`
              : `إدارة الفنيين (${counts.pending} جديد)`,
            icon: Shield,
          },
          {
            id: 'codes' as AdminTab,
            label: isFr
              ? `Codes personnalisés (${customCodes.length})`
              : `الأكواد المخصصة (${customCodes.length})`,
            icon: Database,
          },
          {
            id: 'logs' as AdminTab,
            label: isFr
              ? `Interventions (${allServiceLogs.length})`
              : `سجلات الفريق (${allServiceLogs.length})`,
            icon: ClipboardList,
          },
          {
            id: 'settings' as AdminTab,
            label: isFr ? 'Paramètres' : 'إعدادات النظام',
            icon: Settings,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Users */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: isFr ? `Tous (${counts.total})` : `الكل (${counts.total})` },
              { id: 'pending', label: isFr ? `En attente (${counts.pending})` : `بانتظار التفعيل (${counts.pending})` },
              { id: 'active', label: isFr ? `Actifs (${counts.active})` : `مفعّلون (${counts.active})` },
              { id: 'suspended', label: isFr ? `Suspendus (${counts.suspended})` : `موقوفون (${counts.suspended})` },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setUserFilter(f.id)}
                className={`h-8 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors ${
                  userFilter === f.id
                    ? 'border-[#0b63ce]/40 bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            {filteredUsers.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Aucun compte dans cette catégorie.'
                  : 'لا يوجد حسابات ضمن هذا التصنيف حالياً.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">{isFr ? 'Utilisateur / E-mail' : 'المستخدم / البريد'}</th>
                      <th className="px-4 py-3 font-semibold">{isFr ? 'Statut' : 'الحالة'}</th>
                      <th className="px-4 py-3 font-semibold">{isFr ? 'Rôle' : 'الصلاحية'}</th>
                      <th className="px-4 py-3 font-semibold">{isFr ? 'Note admin' : 'ملاحظة الإدارة'}</th>
                      <th className="px-4 py-3 font-semibold">{isFr ? 'Actions' : 'إجراءات التفعيل'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredUsers.map((u) => {
                      const st = statusMeta(u.status);
                      const isSelf = u.uid === currentAdminUid;
                      const isBusy = busyUid === u.uid;

                      return (
                        <tr key={u.uid} className="align-top">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {u.username}
                              {isSelf && (
                                <span className={`text-xs font-normal text-slate-400 ${isFr ? 'ml-1.5' : 'mr-1.5'}`}>
                                  {isFr ? '(vous)' : '(أنت)'}
                                </span>
                              )}
                            </div>
                            <div
                              className={`code-ltr text-xs text-slate-500 dark:text-slate-400 ${
                                isFr ? 'text-left' : 'text-right'
                              }`}
                            >
                              {u.email}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-xs font-bold">
                            <span className={st.cls}>{st.text}</span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {isSelf ? (
                              <span className="text-xs font-semibold text-[#0b63ce] dark:text-blue-400">
                                {isFr ? 'Admin' : 'أدمن'}
                              </span>
                            ) : (
                              <select
                                disabled={isBusy}
                                value={u.role}
                                onChange={(e) =>
                                  runUserAction(u.uid, () =>
                                    onUpdateUserRole(u.uid, e.target.value as UserRole)
                                  )
                                }
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                              >
                                <option value="technician">{isFr ? 'Technicien' : 'فني'}</option>
                                <option value="admin">{isFr ? 'Admin' : 'أدمن'}</option>
                              </select>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {editingNoteUid === u.uid ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  maxLength={300}
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  className="h-8 w-40 rounded border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                                  placeholder={isFr ? 'Note...' : 'ملاحظة...'}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    void runUserAction(u.uid, () =>
                                      onUpdateUserNote(u.uid, noteDraft)
                                    );
                                    setEditingNoteUid(null);
                                  }}
                                  className="h-8 rounded bg-[#0b63ce] px-2 text-xs font-semibold text-white"
                                >
                                  {isFr ? 'OK' : 'حفظ'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNoteUid(u.uid);
                                  setNoteDraft(u.adminNote ?? '');
                                }}
                                className="text-start text-slate-500 hover:text-[#0b63ce] dark:text-slate-400"
                              >
                                {u.adminNote || (isFr ? 'Ajouter une note' : 'إضافة ملاحظة')}
                              </button>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {isSelf ? (
                              <span className="text-xs text-slate-400">
                                {isFr ? 'Compte administrateur principal' : 'حساب الإدارة الرئيسي'}
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {u.status !== 'active' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      runUserAction(u.uid, () =>
                                        onUpdateUserStatus(u.uid, 'active')
                                      )
                                    }
                                    className="inline-flex h-8 items-center gap-1 rounded-md bg-teal-600 px-2.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    {isFr ? 'Activer' : 'تفعيل'}
                                  </button>
                                )}

                                {u.status === 'active' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      runUserAction(u.uid, () =>
                                        onUpdateUserStatus(u.uid, 'suspended')
                                      )
                                    }
                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-amber-300 px-2.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/30"
                                  >
                                    <UserX className="h-3.5 w-3.5" />
                                    {isFr ? 'Suspendre' : 'إيقاف'}
                                  </button>
                                )}

                                {u.status === 'suspended' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      runUserAction(u.uid, () =>
                                        onUpdateUserStatus(u.uid, 'pending')
                                      )
                                    }
                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                                  >
                                    <Clock className="h-3.5 w-3.5" />
                                    {isFr ? 'En attente' : 'تعليق'}
                                  </button>
                                )}

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    runUserAction(u.uid, () => onDeleteUser(u.uid))
                                  }
                                  aria-label={isFr ? 'Supprimer l’utilisateur' : 'حذف حساب المستخدم'}
                                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Custom Codes */}
      {activeTab === 'codes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Chaque code ajouté ici apparaît instantanément pour tous les techniciens actifs.'
                : 'أي كود تضيفه هنا يظهر مباشرة لجميع الفنيين المفعّلين داخل دليل الأعطال والمخطط.'}
            </p>
            <button
              type="button"
              onClick={() => setShowCodeForm((v) => !v)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              <Plus className="h-4 w-4" />
              {isFr ? 'Ajouter un code' : 'إضافة كود عطل'}
            </button>
          </div>

          {showCodeForm && (
            <form
              onSubmit={handleAddCodeSubmit}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1724]"
            >
              <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-slate-100">
                {isFr ? 'Nouveau code erreur personnalisé' : 'كود عطل مخصص جديد'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Code *' : 'الكود *'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value)}
                    placeholder={isFr ? 'Ex. E9' : 'مثال: E9'}
                    className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900 ${
                      isFr ? 'text-left' : 'text-right'
                    }`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Marque' : 'الماركة'}
                  </label>
                  <select
                    value={cBrand}
                    onChange={(e) => setCBrand(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {BRANDS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {getBrandDisplayName(b, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Catégorie' : 'التصنيف'}
                  </label>
                  <select
                    value={cCategory}
                    onChange={(e) => setCCategory(e.target.value as FaultCategory)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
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
                    {isFr ? 'Gravité' : 'درجة الخطورة'}
                  </label>
                  <select
                    value={cSeverity}
                    onChange={(e) => setCSeverity(e.target.value as SeverityLevel)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="critical">{getSeverityLabel('critical', lang)}</option>
                    <option value="warning">{getSeverityLabel('warning', lang)}</option>
                    <option value="info">{getSeverityLabel('info', lang)}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Composant lié' : 'المكون المرتبط بالمخطط'}
                  </label>
                  <select
                    value={cComponent}
                    onChange={(e) => setCComponent(e.target.value as AcComponentId)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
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
                    {isFr ? 'Pièce courante' : 'القطعة الشائعة'}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cPart}
                    onChange={(e) => setCPart(e.target.value)}
                    placeholder={isFr ? 'Ex. Sonde refoulement 50kΩ' : 'مثال: حساس طرد 50kΩ'}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Titre de la panne *' : 'عنوان العطل *'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={cTitle}
                    onChange={(e) => setCTitle(e.target.value)}
                    placeholder={isFr ? 'Ex. Défaut sonde condenseur extérieur' : 'مثال: عطل حساس المكثف الخارجي'}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Description technique' : 'الشرح الفني'}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={cSummary}
                    onChange={(e) => setCSummary(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Causes (une par ligne)' : 'الأسباب المحتملة (كل سبب في سطر)'}
                  </label>
                  <textarea
                    rows={3}
                    value={cCauses}
                    onChange={(e) => setCCauses(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Étapes de contrôle (une par ligne)' : 'خطوات الفحص (كل خطوة في سطر)'}
                  </label>
                  <textarea
                    rows={3}
                    value={cSteps}
                    onChange={(e) => setCSteps(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Consigne de sécurité' : 'تنبيه السلامة'}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={cSafety}
                    onChange={(e) => setCSafety(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCodeForm(false)}
                  className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {isFr ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  disabled={savingCode}
                  className="h-9 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-60"
                >
                  {savingCode
                    ? isFr
                      ? 'Publication...'
                      : 'جاري النشر...'
                    : isFr
                    ? 'Publier le code'
                    : 'نشر الكود للفنيين'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            {customCodes.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Aucun code personnalisé ajouté. Tous les codes intégrés sont déjà disponibles.'
                  : 'لم يتم إضافة أكواد مخصصة بعد. جميع الأكواد الأساسية المدمجة متوفرة تلقائياً.'}
              </div>
            ) : (
              <table className="w-full text-start text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Code' : 'الكود'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Marque' : 'الماركة'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Titre' : 'العنوان'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Gravité' : 'الخطورة'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Suppr.' : 'حذف'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {customCodes.map((c) => (
                    <tr key={c.id}>
                      <td className="code-ltr px-4 py-3 font-bold text-[#0b63ce] dark:text-blue-400">
                        {c.code}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {getBrandDisplayName(BRAND_MAP[c.brandId], lang, c.brandId)}
                      </td>
                      <td className="px-4 py-3 font-medium">{c.title}</td>
                      <td className={`px-4 py-3 text-xs font-semibold ${SEVERITY_META[c.severity].textClass}`}>
                        {getSeverityLabel(c.severity, lang)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onDeleteCustomCode(c.id)}
                          aria-label={isFr ? 'Supprimer le code personnalisé' : 'حذف الكود المخصص'}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Team Logs */}
      {activeTab === 'logs' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
          {allServiceLogs.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              {isFr
                ? 'Aucune intervention enregistrée par les techniciens.'
                : 'لا توجد بلاغات صيانة مسجلة من الفنيين حتى الآن.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Date' : 'التاريخ'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Technicien' : 'الفني'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Client / Site' : 'العميل / الموقع'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Code & Diagnostic' : 'الكود والتشخيص'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Statut' : 'الحالة'}</th>
                    <th className="px-4 py-3 font-semibold">{isFr ? 'Suppr.' : 'حذف'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {allServiceLogs.map((log) => (
                    <tr key={log.id} className="align-top">
                      <td className="code-ltr whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                        {log.date}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-[#0b63ce] dark:text-blue-400">
                        {log.ownerUsername}
                      </td>
                      <td className="px-4 py-3 font-medium">{log.siteName}</td>
                      <td className="px-4 py-3">
                        <span className={`code-ltr font-bold ${isFr ? 'mr-2' : 'ml-2'}`}>
                          {log.code}
                        </span>
                        <span>{log.diagnosis}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">
                        {logStatusLabel(log.status)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onDeleteLog(log.id)}
                          aria-label={isFr ? 'Supprimer la fiche' : 'حذف السجل'}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Global Settings */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettingsSubmit}
          className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1724]"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFr ? 'Paramètres d’accès et d’inscription' : 'إعدادات الوصول والتسجيل'}
          </h2>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <input
              type="checkbox"
              checked={allowReg}
              onChange={(e) => setAllowReg(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#0b63ce]"
            />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isFr ? 'Autoriser les nouvelles inscriptions' : 'السماح بتسجيل فنيين جدد'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Désactivé, l’inscription par e-mail est suspendue pour les nouveaux utilisateurs.'
                  : 'عند التعطيل، تُغلق واجهة التسجيل مؤقتاً ولن يتمكن فنيون جدد من إرسال طلبات عضوية.'}
              </p>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <input
              type="checkbox"
              checked={maintMode}
              onChange={(e) => setMaintMode(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#0b63ce]"
            />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isFr ? 'Activer le mode maintenance' : 'تفعيل وضع الصيانة'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les techniciens sont temporairement bloqués pendant les mises à jour ; les administrateurs conservent l’accès.'
                  : 'يُمنع الفنيون مؤقتاً من الدخول أثناء التحديثات، بينما يبقى الأدمن قادراً على الدخول الكامل.'}
              </p>
            </div>
          </label>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isFr
                ? 'Message d’information global (affiché à la connexion et dans l’app)'
                : 'رسالة تنويه عامة (تظهر في صفحة الدخول وداخل التطبيق)'}
            </label>
            <textarea
              rows={3}
              maxLength={400}
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder={
                isFr
                  ? 'Ex. Nouveaux codes Carrier Inverter ajoutés...'
                  : 'مثال: تم إضافة أكواد أعطال كاريير إنفرتر الجديدة...'
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              {settingsSaved ? <Check className="h-4 w-4" /> : null}
              {settingsSaved
                ? isFr
                  ? 'Paramètres enregistrés'
                  : 'تم حفظ الإعدادات'
                : isFr
                ? 'Enregistrer'
                : 'حفظ الإعدادات'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
