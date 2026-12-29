import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  Clock,
  RefreshCw,
  Settings,
  Database,
  ClipboardList,
  Tag,
  X,
  Pencil,
  Image as ImageIcon,
  Gauge,
} from 'lucide-react';
import type {
  AcComponentId,
  Brand,
  ErrorCode,
  FaultCategory,
  PublicSettings,
  ServiceLogEntry,
  SeverityLevel,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';
import { AC_COMPONENTS, BRANDS, BRAND_MAP, CATEGORIES } from '../data/brands';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  getComponentLabel,
} from '../data/translations';
import {
  DEFAULT_APP_TAGLINE,
  DEFAULT_WEBSITE_HOST,
  PRESET_BANNER_IMAGES,
  isSafeMediaUrl,
} from '../utils/branding';

export interface CustomCodePayload {
  code: string;
  brandId: string;
  series?: string;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
}

interface AdminPanelProps {
  currentAdminUid: string;
  users: UserProfile[];
  usersError?: string | null;
  usersRefreshing?: boolean;
  onRefreshUsers?: () => Promise<void>;
  settings: PublicSettings;
  brands: Brand[];
  brandMap: Record<string, Brand>;
  customCodes: ErrorCode[];
  allServiceLogs: ServiceLogEntry[];
  onUpdateUserStatus: (uid: string, status: UserStatus) => Promise<void>;
  onUpdateUserRole: (uid: string, role: UserRole) => Promise<void>;
  onUpdateUserNote: (uid: string, note: string) => Promise<void>;
  onDeleteUser: (uid: string) => Promise<void>;
  onSaveSettings: (next: PublicSettings) => Promise<void>;
  onSaveBrand: (payload: {
    id?: string;
    nameAr: string;
    nameEn: string;
    origin: string;
    codeFormatHint: string;
    series: string[];
  }) => Promise<string | void>;
  onDeleteCustomBrand: (id: string) => Promise<void>;
  onAddCustomCode: (payload: CustomCodePayload) => Promise<void>;
  onUpdateCustomCode: (id: string, payload: CustomCodePayload) => Promise<void>;
  onDeleteCustomCode: (id: string) => Promise<void>;
  onUpdateLog: (
    id: string,
    patch: Partial<
      Pick<
        ServiceLogEntry,
        'date' | 'siteName' | 'brandId' | 'model' | 'code' | 'diagnosis' | 'actionTaken' | 'status' | 'technicianNote'
      >
    >
  ) => Promise<void>;
  onDeleteLog: (id: string) => Promise<void>;
}

type AdminTab = 'users' | 'brands' | 'codes' | 'logs' | 'settings';

export function AdminPanel({
  currentAdminUid,
  users,
  usersError = null,
  usersRefreshing = false,
  onRefreshUsers,
  settings,
  brands = BRANDS,
  brandMap = BRAND_MAP,
  customCodes,
  allServiceLogs,
  onUpdateUserStatus,
  onUpdateUserRole,
  onUpdateUserNote,
  onDeleteUser,
  onSaveSettings,
  onSaveBrand,
  onDeleteCustomBrand,
  onAddCustomCode,
  onUpdateCustomCode,
  onDeleteCustomCode,
  onUpdateLog,
  onDeleteLog,
}: AdminPanelProps) {
  const { lang, isAr, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [userFilter, setUserFilter] = useState<'all' | UserStatus>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [editingNoteUid, setEditingNoteUid] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Settings state (Access + Branding + Images + Units)
  const [allowReg, setAllowReg] = useState(settings.allowRegistration);
  const [maintMode, setMaintMode] = useState(settings.maintenanceMode);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [appName, setAppName] = useState(settings.appName ?? '');
  const [tagline, setTagline] = useState(settings.tagline ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(settings.websiteUrl ?? '');
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl ?? '');
  const [heroImageUrl, setHeroImageUrl] = useState(settings.heroImageUrl ?? '');
  const [pressureUnit, setPressureUnit] = useState<'bar' | 'psi'>(settings.pressureUnit ?? 'bar');
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>(settings.tempUnit ?? 'C');
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setAllowReg(settings.allowRegistration);
    setMaintMode(settings.maintenanceMode);
    setAnnouncement(settings.announcement);
    setAppName(settings.appName ?? '');
    setTagline(settings.tagline ?? '');
    setWebsiteUrl(settings.websiteUrl ?? '');
    setLogoUrl(settings.logoUrl ?? '');
    setHeroImageUrl(settings.heroImageUrl ?? '');
    setPressureUnit(settings.pressureUnit ?? 'bar');
    setTempUnit(settings.tempUnit ?? 'C');
  }, [settings]);

  // Custom Codes create/edit state
  const [showCodeForm, setShowCodeForm] = useState(false);
  const [editingCodeId, setEditingCodeId] = useState<string | null>(null);
  const [editingCodeSeverity, setEditingCodeSeverity] = useState<SeverityLevel>('warning');
  const [cCode, setCCode] = useState('');
  const [cBrand, setCBrand] = useState('lg');
  const [cSeries, setCSeries] = useState('');
  const [cCategory, setCCategory] = useState<FaultCategory>('sensors');
  const [cComponent, setCComponent] = useState<AcComponentId>('indoor_pcb');
  const [cTitle, setCTitle] = useState('');
  const [cSummary, setCSummary] = useState('');
  const [cCauses, setCCauses] = useState('');
  const [cSteps, setCSteps] = useState('');
  const [cSafety, setCSafety] = useState(
    t(
      'افصل التيار الكهربائي قبل الفحص.',
      'Couper l’alimentation avant tout contrôle.',
      'Disconnect power before inspecting.'
    )
  );
  const [cPart, setCPart] = useState('');
  const [savingCode, setSavingCode] = useState(false);

  // Brand & Series create/edit state
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [bNameAr, setBNameAr] = useState('');
  const [bNameEn, setBNameEn] = useState('');
  const [bOrigin, setBOrigin] = useState('');
  const [bHint, setBHint] = useState('');
  const [bSeriesInput, setBSeriesInput] = useState('');
  const [bSeriesList, setBSeriesList] = useState<string[]>([]);
  const [savingBrand, setSavingBrand] = useState(false);
  const [brandFeedback, setBrandFeedback] = useState<string | null>(null);
  const [newSeriesByBrand, setNewSeriesByBrand] = useState<Record<string, string>>({});
  const [busyBrandId, setBusyBrandId] = useState<string | null>(null);
  const [brandSearch, setBrandSearch] = useState('');

  // Team Logs edit state
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [lSiteName, setLSiteName] = useState('');
  const [lBrandId, setLBrandId] = useState('lg');
  const [lModel, setLModel] = useState('');
  const [lCode, setLCode] = useState('');
  const [lDiagnosis, setLDiagnosis] = useState('');
  const [lAction, setLAction] = useState('');
  const [lStatus, setLStatus] = useState<ServiceLogEntry['status']>('resolved');
  const [lNote, setLNote] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  const statusMeta = (status: UserStatus) => {
    if (status === 'pending') {
      return {
        text: t('بانتظار التفعيل', 'En attente', 'Pending'),
        cls: 'text-amber-700 dark:text-amber-400',
      };
    }
    if (status === 'active') {
      return {
        text: t('مفعّل', 'Actif', 'Active'),
        cls: 'text-teal-700 dark:text-teal-400',
      };
    }
    return {
      text: t('موقوف', 'Suspendu', 'Suspended'),
      cls: 'text-red-700 dark:text-red-400',
    };
  };

  const logStatusLabel = (s: ServiceLogEntry['status']) => {
    if (s === 'resolved') return t('تم الإصلاح', 'Résolu', 'Resolved');
    if (s === 'waiting_parts') return t('بانتظار قطع', 'Attente pièces', 'Waiting parts');
    return t('متابعة', 'Suivi', 'Follow-up');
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
    setSettingsError(null);
    const trimmedLogo = logoUrl.trim();
    const trimmedHero = heroImageUrl.trim();
    if (trimmedLogo && !isSafeMediaUrl(trimmedLogo)) {
      setSettingsError(
        t(
          'رابط الشعار غير صالح. استخدم رابطاً يبدأ بـ https:// أو /.',
          'URL du logo invalide. Utilisez une URL commençant par https:// ou /.',
          'Invalid logo URL. Use a URL starting with https:// or /.'
        )
      );
      return;
    }
    if (trimmedHero && !isSafeMediaUrl(trimmedHero)) {
      setSettingsError(
        t(
          'رابط صورة الواجهة غير صالح. استخدم رابطاً يبدأ بـ https:// أو /.',
          'URL de la bannière invalide. Utilisez une URL commençant par https:// ou /.',
          'Invalid banner image URL. Use a URL starting with https:// or /.'
        )
      );
      return;
    }

    await onSaveSettings({
      allowRegistration: allowReg,
      maintenanceMode: maintMode,
      announcement: announcement.trim(),
      appName: appName.trim().slice(0, 60),
      tagline: tagline.trim().slice(0, 80),
      websiteUrl: websiteUrl.trim().slice(0, 200),
      logoUrl: trimmedLogo.slice(0, 1000),
      heroImageUrl: trimmedHero.slice(0, 1000),
      pressureUnit,
      tempUnit,
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const handleAddSeriesChip = () => {
    const raw = bSeriesInput.trim();
    if (!raw) return;
    const parts = raw
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    setBSeriesList((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (next.length >= 30) break;
        if (!next.some((x) => x.toLowerCase() === p.toLowerCase())) {
          next.push(p.slice(0, 60));
        }
      }
      return next;
    });
    setBSeriesInput('');
  };

  const resetBrandForm = () => {
    setEditingBrandId(null);
    setBNameAr('');
    setBNameEn('');
    setBOrigin('');
    setBHint('');
    setBSeriesInput('');
    setBSeriesList([]);
  };

  const startEditBrand = (b: Brand) => {
    setEditingBrandId(b.id);
    setBNameAr(b.nameAr);
    setBNameEn(b.nameEn);
    setBOrigin(b.origin);
    setBHint(b.codeFormatHint);
    setBSeriesList([...(b.series ?? [])]);
    setBSeriesInput('');
    setBrandFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateBrandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ar = bNameAr.trim() || bNameEn.trim();
    const en = bNameEn.trim() || bNameAr.trim();
    if (!ar || !en) return;

    const pendingParts = bSeriesInput
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const mergedSeries = [...bSeriesList];
    for (const p of pendingParts) {
      if (mergedSeries.length >= 30) break;
      if (!mergedSeries.some((x) => x.toLowerCase() === p.toLowerCase())) {
        mergedSeries.push(p.slice(0, 60));
      }
    }

    setSavingBrand(true);
    setBrandFeedback(null);
    try {
      const savedId = await onSaveBrand({
        id: editingBrandId ?? undefined,
        nameAr: ar.slice(0, 60),
        nameEn: en.slice(0, 60),
        origin: bOrigin.trim().slice(0, 60),
        codeFormatHint: bHint.trim().slice(0, 100),
        series: mergedSeries,
      });
      if (savedId && !editingBrandId) {
        setCBrand(savedId);
      }
      const wasEditing = Boolean(editingBrandId);
      resetBrandForm();
      setBrandFeedback(
        wasEditing
          ? t(
              `تم تحديث الماركة «${ar}» بنجاح.`,
              `Marque « ${en} » mise à jour.`,
              `Brand “${en}” updated successfully.`
            )
          : t(
              `تم حفظ الماركة «${ar}» بنجاح.`,
              `Marque « ${en} » enregistrée avec succès.`,
              `Brand “${en}” saved successfully.`
            )
      );
      setTimeout(() => setBrandFeedback(null), 3000);
    } finally {
      setSavingBrand(false);
    }
  };

  const handleAddSeriesToBrand = async (brand: Brand) => {
    const val = (newSeriesByBrand[brand.id] ?? '').trim();
    if (!val) return;
    const current = brand.series ?? [];
    const additions = val
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nextSeries = [...current];
    for (const item of additions) {
      if (nextSeries.length >= 30) break;
      if (!nextSeries.some((x) => x.toLowerCase() === item.toLowerCase())) {
        nextSeries.push(item.slice(0, 60));
      }
    }
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        series: nextSeries,
      });
      setNewSeriesByBrand((prev) => ({ ...prev, [brand.id]: '' }));
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleRemoveSeriesFromBrand = async (brand: Brand, targetSeries: string) => {
    const nextSeries = (brand.series ?? []).filter((s) => s !== targetSeries);
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        series: nextSeries,
      });
    } finally {
      setBusyBrandId(null);
    }
  };

  const filteredBrands = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.nameAr.toLowerCase().includes(q) ||
        b.nameEn.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        (b.series ?? []).some((s) => s.toLowerCase().includes(q))
    );
  }, [brands, brandSearch]);

  const selectedCodeBrandSeries = useMemo(
    () => brandMap[cBrand]?.series ?? [],
    [brandMap, cBrand]
  );

  const resetCodeForm = () => {
    setEditingCodeId(null);
    setEditingCodeSeverity('warning');
    setCCode('');
    setCSeries('');
    setCTitle('');
    setCSummary('');
    setCCauses('');
    setCSteps('');
    setCPart('');
    setCSafety(
      t(
        'افصل التيار الكهربائي قبل الفحص.',
        'Couper l’alimentation avant tout contrôle.',
        'Disconnect power before inspecting.'
      )
    );
    setShowCodeForm(false);
  };

  const startEditCode = (c: ErrorCode) => {
    setEditingCodeId(c.id);
    setEditingCodeSeverity(c.severity ?? 'warning');
    setCCode(c.code);
    setCBrand(c.brandId);
    setCSeries(c.series ?? '');
    setCCategory(c.category);
    setCComponent(c.componentId);
    setCTitle(c.title);
    setCSummary(c.summary);
    setCCauses((c.causes ?? []).join('\n'));
    setCSteps((c.checkSteps ?? []).join('\n'));
    setCSafety(c.safetyNote ?? '');
    setCPart(c.commonPart ?? '');
    setShowCodeForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim() || !cTitle.trim()) return;
    setSavingCode(true);
    const payload: CustomCodePayload = {
      code: cCode.trim().toUpperCase(),
      brandId: cBrand,
      series: cSeries.trim() ? cSeries.trim().slice(0, 60) : undefined,
      category: cCategory,
      severity: editingCodeId ? editingCodeSeverity : 'warning',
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
        t(
          'افصل التيار الكهربائي قبل الفحص.',
          'Couper l’alimentation avant contrôle.',
          'Disconnect power before inspecting.'
        ),
      commonPart:
        cPart.trim() || t('حسب الفحص الميداني', 'Selon diagnostic terrain', 'Per field check'),
    };

    try {
      if (editingCodeId) {
        await onUpdateCustomCode(editingCodeId, payload);
      } else {
        await onAddCustomCode(payload);
      }
      resetCodeForm();
    } finally {
      setSavingCode(false);
    }
  };

  const startEditLog = (log: ServiceLogEntry) => {
    setEditingLogId(log.id);
    setLSiteName(log.siteName);
    setLBrandId(log.brandId);
    setLModel(log.model);
    setLCode(log.code === '—' ? '' : log.code);
    setLDiagnosis(log.diagnosis);
    setLAction(log.actionTaken);
    setLStatus(log.status);
    setLNote(log.technicianNote);
  };

  const handleSaveLogEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLogId || !lSiteName.trim() || !lDiagnosis.trim()) return;
    setSavingLog(true);
    try {
      await onUpdateLog(editingLogId, {
        siteName: lSiteName.trim(),
        brandId: lBrandId,
        model: lModel.trim(),
        code: lCode.trim() || '—',
        diagnosis: lDiagnosis.trim(),
        actionTaken: lAction.trim(),
        status: lStatus,
        technicianNote: lNote.trim(),
      });
      setEditingLogId(null);
    } finally {
      setSavingLog(false);
    }
  };

  const logoPreviewOk = logoUrl.trim() && isSafeMediaUrl(logoUrl.trim());
  const heroPreviewOk = heroImageUrl.trim() && isSafeMediaUrl(heroImageUrl.trim());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {t('لوحة إدارة النظام', 'Administration de la plateforme', 'Platform Administration')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t(
            'تحكم كامل في تفعيل الفنيين، وتعديل الماركات والأكواد والسجلات، وتخصيص الهوية والصور ووحدات القياس.',
            'Validation des comptes, édition des marques, codes et fiches, personnalisation du logo, des images et des unités (bar / psi).',
            'Manage technician accounts, edit brands, codes, and logs, and customize branding, images, and measurement units (bar / psi).'
          )}
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {[
          {
            label: t('إجمالي الحسابات', 'Total des comptes', 'Total accounts'),
            value: counts.total,
            accent: 'text-slate-900 dark:text-slate-100',
          },
          {
            label: t('بانتظار التفعيل', 'En attente', 'Pending'),
            value: counts.pending,
            accent: 'text-amber-700 dark:text-amber-400',
          },
          {
            label: t('فنيون مفعّلون', 'Techniciens actifs', 'Active technicians'),
            value: counts.active,
            accent: 'text-teal-700 dark:text-teal-400',
          },
          {
            label: t('سجلات الصيانة الكلية', 'Interventions totales', 'Total logs'),
            value: allServiceLogs.length,
            accent: 'text-[#0b63ce] dark:text-blue-400',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 sm:px-5 sm:py-4 dark:border-slate-800 dark:bg-[#0f1724]"
          >
            <div className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">
              {kpi.label}
            </div>
            <div className={`code-ltr mt-1 text-2xl font-bold sm:text-3xl ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-lg bg-slate-200/75 p-1 sm:inline-flex dark:bg-slate-800/80">
        {[
          {
            id: 'users' as AdminTab,
            label: t(
              `إدارة الفنيين (${counts.pending} جديد)`,
              `Techniciens (${counts.pending} nouveaux)`,
              `Technicians (${counts.pending} new)`
            ),
            icon: Shield,
          },
          {
            id: 'brands' as AdminTab,
            label: t(
              `الماركات والسلاسل (${brands.length})`,
              `Marques & Séries (${brands.length})`,
              `Brands & Series (${brands.length})`
            ),
            icon: Tag,
          },
          {
            id: 'codes' as AdminTab,
            label: t(
              `الأكواد المخصصة (${customCodes.length})`,
              `Codes personnalisés (${customCodes.length})`,
              `Custom Codes (${customCodes.length})`
            ),
            icon: Database,
          },
          {
            id: 'logs' as AdminTab,
            label: t(
              `سجلات الفريق (${allServiceLogs.length})`,
              `Interventions (${allServiceLogs.length})`,
              `Service Logs (${allServiceLogs.length})`
            ),
            icon: ClipboardList,
          },
          {
            id: 'settings' as AdminTab,
            label: t('الهوية والإعدادات', 'Branding & Paramètres', 'Branding & Settings'),
            icon: Settings,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  {
                    id: 'all',
                    label: t(
                      `الكل (${counts.total})`,
                      `Tous (${counts.total})`,
                      `All (${counts.total})`
                    ),
                  },
                  {
                    id: 'pending',
                    label: t(
                      `بانتظار التفعيل (${counts.pending})`,
                      `En attente (${counts.pending})`,
                      `Pending (${counts.pending})`
                    ),
                  },
                  {
                    id: 'active',
                    label: t(
                      `مفعّلون (${counts.active})`,
                      `Actifs (${counts.active})`,
                      `Active (${counts.active})`
                    ),
                  },
                  {
                    id: 'suspended',
                    label: t(
                      `موقوفون (${counts.suspended})`,
                      `Suspendus (${counts.suspended})`,
                      `Suspended (${counts.suspended})`
                    ),
                  },
                ] as const
              ).map((f) => (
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

            {onRefreshUsers && (
              <button
                type="button"
                onClick={onRefreshUsers}
                disabled={usersRefreshing}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${usersRefreshing ? 'animate-spin' : ''}`} />
                {t('تحديث الطلبات', 'Actualiser', 'Refresh')}
              </button>
            )}
          </div>

          {usersError && (
            <div className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs leading-relaxed text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {usersError}
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            {filteredUsers.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {t(
                  'لا يوجد حسابات ضمن هذا التصنيف حالياً.',
                  'Aucun compte dans cette catégorie.',
                  'No accounts in this category.'
                )}
              </div>
            ) : (
              <>
                {/* Mobile User Cards */}
                <div className="divide-y divide-slate-200 md:hidden dark:divide-slate-800">
                  {filteredUsers.map((u) => {
                    const st = statusMeta(u.status);
                    const isSelf = u.uid === currentAdminUid;
                    const isBusy = busyUid === u.uid;

                    return (
                      <div key={u.uid} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-slate-100">
                              {u.username}
                              {isSelf && (
                                <span
                                  className={`text-xs font-normal text-slate-400 ${
                                    isAr ? 'mr-1.5' : 'ml-1.5'
                                  }`}
                                >
                                  {t('(أنت)', '(vous)', '(you)')}
                                </span>
                              )}
                            </div>
                            <div
                              className={`code-ltr truncate text-xs text-slate-500 dark:text-slate-400 ${
                                isAr ? 'text-right' : 'text-left'
                              }`}
                            >
                              {u.email}
                            </div>
                          </div>
                          <span className={`shrink-0 text-xs font-bold ${st.cls}`}>{st.text}</span>
                        </div>

                        {!isSelf && (
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              disabled={isBusy}
                              value={u.role}
                              onChange={(e) =>
                                runUserAction(u.uid, () =>
                                  onUpdateUserRole(u.uid, e.target.value as UserRole)
                                )
                              }
                              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              <option value="technician">
                                {t('فني', 'Technicien', 'Technician')}
                              </option>
                              <option value="admin">{t('أدمن', 'Admin', 'Admin')}</option>
                            </select>

                            {u.status !== 'active' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  runUserAction(u.uid, () => onUpdateUserStatus(u.uid, 'active'))
                                }
                                className="inline-flex h-9 items-center gap-1 rounded-lg bg-teal-600 px-3 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                {t('تفعيل', 'Activer', 'Activate')}
                              </button>
                            )}

                            {u.status === 'active' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  runUserAction(u.uid, () => onUpdateUserStatus(u.uid, 'suspended'))
                                }
                                className="inline-flex h-9 items-center gap-1 rounded-lg border border-amber-300 px-3 text-xs font-semibold text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/30"
                              >
                                <UserX className="h-3.5 w-3.5" />
                                {t('إيقاف', 'Suspendre', 'Suspend')}
                              </button>
                            )}

                            {u.status === 'suspended' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  runUserAction(u.uid, () => onUpdateUserStatus(u.uid, 'pending'))
                                }
                                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                              >
                                <Clock className="h-3.5 w-3.5" />
                                {t('تعليق', 'En attente', 'Pending')}
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => runUserAction(u.uid, () => onDeleteUser(u.uid))}
                              aria-label={t(
                                'حذف حساب المستخدم',
                                'Supprimer l’utilisateur',
                                'Delete user'
                              )}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}

                        <div className="text-xs">
                          {editingNoteUid === u.uid ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                maxLength={300}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                className="h-9 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                                placeholder={t('ملاحظة...', 'Note...', 'Note...')}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  void runUserAction(u.uid, () =>
                                    onUpdateUserNote(u.uid, noteDraft)
                                  );
                                  setEditingNoteUid(null);
                                }}
                                className="h-9 rounded-lg bg-[#0b63ce] px-3 text-xs font-semibold text-white"
                              >
                                {t('حفظ', 'OK', 'Save')}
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
                              {u.adminNote ||
                                t('إضافة ملاحظة...', 'Ajouter une note...', 'Add note...')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-start text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">
                          {t('المستخدم / البريد', 'Utilisateur / E-mail', 'User / Email')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('الحالة', 'Statut', 'Status')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('الصلاحية', 'Rôle', 'Role')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('ملاحظة الإدارة', 'Note admin', 'Admin note')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('إجراءات التفعيل', 'Actions', 'Actions')}
                        </th>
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
                                  <span
                                    className={`text-xs font-normal text-slate-400 ${
                                      isAr ? 'mr-1.5' : 'ml-1.5'
                                    }`}
                                  >
                                    {t('(أنت)', '(vous)', '(you)')}
                                  </span>
                                )}
                              </div>
                              <div
                                className={`code-ltr text-xs text-slate-500 dark:text-slate-400 ${
                                  isAr ? 'text-right' : 'text-left'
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
                                  {t('أدمن', 'Admin', 'Admin')}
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
                                  <option value="technician">
                                    {t('فني', 'Technicien', 'Technician')}
                                  </option>
                                  <option value="admin">{t('أدمن', 'Admin', 'Admin')}</option>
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
                                    placeholder={t('ملاحظة...', 'Note...', 'Note...')}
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
                                    {t('حفظ', 'OK', 'Save')}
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
                                  {u.adminNote ||
                                    t('إضافة ملاحظة', 'Ajouter une note', 'Add note')}
                                </button>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              {isSelf ? (
                                <span className="text-xs text-slate-400">
                                  {t(
                                    'حساب الإدارة الرئيسي',
                                    'Compte administrateur principal',
                                    'Primary admin account'
                                  )}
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
                                      {t('تفعيل', 'Activer', 'Activate')}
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
                                      {t('إيقاف', 'Suspendre', 'Suspend')}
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
                                      {t('تعليق', 'En attente', 'Pending')}
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      runUserAction(u.uid, () => onDeleteUser(u.uid))
                                    }
                                    aria-label={t(
                                      'حذف حساب المستخدم',
                                      'Supprimer l’utilisateur',
                                      'Delete user'
                                    )}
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
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Brands & Series */}
      {activeTab === 'brands' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateBrandSubmit}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1724]"
          >
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {editingBrandId
                    ? t(
                        `تعديل الماركة: ${bNameAr || bNameEn}`,
                        `Modifier la marque : ${bNameEn || bNameAr}`,
                        `Edit brand: ${bNameEn || bNameAr}`
                      )
                    : t(
                        'إضافة ماركة جديدة مع السلاسل (Marque / Série)',
                        'Ajouter une nouvelle marque et ses séries',
                        'Add a new brand and its series'
                      )}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'مثال: الماركة «كوندور / Condor» — السلسلة «ألفا / Alpha» (تظهر فوراً لجميع الفنيين).',
                    'Exemple : Marque « Condor » — Série « Alpha » (accessible immédiatement à tous les techniciens).',
                    'Example: Brand “Condor” — Series “Alpha” (immediately visible to all technicians).'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {editingBrandId ? (
                  <button
                    type="button"
                    onClick={resetBrandForm}
                    className="h-8 shrink-0 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {t('إلغاء التعديل', 'Annuler', 'Cancel edit')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setBNameAr('كوندور');
                      setBNameEn('Condor');
                      setBOrigin(t('الجزائر', 'Algérie', 'Algeria'));
                      setBHint('E1 – E9 / F1 – F4');
                      setBSeriesList((prev) =>
                        prev.length > 0 ? prev : [t('ألفا (Alpha)', 'Alpha', 'Alpha')]
                      );
                    }}
                    className="h-8 shrink-0 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {t('تعبئة مثال: كوندور / ألفا', 'Exemple : Condor / Alpha', 'Fill example: Condor / Alpha')}
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t(
                    'اسم الماركة بالعربية *',
                    'Marque (Français / Latin) *',
                    'Brand name (English / Latin) *'
                  )}
                </label>
                <input
                  type="text"
                  required={!bNameEn.trim()}
                  maxLength={60}
                  value={isAr ? bNameAr : bNameEn}
                  onChange={(e) => (isAr ? setBNameAr(e.target.value) : setBNameEn(e.target.value))}
                  placeholder={t('مثال: كوندور', 'Ex. Condor', 'e.g. Condor')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t(
                    'اسم الماركة باللاتينية',
                    'Nom en arabe (optionnel)',
                    'Arabic name (optional)'
                  )}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={isAr ? bNameEn : bNameAr}
                  onChange={(e) => (isAr ? setBNameEn(e.target.value) : setBNameAr(e.target.value))}
                  placeholder={t('Ex. Condor', 'Ex. كوندور', 'e.g. كوندور')}
                  className={`h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900 ${
                    isAr ? 'code-ltr text-left' : 'text-right'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('بلد المنشأ', 'Pays d’origine', 'Country of origin')}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={bOrigin}
                  onChange={(e) => setBOrigin(e.target.value)}
                  placeholder={t('مثال: الجزائر', 'Ex. Algérie', 'e.g. Algeria')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('صيغة الأكواد الشائعة', 'Format des codes', 'Code format hint')}
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={bHint}
                  onChange={(e) => setBHint(e.target.value)}
                  placeholder="E1 – E9 / F1 – F4"
                  className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900 ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t(
                  'السلاسل (Série) — مثال: ألفا، Alpha، Tropical، Platinium',
                  'Séries (Série) — ex. Alpha, Tropical, Inverter Pro',
                  'Series — e.g. Alpha, Tropical, Inverter Pro'
                )}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  maxLength={180}
                  value={bSeriesInput}
                  onChange={(e) => setBSeriesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSeriesChip();
                    }
                  }}
                  placeholder={t(
                    'اكتب اسم السلسلة ثم اضغط إضافة (يمكن الفصل بفاصلة)...',
                    'Saisir une série (ou séparer par des virgules)...',
                    'Enter series name (comma-separated)...'
                  )}
                  className="h-10 min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddSeriesChip}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Plus className="h-4 w-4" />
                  {t('إضافة السلسلة', 'Ajouter la série', 'Add series')}
                </button>
              </div>

              {bSeriesList.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {bSeriesList.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#0b63ce]/25 bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#0b63ce] dark:border-blue-500/30 dark:bg-blue-950/40 dark:text-blue-300"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() =>
                          setBSeriesList((prev) => prev.filter((item) => item !== s))
                        }
                        aria-label={t(`إزالة ${s}`, `Retirer ${s}`, `Remove ${s}`)}
                        className="hover:text-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {brandFeedback ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" />
                    {brandFeedback}
                  </span>
                ) : null}
              </div>
              <button
                type="submit"
                disabled={savingBrand || (!bNameAr.trim() && !bNameEn.trim())}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-60"
              >
                {editingBrandId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {savingBrand
                  ? t('جاري الحفظ...', 'Enregistrement...', 'Saving...')
                  : editingBrandId
                  ? t('حفظ تعديلات الماركة', 'Mettre à jour la marque', 'Update brand')
                  : t('حفظ الماركة والسلاسل', 'Enregistrer la marque', 'Save brand')}
              </button>
            </div>
          </form>

          {/* Existing brands & series manager */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t(
                  `الماركات والسلاسل الحالية (${brands.length})`,
                  `Marques enregistrées (${brands.length})`,
                  `Registered brands (${brands.length})`
                )}
              </h3>
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder={t(
                  'بحث في الماركات والسلاسل...',
                  'Filtrer les marques...',
                  'Filter brands...'
                )}
                className="h-8 w-56 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredBrands.map((b) => {
                const isBusy = busyBrandId === b.id;
                const seriesList = b.series ?? [];
                return (
                  <div
                    key={b.id}
                    className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {isAr ? `${b.nameAr} — ${b.nameEn}` : getBrandDisplayName(b, lang)}
                        </span>
                        {b.isCustom && (
                          <span className="rounded bg-[#eff6ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#0b63ce] dark:bg-blue-950/50 dark:text-blue-300">
                            {t('مضافة', 'Ajoutée', 'Custom')}
                          </span>
                        )}
                        {b.origin && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            · {b.origin}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {seriesList.length === 0 ? (
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            {t(
                              'لا توجد سلاسل مسجلة بعد',
                              'Aucune série ajoutée',
                              'No series added yet'
                            )}
                          </span>
                        ) : (
                          seriesList.map((s) => (
                            <span
                              key={s}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              {s}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleRemoveSeriesFromBrand(b, s)}
                                aria-label={t(
                                  `حذف السلسلة ${s}`,
                                  `Supprimer la série ${s}`,
                                  `Remove series ${s}`
                                )}
                                className="text-slate-400 hover:text-red-600 disabled:opacity-40"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        maxLength={60}
                        value={newSeriesByBrand[b.id] ?? ''}
                        onChange={(e) =>
                          setNewSeriesByBrand((prev) => ({ ...prev, [b.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleAddSeriesToBrand(b);
                          }
                        }}
                        placeholder={t('سلسلة جديدة...', 'Nouvelle série...', 'New series...')}
                        className="h-8 w-36 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        disabled={isBusy || !(newSeriesByBrand[b.id] ?? '').trim()}
                        onClick={() => void handleAddSeriesToBrand(b)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0b63ce] hover:bg-blue-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {t('إضافة', 'Ajouter', 'Add')}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEditBrand(b)}
                        aria-label={t('تعديل الماركة', 'Modifier la marque', 'Edit brand')}
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/30 dark:hover:text-blue-400"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {b.isCustom && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void onDeleteCustomBrand(b.id)}
                          aria-label={t('حذف الماركة', 'Supprimer la marque', 'Delete brand')}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Custom Codes (simplified, no severity labels) */}
      {activeTab === 'codes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(
                'أي كود تضيفه أو تعدّله هنا يظهر مباشرة لجميع الفنيين داخل الدليل والمخطط.',
                'Chaque code ajouté ou modifié ici apparaît instantanément pour tous les techniciens.',
                'Any code added or edited here appears immediately for all technicians.'
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                if (showCodeForm && editingCodeId) {
                  resetCodeForm();
                } else {
                  setEditingCodeId(null);
                  setShowCodeForm((v) => !v);
                }
              }}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              <Plus className="h-4 w-4" />
              {t('إضافة كود عطل', 'Ajouter un code', 'Add error code')}
            </button>
          </div>

          {showCodeForm && (
            <form
              onSubmit={handleCodeSubmit}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1724]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {editingCodeId
                    ? t('تعديل كود العطل', 'Modifier le code erreur', 'Edit custom code')
                    : t('كود عطل مخصص جديد', 'Nouveau code erreur personnalisé', 'New custom error code')}
                </h2>
                <button
                  type="button"
                  onClick={resetCodeForm}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('الكود *', 'Code *', 'Code *')}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value)}
                    placeholder={t('مثال: E9', 'Ex. E9', 'e.g. E9')}
                    className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900 ${
                      isAr ? 'text-right' : 'text-left'
                    }`}
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t('الماركة', 'Marque', 'Brand')}
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveTab('brands')}
                      className="text-[11px] font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
                    >
                      {t('+ ماركة جديدة', '+ Nouvelle marque', '+ New brand')}
                    </button>
                  </div>
                  <select
                    value={cBrand}
                    onChange={(e) => {
                      setCBrand(e.target.value);
                      setCSeries('');
                    }}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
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
                    {t('السلسلة / Série (اختياري)', 'Série (optionnel)', 'Series (optional)')}
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    list="admin-code-series-options"
                    value={cSeries}
                    onChange={(e) => setCSeries(e.target.value)}
                    placeholder={t('مثال: ألفا / Alpha', 'Ex. Alpha', 'e.g. Alpha')}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  {selectedCodeBrandSeries.length > 0 && (
                    <datalist id="admin-code-series-options">
                      {selectedCodeBrandSeries.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('الفئة', 'Catégorie', 'Category')}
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
                    {t('المكون المرتبط بالمخطط', 'Composant lié', 'Related component')}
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
                    {t('القطعة الشائعة', 'Pièce courante', 'Common part')}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cPart}
                    onChange={(e) => setCPart(e.target.value)}
                    placeholder={t('مثال: حساس طرد 50kΩ', 'Ex. Sonde refoulement 50kΩ', 'e.g. 50kΩ discharge sensor')}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('عنوان العطل *', 'Titre de la panne *', 'Fault title *')}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={cTitle}
                    onChange={(e) => setCTitle(e.target.value)}
                    placeholder={t(
                      'مثال: عطل حساس المكثف الخارجي',
                      'Ex. Défaut sonde condenseur extérieur',
                      'e.g. Outdoor condenser sensor fault'
                    )}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('الشرح الفني', 'Description technique', 'Technical summary')}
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
                    {t('الأسباب المحتملة (سطر لكل سبب)', 'Causes (une par ligne)', 'Causes (one per line)')}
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
                    {t('خطوات الفحص (سطر لكل خطوة)', 'Étapes de contrôle (une par ligne)', 'Check steps (one per line)')}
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
                    {t('تنبيه السلامة', 'Consigne de sécurité', 'Safety note')}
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
                  onClick={resetCodeForm}
                  className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {t('إلغاء', 'Annuler', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingCode}
                  className="h-9 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-60"
                >
                  {savingCode
                    ? t('جاري الحفظ...', 'Enregistrement...', 'Saving...')
                    : editingCodeId
                    ? t('حفظ التعديلات', 'Mettre à jour le code', 'Update code')
                    : t('نشر الكود للفنيين', 'Publier le code', 'Publish code')}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            {customCodes.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {t(
                  'لم يتم إضافة أكواد مخصصة بعد. جميع الأكواد الأساسية المدمجة متوفرة تلقائياً.',
                  'Aucun code personnalisé ajouté. Tous les codes intégrés sont déjà disponibles.',
                  'No custom codes added yet. All built-in codes are already available.'
                )}
              </div>
            ) : (
              <>
                {/* Mobile Custom Codes Cards */}
                <div className="divide-y divide-slate-200 md:hidden dark:divide-slate-800">
                  {customCodes.map((c) => (
                    <div key={c.id} className="flex items-start justify-between gap-3 p-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="code-ltr rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-sm font-bold text-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400">
                            {c.code}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {c.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>{getBrandDisplayName(brandMap[c.brandId], lang, c.brandId)}</span>
                          {c.series && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                {c.series}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditCode(c)}
                          aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/30"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomCode(c.id)}
                          aria-label={t('حذف الكود المخصص', 'Supprimer le code personnalisé', 'Delete custom code')}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-start text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t('الكود', 'Code', 'Code')}</th>
                        <th className="px-4 py-3 font-semibold">{t('الماركة', 'Marque', 'Brand')}</th>
                        <th className="px-4 py-3 font-semibold">{t('العنوان', 'Titre', 'Title')}</th>
                        <th className="px-4 py-3 font-semibold">{t('إجراءات', 'Actions', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {customCodes.map((c) => (
                        <tr key={c.id}>
                          <td className="code-ltr px-4 py-3 font-bold text-[#0b63ce] dark:text-blue-400">
                            {c.code}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="font-medium text-slate-800 dark:text-slate-200">
                              {getBrandDisplayName(brandMap[c.brandId], lang, c.brandId)}
                            </div>
                            {c.series && (
                              <div className="text-[11px] text-[#0b63ce] dark:text-blue-400">
                                {c.series}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 font-medium">{c.title}</td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => startEditCode(c)}
                                aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-blue-50 hover:text-[#0b63ce] dark:hover:bg-blue-950/30"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteCustomCode(c.id)}
                                aria-label={t('حذف الكود المخصص', 'Supprimer le code personnalisé', 'Delete custom code')}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Team Logs (with inline edit & status change) */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          {editingLogId && (
            <form
              onSubmit={handleSaveLogEdit}
              className="rounded-xl border border-[#0b63ce]/30 bg-white p-5 dark:border-blue-800 dark:bg-[#0f1724]"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t('تعديل سجل الصيانة', 'Modifier la fiche', 'Edit service log')}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingLogId(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  required
                  value={lSiteName}
                  onChange={(e) => setLSiteName(e.target.value)}
                  placeholder={t('الموقع / العميل', 'Client / Site', 'Client / Site')}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <select
                  value={lBrandId}
                  onChange={(e) => setLBrandId(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isAr ? `${b.nameAr} (${b.nameEn})` : getBrandDisplayName(b, lang)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={lCode}
                  onChange={(e) => setLCode(e.target.value)}
                  placeholder={t('الكود', 'Code', 'Code')}
                  className={`code-ltr h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                />
                <input
                  type="text"
                  value={lModel}
                  onChange={(e) => setLModel(e.target.value)}
                  placeholder={t('الموديل', 'Modèle', 'Model')}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <select
                  value={lStatus}
                  onChange={(e) => setLStatus(e.target.value as ServiceLogEntry['status'])}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="resolved">{logStatusLabel('resolved')}</option>
                  <option value="waiting_parts">{logStatusLabel('waiting_parts')}</option>
                  <option value="follow_up">{logStatusLabel('follow_up')}</option>
                </select>
                <input
                  type="text"
                  value={lAction}
                  onChange={(e) => setLAction(e.target.value)}
                  placeholder={t('الإجراء', 'Action', 'Action')}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  type="text"
                  required
                  value={lDiagnosis}
                  onChange={(e) => setLDiagnosis(e.target.value)}
                  placeholder={t('التشخيص', 'Diagnostic', 'Diagnosis')}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={lNote}
                  onChange={(e) => setLNote(e.target.value)}
                  placeholder={t('ملاحظة', 'Note', 'Note')}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingLogId(null)}
                  className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {t('إلغاء', 'Annuler', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingLog}
                  className="h-8 rounded-lg bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-60"
                >
                  {savingLog
                    ? t('جاري الحفظ...', 'Enregistrement...', 'Saving...')
                    : t('حفظ التعديلات', 'Mettre à jour', 'Save changes')}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            {allServiceLogs.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {t(
                  'لا توجد بلاغات صيانة مسجلة حتى الآن.',
                  'Aucune intervention enregistrée.',
                  'No service logs recorded yet.'
                )}
              </div>
            ) : (
              <>
                {/* Mobile Team Log Cards */}
                <div className="divide-y divide-slate-200 md:hidden dark:divide-slate-800">
                  {allServiceLogs.map((log) => (
                    <div key={log.id} className="space-y-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="code-ltr text-slate-500 dark:text-slate-400">
                              {log.date}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="font-semibold text-[#0b63ce] dark:text-blue-400">
                              {log.ownerUsername}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {log.siteName}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditLog(log)}
                            aria-label={t('تعديل السجل', 'Modifier la fiche', 'Edit entry')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLog(log.id)}
                            aria-label={t('حذف السجل', 'Supprimer la fiche', 'Delete entry')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <span className="code-ltr rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
                          {log.code}
                        </span>
                        <span>{log.diagnosis}</span>
                      </div>
                      <select
                        value={log.status}
                        onChange={(e) =>
                          void onUpdateLog(log.id, {
                            status: e.target.value as ServiceLogEntry['status'],
                          })
                        }
                        className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="resolved">{logStatusLabel('resolved')}</option>
                        <option value="waiting_parts">{logStatusLabel('waiting_parts')}</option>
                        <option value="follow_up">{logStatusLabel('follow_up')}</option>
                      </select>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-start text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t('التاريخ', 'Date', 'Date')}</th>
                        <th className="px-4 py-3 font-semibold">
                          {t('المسؤول', 'Auteur', 'Author')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('العميل / الموقع', 'Client / Site', 'Client / Site')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('الكود والتشخيص', 'Code & Diagnostic', 'Code & Diagnosis')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('الحالة', 'Statut', 'Status')}
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          {t('إجراءات', 'Actions', 'Actions')}
                        </th>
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
                            <span className={`code-ltr font-bold ${isAr ? 'ml-2' : 'mr-2'}`}>
                              {log.code}
                            </span>
                            <span>{log.diagnosis}</span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <select
                              value={log.status}
                              onChange={(e) =>
                                void onUpdateLog(log.id, {
                                  status: e.target.value as ServiceLogEntry['status'],
                                })
                              }
                              className="rounded-md border border-slate-200 bg-transparent px-2 py-1 text-xs font-semibold dark:border-slate-700"
                            >
                              <option value="resolved">{logStatusLabel('resolved')}</option>
                              <option value="waiting_parts">{logStatusLabel('waiting_parts')}</option>
                              <option value="follow_up">{logStatusLabel('follow_up')}</option>
                            </select>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => startEditLog(log)}
                                aria-label={t('تعديل السجل', 'Modifier la fiche', 'Edit entry')}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-blue-50 hover:text-[#0b63ce]"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteLog(log.id)}
                                aria-label={t('حذف السجل', 'Supprimer la fiche', 'Delete entry')}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: Branding, Images, Units & Access Settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettingsSubmit} className="max-w-3xl space-y-6">
          {/* Section 1: Branding & Images */}
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0f1724]">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <ImageIcon className="h-4 w-4 text-[#0b63ce] dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t('الهوية والشعار والصور', 'Identité, logo & images', 'Branding, logo & images')}
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('اسم التطبيق', 'Nom de l’application', 'App name')}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder={t('تشخيص', 'Tashkhees', 'Tashkhees')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('اسم الشركة / الشعار النصي', 'Nom de la société / Tagline', 'Company / Tagline')}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder={DEFAULT_APP_TAGLINE}
                  className="code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('رابط الموقع الإلكتروني', 'Site web', 'Website URL')}
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder={DEFAULT_WEBSITE_HOST}
                  className="code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('رابط صورة الشعار (Logo URL)', 'URL du logo (image)', 'Logo image URL')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={1000}
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="code-ltr h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="h-10 shrink-0 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      {t('مسح', 'Effacer', 'Clear')}
                    </button>
                  )}
                </div>
                {logoPreviewOk && (
                  <div className="mt-2 flex items-center gap-3">
                    <img
                      src={logoUrl.trim()}
                      alt="Logo preview"
                      className="h-12 w-12 rounded-lg border border-slate-200 bg-white object-cover dark:border-slate-700"
                    />
                    <span className="text-xs text-slate-500">
                      {t('معاينة الشعار الحالي', 'Aperçu du logo', 'Logo preview')}
                    </span>
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t(
                    'رابط صورة الواجهة والمخطط (Banner / Diagram URL)',
                    'URL de l’image principale (bannière & schéma)',
                    'Hero / Diagram image URL'
                  )}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={1000}
                    value={heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="/src/assets/images/..."
                    className="code-ltr h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  {heroImageUrl && (
                    <button
                      type="button"
                      onClick={() => setHeroImageUrl('')}
                      className="h-10 shrink-0 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      {t('افتراضي', 'Défaut', 'Default')}
                    </button>
                  )}
                </div>

                {/* Preset image shortcuts */}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {PRESET_BANNER_IMAGES.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setHeroImageUrl(preset.url)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        heroImageUrl === preset.url
                          ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {t(preset.labelAr, preset.labelFr, preset.labelEn)}
                    </button>
                  ))}
                </div>

                {heroPreviewOk && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <img
                      src={heroImageUrl.trim()}
                      alt="Banner preview"
                      className="h-32 w-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Measurement Units */}
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0f1724]">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <Gauge className="h-4 w-4 text-[#0b63ce] dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t('وحدات القياس الافتراضية', 'Unités de mesure par défaut', 'Default measurement units')}
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('وحدة الضغط (Gaz / الفريون)', 'Unité de pression', 'Pressure unit')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['bar', 'psi'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setPressureUnit(u)}
                      className={`h-10 rounded-lg border text-sm font-bold transition-colors ${
                        pressureUnit === u
                          ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {u}
                      {u === 'bar' && (
                        <span className="ms-1 text-[10px] font-normal opacity-80">
                          {t('(الافتراضي)', '(défaut)', '(default)')}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('وحدة الحرارة', 'Unité de température', 'Temperature unit')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['C', 'F'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setTempUnit(u)}
                      className={`h-10 rounded-lg border text-sm font-bold transition-colors ${
                        tempUnit === u
                          ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      °{u}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Access & Announcement */}
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0f1724]">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-slate-100">
              {t('إعدادات الوصول والتسجيل', 'Paramètres d’accès et d’inscription', 'Access & registration settings')}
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
                  {t(
                    'السماح بتسجيل فنيين جدد',
                    'Autoriser les nouvelles inscriptions',
                    'Allow new registrations'
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'عند التعطيل، تُغلق واجهة التسجيل بالبريد الإلكتروني مؤقتاً.',
                    'Désactivé, l’inscription par e-mail est suspendue.',
                    'When disabled, email registration is temporarily closed.'
                  )}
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
                  {t('تفعيل وضع الصيانة', 'Activer le mode maintenance', 'Enable maintenance mode')}
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'يُمنع الفنيون مؤقتاً من الدخول أثناء التحديثات، بينما يبقى الأدمن قادراً على الدخول الكامل.',
                    'Les techniciens sont bloqués pendant les mises à jour ; les administrateurs conservent l’accès.',
                    'Technicians are paused during updates while admins retain full access.'
                  )}
                </p>
              </div>
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t(
                  'رسالة تنويه عامة (تظهر في صفحة الدخول وداخل التطبيق)',
                  'Message d’information global (affiché à la connexion et dans l’app)',
                  'Global announcement banner (shown on sign-in and inside the app)'
                )}
              </label>
              <textarea
                rows={3}
                maxLength={400}
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                placeholder={t(
                  'مثال: تم إضافة أكواد أعطال كاريير إنفرتر الجديدة...',
                  'Ex. Nouveaux codes Carrier Inverter ajoutés...',
                  'e.g. New Carrier Inverter error codes added...'
                )}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </section>

          {settingsError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {settingsError}
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b63ce] px-6 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              {settingsSaved ? <Check className="h-4 w-4" /> : null}
              {settingsSaved
                ? t('تم حفظ الإعدادات بنجاح', 'Paramètres enregistrés', 'Settings saved')
                : t('حفظ جميع الإعدادات', 'Enregistrer', 'Save settings')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
