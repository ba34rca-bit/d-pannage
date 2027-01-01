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
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  AcComponentId,
  Brand,
  ErrorCode,
  FaultCategory,
  PublicSettings,
  ServiceLogEntry,
  SeverityLevel,
  SystemType,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';
import { BRANDS, BRAND_MAP, CATEGORIES, CATEGORY_MAP } from '../data/brands';
import { getLocalizedErrorCode } from '../data/errorCodesFr';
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
  getSafeSeriesLogoUrl,
  getSeriesModels,
  isSafeMediaUrl,
  normalizeSeriesKey,
  sanitizeModelList,
  sanitizeSeriesLogos,
  sanitizeSeriesModels,
} from '../utils/branding';
import { BrandLogo, SeriesLogo, getSystemTypeLabel } from './BrandBrowserBar';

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
  hiddenBuiltInBrands: Brand[];
  brandMap: Record<string, Brand>;
  allCodes: ErrorCode[];
  hiddenBuiltInCodes: ErrorCode[];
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
    systemType?: SystemType;
    series: string[];
    logoUrl?: string;
    seriesLogos?: Record<string, string>;
    models?: string[];
    seriesModels?: Record<string, string[]>;
  }) => Promise<string | void>;
  onDeleteBrand: (brand: Brand) => Promise<void>;
  onRestoreBrand: (brandId: string) => Promise<void>;
  overriddenBuiltInBrandIds?: Set<string>;
  onResetBrandDefaults?: (brandId: string) => Promise<void>;
  onOpenCreateCode: (preset?: { brandId?: string; category?: FaultCategory }) => void;
  onOpenEditCode: (code: ErrorCode) => void;
  onDeleteAnyCode: (code: ErrorCode) => Promise<void>;
  onRestoreCode: (codeId: string) => Promise<void>;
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
  initialTab?: AdminTab;
  presetBrandSystemType?: SystemType;
}

type AdminTab = 'users' | 'brands' | 'codes' | 'logs' | 'settings';
type CodeScopeFilter = 'all' | 'custom' | 'edited' | 'hidden';

export function AdminPanel({
  currentAdminUid,
  users,
  usersError = null,
  usersRefreshing = false,
  onRefreshUsers,
  settings,
  brands = BRANDS,
  hiddenBuiltInBrands = [],
  brandMap = BRAND_MAP,
  allCodes,
  hiddenBuiltInCodes,
  allServiceLogs,
  onUpdateUserStatus,
  onUpdateUserRole,
  onUpdateUserNote,
  onDeleteUser,
  onSaveSettings,
  onSaveBrand,
  onDeleteBrand,
  onRestoreBrand,
  overriddenBuiltInBrandIds,
  onResetBrandDefaults,
  onOpenCreateCode,
  onOpenEditCode,
  onDeleteAnyCode,
  onRestoreCode,
  onUpdateLog,
  onDeleteLog,
  initialTab,
  presetBrandSystemType,
}: AdminPanelProps) {
  const { lang, isAr, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab ?? 'users');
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
  const [sectionDescSplit, setSectionDescSplit] = useState(settings.sectionDescSplit ?? '');
  const [sectionDescMultiSplit, setSectionDescMultiSplit] = useState(settings.sectionDescMultiSplit ?? '');
  const [sectionDescHvac, setSectionDescHvac] = useState(settings.sectionDescHvac ?? '');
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
    setSectionDescSplit(settings.sectionDescSplit ?? '');
    setSectionDescMultiSplit(settings.sectionDescMultiSplit ?? '');
    setSectionDescHvac(settings.sectionDescHvac ?? '');
  }, [settings]);

  // All-codes directory filter state
  const [codeSearch, setCodeSearch] = useState('');
  const [codeBrandFilter, setCodeBrandFilter] = useState('all');
  const [codeCatFilter, setCodeCatFilter] = useState<'all' | FaultCategory>('all');
  const [codeScopeFilter, setCodeScopeFilter] = useState<CodeScopeFilter>('all');
  const [busyCodeId, setBusyCodeId] = useState<string | null>(null);
  const [confirmDeleteCodeId, setConfirmDeleteCodeId] = useState<string | null>(null);

  // Brand & Series create/edit state
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [bNameAr, setBNameAr] = useState('');
  const [bNameEn, setBNameEn] = useState('');
  const [bOrigin, setBOrigin] = useState('');
  const [bHint, setBHint] = useState('');
  const [bSystemType, setBSystemType] = useState<SystemType>(presetBrandSystemType ?? 'split');
  const [bSeriesInput, setBSeriesInput] = useState('');
  const [bSeriesList, setBSeriesList] = useState<string[]>([]);
  const [bModelInput, setBModelInput] = useState('');
  const [bModelsList, setBModelsList] = useState<string[]>([]);
  const [bSeriesModels, setBSeriesModels] = useState<Record<string, string[]>>({});
  const [bLogoUrl, setBLogoUrl] = useState('');
  const [bLogoError, setBLogoError] = useState<string | null>(null);
  const [bSeriesLogos, setBSeriesLogos] = useState<Record<string, string>>({});
  const [editingSeriesLogoKey, setEditingSeriesLogoKey] = useState<{ brandId: string; series: string } | null>(null);
  const [seriesLogoDraft, setSeriesLogoDraft] = useState('');
  const [seriesLogoError, setSeriesLogoError] = useState<string | null>(null);
  const [editingSeriesModelsKey, setEditingSeriesModelsKey] = useState<{ brandId: string; series: string } | null>(null);
  const [seriesModelDraft, setSeriesModelDraft] = useState('');
  const [newBrandModelByBrand, setNewBrandModelByBrand] = useState<Record<string, string>>({});
  const [editingFormModel, setEditingFormModel] = useState<string | null>(null);
  const [editingFormModelDraft, setEditingFormModelDraft] = useState('');
  const [renamingBrandModelKey, setRenamingBrandModelKey] = useState<{ brandId: string; model: string } | null>(null);
  const [renamingBrandModelDraft, setRenamingBrandModelDraft] = useState('');
  const [renamingSeriesModelKey, setRenamingSeriesModelKey] = useState<{ brandId: string; series: string; model: string } | null>(null);
  const [renamingSeriesModelDraft, setRenamingSeriesModelDraft] = useState('');
  const [savingBrand, setSavingBrand] = useState(false);
  const [brandFeedback, setBrandFeedback] = useState<string | null>(null);
  const [newSeriesByBrand, setNewSeriesByBrand] = useState<Record<string, string>>({});
  const [busyBrandId, setBusyBrandId] = useState<string | null>(null);
  const [confirmDeleteBrandId, setConfirmDeleteBrandId] = useState<string | null>(null);
  const [confirmResetBrandId, setConfirmResetBrandId] = useState<string | null>(null);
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
      sectionDescSplit: sectionDescSplit.trim().slice(0, 160),
      sectionDescMultiSplit: sectionDescMultiSplit.trim().slice(0, 160),
      sectionDescHvac: sectionDescHvac.trim().slice(0, 160),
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

  const handleAddModelChip = () => {
    const raw = bModelInput.trim();
    if (!raw) return;
    const parts = raw
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    setBModelsList((prev) => sanitizeModelList([...prev, ...parts], 40));
    setBModelInput('');
  };

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (presetBrandSystemType && !editingBrandId) {
      setBSystemType(presetBrandSystemType);
    }
  }, [presetBrandSystemType, editingBrandId]);

  const resetBrandForm = () => {
    setEditingBrandId(null);
    setBNameAr('');
    setBNameEn('');
    setBOrigin('');
    setBHint('');
    setBSystemType(presetBrandSystemType ?? 'split');
    setBSeriesInput('');
    setBSeriesList([]);
    setBModelInput('');
    setBModelsList([]);
    setBSeriesModels({});
    setBLogoUrl('');
    setBLogoError(null);
    setBSeriesLogos({});
  };

  const startEditBrand = (b: Brand) => {
    setEditingBrandId(b.id);
    setBNameAr(b.nameAr);
    setBNameEn(b.nameEn);
    setBOrigin(b.origin);
    setBHint(b.codeFormatHint);
    setBSystemType(b.systemType ?? 'split');
    setBSeriesList([...(b.series ?? [])]);
    setBSeriesInput('');
    setBModelsList(sanitizeModelList(b.models));
    setBModelInput('');
    setBSeriesModels(sanitizeSeriesModels(b.seriesModels));
    setBLogoUrl(b.logoUrl ?? '');
    setBLogoError(null);
    setBSeriesLogos(sanitizeSeriesLogos(b.seriesLogos));
    setBrandFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateBrandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ar = bNameAr.trim() || bNameEn.trim();
    const en = bNameEn.trim() || bNameAr.trim();
    if (!ar || !en) return;

    const trimmedLogo = bLogoUrl.trim().slice(0, 1000);
    if (trimmedLogo && !isSafeMediaUrl(trimmedLogo)) {
      setBLogoError(
        t(
          'أدخل رابط صورة صالح يبدأ بـ https:// أو http:// أو /',
          'Entrez une URL d’image valide commençant par https://, http:// ou /',
          'Enter a valid image URL starting with https://, http://, or /'
        )
      );
      return;
    }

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

    const pendingModelParts = bModelInput
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const mergedModels = sanitizeModelList([...bModelsList, ...pendingModelParts], 40);

    setSavingBrand(true);
    setBrandFeedback(null);
    setBLogoError(null);
    try {
      await onSaveBrand({
        id: editingBrandId ?? undefined,
        nameAr: ar.slice(0, 60),
        nameEn: en.slice(0, 60),
        origin: bOrigin.trim().slice(0, 60),
        codeFormatHint: bHint.trim().slice(0, 100),
        systemType: bSystemType,
        series: mergedSeries,
        logoUrl: trimmedLogo,
        seriesLogos: sanitizeSeriesLogos(bSeriesLogos),
        models: mergedModels,
        seriesModels: sanitizeSeriesModels(bSeriesModels),
      });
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
        systemType: brand.systemType ?? 'split',
        series: nextSeries,
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: sanitizeModelList(brand.models),
        seriesModels: sanitizeSeriesModels(brand.seriesModels),
      });
      setNewSeriesByBrand((prev) => ({ ...prev, [brand.id]: '' }));
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleRemoveSeriesFromBrand = async (brand: Brand, targetSeries: string) => {
    const nextSeries = (brand.series ?? []).filter((s) => s !== targetSeries);
    const nextLogos = { ...sanitizeSeriesLogos(brand.seriesLogos) };
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const key = normalizeSeriesKey(targetSeries);
    delete nextLogos[key];
    delete nextSeriesModels[key];
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: nextSeries,
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: nextLogos,
        models: sanitizeModelList(brand.models),
        seriesModels: nextSeriesModels,
      });
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleAddBrandModelInline = async (brand: Brand) => {
    const val = (newBrandModelByBrand[brand.id] ?? '').trim();
    if (!val) return;
    const additions = val
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nextModels = sanitizeModelList([...(brand.models ?? []), ...additions], 40);
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: nextModels,
        seriesModels: sanitizeSeriesModels(brand.seriesModels),
      });
      setNewBrandModelByBrand((prev) => ({ ...prev, [brand.id]: '' }));
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleRemoveBrandModelInline = async (brand: Brand, targetModel: string) => {
    const nextModels = sanitizeModelList(brand.models).filter(
      (m) => m.toLowerCase() !== targetModel.toLowerCase()
    );
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: nextModels,
        seriesModels: sanitizeSeriesModels(brand.seriesModels),
      });
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleRenameBrandModelInline = async (brand: Brand, oldModel: string, newModel: string) => {
    const cleanNew = newModel.trim().slice(0, 80);
    if (!cleanNew || cleanNew.toLowerCase() === oldModel.toLowerCase()) return;
    const replaced = sanitizeModelList(brand.models).map((m) =>
      m.toLowerCase() === oldModel.toLowerCase() ? cleanNew : m
    );
    const nextModels = sanitizeModelList(replaced, 40);
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: nextModels,
        seriesModels: sanitizeSeriesModels(brand.seriesModels),
      });
      setRenamingBrandModelKey(null);
      setRenamingBrandModelDraft('');
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleRenameSeriesModelInline = async (
    brand: Brand,
    targetSeries: string,
    oldModel: string,
    newModel: string
  ) => {
    const cleanNew = newModel.trim().slice(0, 80);
    if (!cleanNew || cleanNew.toLowerCase() === oldModel.toLowerCase()) return;
    const key = normalizeSeriesKey(targetSeries);
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const replaced = (nextSeriesModels[key] ?? []).map((m) =>
      m.toLowerCase() === oldModel.toLowerCase() ? cleanNew : m
    );
    nextSeriesModels[key] = sanitizeModelList(replaced, 40);
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: sanitizeModelList(brand.models),
        seriesModels: nextSeriesModels,
      });
      setRenamingSeriesModelKey(null);
      setRenamingSeriesModelDraft('');
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleAddSeriesModelInline = async (brand: Brand, targetSeries: string, rawInput: string) => {
    const additions = rawInput
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (additions.length === 0) return;
    const key = normalizeSeriesKey(targetSeries);
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    nextSeriesModels[key] = sanitizeModelList([...(nextSeriesModels[key] ?? []), ...additions], 40);
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: sanitizeModelList(brand.models),
        seriesModels: nextSeriesModels,
      });
      setSeriesModelDraft('');
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleRemoveSeriesModelInline = async (brand: Brand, targetSeries: string, targetModel: string) => {
    const key = normalizeSeriesKey(targetSeries);
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const filtered = (nextSeriesModels[key] ?? []).filter(
      (m) => m.toLowerCase() !== targetModel.toLowerCase()
    );
    if (filtered.length > 0) {
      nextSeriesModels[key] = filtered;
    } else {
      delete nextSeriesModels[key];
    }
    setBusyBrandId(brand.id);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
        models: sanitizeModelList(brand.models),
        seriesModels: nextSeriesModels,
      });
    } finally {
      setBusyBrandId(null);
    }
  };

  const handleSaveSeriesLogoInline = async (brand: Brand, targetSeries: string, rawUrl: string) => {
    const trimmed = rawUrl.trim().slice(0, 1000);
    if (trimmed && !isSafeMediaUrl(trimmed)) {
      setSeriesLogoError(
        t(
          'أدخل رابط صورة صالح يبدأ بـ https:// أو http:// أو /',
          'Entrez une URL d’image valide commençant par https://, http:// ou /',
          'Enter a valid image URL starting with https://, http://, or /'
        )
      );
      return;
    }
    const nextLogos = { ...sanitizeSeriesLogos(brand.seriesLogos) };
    const key = normalizeSeriesKey(targetSeries);
    if (trimmed) {
      nextLogos[key] = trimmed;
    } else {
      delete nextLogos[key];
    }
    setBusyBrandId(brand.id);
    setSeriesLogoError(null);
    try {
      await onSaveBrand({
        id: brand.id,
        nameAr: brand.nameAr,
        nameEn: brand.nameEn,
        origin: brand.origin,
        codeFormatHint: brand.codeFormatHint,
        systemType: brand.systemType ?? 'split',
        series: brand.series ?? [],
        logoUrl: brand.logoUrl ?? '',
        seriesLogos: nextLogos,
        models: sanitizeModelList(brand.models),
        seriesModels: sanitizeSeriesModels(brand.seriesModels),
      });
      setEditingSeriesLogoKey(null);
      setSeriesLogoDraft('');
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

  const codeScopeCounts = useMemo(() => {
    const custom = allCodes.filter((c) => c.isCustom).length;
    const edited = allCodes.filter((c) => !c.isCustom && c.isOverride).length;
    return {
      all: allCodes.length,
      custom,
      edited,
      hidden: hiddenBuiltInCodes.length,
    };
  }, [allCodes, hiddenBuiltInCodes]);

  const filteredAdminCodes = useMemo(() => {
    const source =
      codeScopeFilter === 'hidden'
        ? hiddenBuiltInCodes
        : codeScopeFilter === 'custom'
        ? allCodes.filter((c) => c.isCustom)
        : codeScopeFilter === 'edited'
        ? allCodes.filter((c) => !c.isCustom && c.isOverride)
        : allCodes;

    const q = codeSearch.trim().toLowerCase();
    return source.filter((raw) => {
      if (codeBrandFilter !== 'all' && raw.brandId !== codeBrandFilter) return false;
      if (codeCatFilter !== 'all' && raw.category !== codeCatFilter) return false;
      if (!q) return true;
      const loc = getLocalizedErrorCode(raw, lang);
      const b = brandMap[raw.brandId];
      return (
        raw.code.toLowerCase().includes(q) ||
        raw.title.toLowerCase().includes(q) ||
        loc.title.toLowerCase().includes(q) ||
        (raw.series && raw.series.toLowerCase().includes(q)) ||
        b?.nameAr.toLowerCase().includes(q) ||
        b?.nameEn.toLowerCase().includes(q)
      );
    });
  }, [allCodes, hiddenBuiltInCodes, codeScopeFilter, codeBrandFilter, codeCatFilter, codeSearch, lang, brandMap]);

  const handleAdminDeleteCode = async (code: ErrorCode) => {
    if (confirmDeleteCodeId !== code.id) {
      setConfirmDeleteCodeId(code.id);
      return;
    }
    setBusyCodeId(code.id);
    try {
      await onDeleteAnyCode(code);
      setConfirmDeleteCodeId(null);
    } finally {
      setBusyCodeId(null);
    }
  };

  const handleAdminRestoreCode = async (codeId: string) => {
    setBusyCodeId(codeId);
    try {
      await onRestoreCode(codeId);
    } finally {
      setBusyCodeId(null);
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
              `جميع الأكواد (${allCodes.length})`,
              `Tous les codes (${allCodes.length})`,
              `All Codes (${allCodes.length})`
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

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('القسم / نوع النظام *', 'Section / Type *', 'Section / System *')}
                </label>
                <select
                  value={bSystemType}
                  onChange={(e) => setBSystemType(e.target.value as SystemType)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="split">{getSystemTypeLabel('split', t)}</option>
                  <option value="multi_split">{getSystemTypeLabel('multi_split', t)}</option>
                  <option value="hvac">{getSystemTypeLabel('hvac', t)}</option>
                </select>
              </div>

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
                  'رابط لوغو الماركة (اختياري — PNG / SVG / WebP)',
                  'URL du logo de la marque (optionnel)',
                  'Brand logo URL (optional — PNG / SVG / WebP)'
                )}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {bLogoUrl.trim() && isSafeMediaUrl(bLogoUrl.trim()) && (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 ring-1 ring-slate-200 dark:ring-slate-700">
                    <img
                      src={bLogoUrl.trim()}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </span>
                )}
                <input
                  type="text"
                  inputMode="url"
                  maxLength={1000}
                  value={bLogoUrl}
                  onChange={(e) => {
                    setBLogoUrl(e.target.value);
                    setBLogoError(null);
                  }}
                  placeholder="https://example.com/brand-logo.png"
                  className="code-ltr h-10 min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-left dark:border-slate-700 dark:bg-slate-900"
                />
                {bLogoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setBLogoUrl('');
                      setBLogoError(null);
                    }}
                    className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                  >
                    {t('مسح', 'Effacer', 'Clear')}
                  </button>
                )}
              </div>
              {bLogoError && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {bLogoError}
                </p>
              )}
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

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t(
                  'موديلات الماركة (Modèles) — مثال: CS12-AF، ASW-H12A4',
                  'Modèles de la marque — ex. CS12-AF, ASW-H12A4',
                  'Brand AC models — e.g. CS12-AF, ASW-H12A4'
                )}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  maxLength={180}
                  value={bModelInput}
                  onChange={(e) => setBModelInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddModelChip();
                    }
                  }}
                  placeholder={t(
                    'اكتب رقم الموديل ثم اضغط إضافة (يمكن الفصل بفاصلة)...',
                    'Saisir un modèle (ou séparer par des virgules)...',
                    'Enter model number (comma-separated)...'
                  )}
                  className="code-ltr h-10 min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-left dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddModelChip}
                  className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Plus className="h-4 w-4" />
                  {t('إضافة الموديل', 'Ajouter le modèle', 'Add model')}
                </button>
              </div>

              {bModelsList.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {bModelsList.map((m) => {
                    if (editingFormModel === m) {
                      return (
                        <span key={m} className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            autoFocus
                            maxLength={80}
                            value={editingFormModelDraft}
                            onChange={(e) => setEditingFormModelDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const next = editingFormModelDraft.trim();
                                if (!next) return;
                                setBModelsList((prev) =>
                                  sanitizeModelList(prev.map((item) => (item === m ? next : item)), 40)
                                );
                                setEditingFormModel(null);
                                setEditingFormModelDraft('');
                              } else if (e.key === 'Escape') {
                                setEditingFormModel(null);
                                setEditingFormModelDraft('');
                              }
                            }}
                            className="code-ltr h-7 w-32 rounded border border-[#0b63ce] bg-white px-2 text-xs text-left dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = editingFormModelDraft.trim();
                              if (!next) return;
                              setBModelsList((prev) =>
                                sanitizeModelList(prev.map((item) => (item === m ? next : item)), 40)
                              );
                              setEditingFormModel(null);
                              setEditingFormModelDraft('');
                            }}
                            className="flex h-7 items-center rounded bg-[#0b63ce] px-2 text-[10px] font-bold text-white"
                            aria-label={t('حفظ', 'Enregistrer', 'Save')}
                          >
                            <Check className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFormModel(null);
                              setEditingFormModelDraft('');
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 text-slate-500 dark:border-slate-700"
                            aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    }
                    return (
                      <span
                        key={m}
                        className="code-ltr inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {m}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFormModel(m);
                            setEditingFormModelDraft(m);
                          }}
                          aria-label={t(`تعديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                          className="text-slate-400 hover:text-[#0b63ce]"
                        >
                          <Pencil className="h-2.5 w-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setBModelsList((prev) => prev.filter((item) => item !== m))
                          }
                          aria-label={t(`إزالة ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                          className="hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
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
                        <BrandLogo brand={b} size="sm" variant="default" />
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {isAr ? `${b.nameAr} — ${b.nameEn}` : getBrandDisplayName(b, lang)}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {getSystemTypeLabel(b.systemType ?? 'split', t)}
                        </span>
                        {b.isCustom && (
                          <span className="rounded bg-[#eff6ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#0b63ce] dark:bg-blue-950/50 dark:text-blue-300">
                            {t('مضافة', 'Ajoutée', 'Custom')}
                          </span>
                        )}
                        {!b.isCustom && overriddenBuiltInBrandIds?.has(b.id) && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            {t('معدّلة', 'Modifiée', 'Edited')}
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
                          seriesList.map((s) => {
                            const hasSeriesLogo = Boolean(getSafeSeriesLogoUrl(b, s));
                            const seriesModelsList = getSeriesModels(b, s);
                            const isEditingThisLogo =
                              editingSeriesLogoKey?.brandId === b.id &&
                              editingSeriesLogoKey?.series === s;
                            const isEditingThisModels =
                              editingSeriesModelsKey?.brandId === b.id &&
                              editingSeriesModelsKey?.series === s;
                            return (
                              <span
                                key={s}
                                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${
                                  isEditingThisLogo || isEditingThisModels
                                    ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                                }`}
                              >
                                <SeriesLogo brand={b} seriesName={s} size="xs" />
                                {s}
                                {seriesModelsList.length > 0 && (
                                  <span className="code-ltr text-[10px] text-slate-400">
                                    ({seriesModelsList.length})
                                  </span>
                                )}
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    if (isEditingThisModels) {
                                      setEditingSeriesModelsKey(null);
                                    } else {
                                      setEditingSeriesLogoKey(null);
                                      setEditingSeriesModelsKey({ brandId: b.id, series: s });
                                      setSeriesModelDraft('');
                                    }
                                  }}
                                  title={t('موديلات السلسلة', 'Modèles de la série', 'Series models')}
                                  aria-label={t(`موديلات السلسلة ${s}`, `Modèles de ${s}`, `Models for ${s}`)}
                                  className={`disabled:opacity-40 ${
                                    seriesModelsList.length > 0
                                      ? 'text-[#0b63ce] dark:text-blue-400'
                                      : 'text-slate-400 hover:text-[#0b63ce]'
                                  }`}
                                >
                                  <Tag className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    if (isEditingThisLogo) {
                                      setEditingSeriesLogoKey(null);
                                    } else {
                                      setEditingSeriesModelsKey(null);
                                      setEditingSeriesLogoKey({ brandId: b.id, series: s });
                                      setSeriesLogoDraft(getSafeSeriesLogoUrl(b, s) ?? '');
                                      setSeriesLogoError(null);
                                    }
                                  }}
                                  title={t('لوغو السلسلة', 'Logo de la série', 'Series logo')}
                                  aria-label={t(`لوغو السلسلة ${s}`, `Logo de ${s}`, `Logo for ${s}`)}
                                  className={`disabled:opacity-40 ${
                                    hasSeriesLogo
                                      ? 'text-[#0b63ce] dark:text-blue-400'
                                      : 'text-slate-400 hover:text-[#0b63ce]'
                                  }`}
                                >
                                  <ImageIcon className="h-3 w-3" />
                                </button>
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
                            );
                          })
                        )}
                      </div>

                      {/* Brand-level Models Chips + Quick Add */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <Tag className="h-3 w-3" />
                          {t('موديلات الماركة:', 'Modèles :', 'Models:')}
                        </span>
                        {sanitizeModelList(b.models).map((m) => {
                          const isRenamingThis =
                            renamingBrandModelKey?.brandId === b.id &&
                            renamingBrandModelKey?.model === m;
                          if (isRenamingThis) {
                            return (
                              <span key={m} className="inline-flex items-center gap-1">
                                <input
                                  type="text"
                                  autoFocus
                                  maxLength={80}
                                  value={renamingBrandModelDraft}
                                  onChange={(e) => setRenamingBrandModelDraft(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      void handleRenameBrandModelInline(b, m, renamingBrandModelDraft);
                                    } else if (e.key === 'Escape') {
                                      setRenamingBrandModelKey(null);
                                      setRenamingBrandModelDraft('');
                                    }
                                  }}
                                  className="code-ltr h-6 w-28 rounded border border-[#0b63ce] bg-white px-1.5 text-[11px] text-left dark:bg-slate-900"
                                />
                                <button
                                  type="button"
                                  disabled={isBusy || !renamingBrandModelDraft.trim()}
                                  onClick={() => void handleRenameBrandModelInline(b, m, renamingBrandModelDraft)}
                                  className="flex h-6 items-center rounded bg-[#0b63ce] px-1.5 text-[10px] font-bold text-white disabled:opacity-50"
                                  aria-label={t('حفظ', 'Enregistrer', 'Save')}
                                >
                                  <Check className="h-2.5 w-2.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenamingBrandModelKey(null);
                                    setRenamingBrandModelDraft('');
                                  }}
                                  className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 dark:border-slate-700"
                                  aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                                >
                                  <X className="h-2.5 w-2.5" />
                                </button>
                              </span>
                            );
                          }
                          return (
                            <span
                              key={m}
                              className="code-ltr inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              {m}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setRenamingBrandModelKey({ brandId: b.id, model: m });
                                  setRenamingBrandModelDraft(m);
                                }}
                                aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                                className="text-slate-400 hover:text-[#0b63ce] disabled:opacity-40"
                              >
                                <Pencil className="h-2.5 w-2.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleRemoveBrandModelInline(b, m)}
                                aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                                className="text-slate-400 hover:text-red-600 disabled:opacity-40"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            </span>
                          );
                        })}
                        <input
                          type="text"
                          maxLength={80}
                          value={newBrandModelByBrand[b.id] ?? ''}
                          onChange={(e) =>
                            setNewBrandModelByBrand((prev) => ({ ...prev, [b.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleAddBrandModelInline(b);
                            }
                          }}
                          placeholder={t('+ موديل...', '+ modèle...', '+ model...')}
                          className="code-ltr h-6 w-28 rounded border border-slate-200 bg-slate-50 px-2 text-[11px] text-left dark:border-slate-700 dark:bg-slate-900"
                        />
                        {(newBrandModelByBrand[b.id] ?? '').trim() && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleAddBrandModelInline(b)}
                            className="h-6 rounded bg-[#0b63ce] px-2 text-[10px] font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                          >
                            {t('حفظ', 'OK', 'Add')}
                          </button>
                        )}
                      </div>

                      {editingSeriesModelsKey?.brandId === b.id && (
                        <div className="mt-2.5 space-y-2 rounded-lg border border-blue-200 bg-blue-50/50 p-2 dark:border-blue-900/50 dark:bg-blue-950/20">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-[#0b63ce] dark:text-blue-300">
                              {t(
                                `موديلات متوافقة (تشترك في نفس أكواد «${editingSeriesModelsKey.series}»):`,
                                `Modèles partageant les codes de « ${editingSeriesModelsKey.series} » :`,
                                `Models sharing codes for “${editingSeriesModelsKey.series}”:`
                              )}
                            </span>
                            <input
                              type="text"
                              maxLength={180}
                              value={seriesModelDraft}
                              onChange={(e) => setSeriesModelDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void handleAddSeriesModelInline(
                                    b,
                                    editingSeriesModelsKey.series,
                                    seriesModelDraft
                                  );
                                }
                              }}
                              placeholder={t('CS12-AF, CS18-AF...', 'CS12-AF, CS18-AF...', 'CS12-AF, CS18-AF...')}
                              className="code-ltr h-7 min-w-[160px] flex-1 rounded border border-slate-200 bg-white px-2 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="button"
                              disabled={isBusy || !seriesModelDraft.trim()}
                              onClick={() =>
                                void handleAddSeriesModelInline(
                                  b,
                                  editingSeriesModelsKey.series,
                                  seriesModelDraft
                                )
                              }
                              className="h-7 rounded bg-[#0b63ce] px-2.5 text-[11px] font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                            >
                              {t('إضافة', 'OK', 'Add')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSeriesModelsKey(null)}
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
                              aria-label={t('إغلاق', 'Fermer', 'Close')}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {getSeriesModels(b, editingSeriesModelsKey.series).length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {getSeriesModels(b, editingSeriesModelsKey.series).map((m) => {
                                const isRenamingThis =
                                  renamingSeriesModelKey?.brandId === b.id &&
                                  renamingSeriesModelKey?.series === editingSeriesModelsKey.series &&
                                  renamingSeriesModelKey?.model === m;
                                if (isRenamingThis) {
                                  return (
                                    <span key={m} className="inline-flex items-center gap-1">
                                      <input
                                        type="text"
                                        autoFocus
                                        maxLength={80}
                                        value={renamingSeriesModelDraft}
                                        onChange={(e) => setRenamingSeriesModelDraft(e.target.value)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            void handleRenameSeriesModelInline(
                                              b,
                                              editingSeriesModelsKey.series,
                                              m,
                                              renamingSeriesModelDraft
                                            );
                                          } else if (e.key === 'Escape') {
                                            setRenamingSeriesModelKey(null);
                                            setRenamingSeriesModelDraft('');
                                          }
                                        }}
                                        className="code-ltr h-6 w-28 rounded border border-[#0b63ce] bg-white px-1.5 text-[11px] text-left dark:bg-slate-900"
                                      />
                                      <button
                                        type="button"
                                        disabled={isBusy || !renamingSeriesModelDraft.trim()}
                                        onClick={() =>
                                          void handleRenameSeriesModelInline(
                                            b,
                                            editingSeriesModelsKey.series,
                                            m,
                                            renamingSeriesModelDraft
                                          )
                                        }
                                        className="flex h-6 items-center rounded bg-[#0b63ce] px-1.5 text-[10px] font-bold text-white disabled:opacity-50"
                                        aria-label={t('حفظ', 'Enregistrer', 'Save')}
                                      >
                                        <Check className="h-2.5 w-2.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setRenamingSeriesModelKey(null);
                                          setRenamingSeriesModelDraft('');
                                        }}
                                        className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 dark:border-slate-700"
                                        aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                                      >
                                        <X className="h-2.5 w-2.5" />
                                      </button>
                                    </span>
                                  );
                                }
                                return (
                                  <span
                                    key={m}
                                    className="code-ltr inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                  >
                                    {m}
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => {
                                        setRenamingSeriesModelKey({
                                          brandId: b.id,
                                          series: editingSeriesModelsKey.series,
                                          model: m,
                                        });
                                        setRenamingSeriesModelDraft(m);
                                      }}
                                      aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                                      className="text-slate-400 hover:text-[#0b63ce] disabled:opacity-40"
                                    >
                                      <Pencil className="h-2.5 w-2.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        void handleRemoveSeriesModelInline(
                                          b,
                                          editingSeriesModelsKey.series,
                                          m
                                        )
                                      }
                                      aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                                      className="text-slate-400 hover:text-red-600 disabled:opacity-40"
                                    >
                                      <X className="h-2.5 w-2.5" />
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {editingSeriesLogoKey?.brandId === b.id && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/50 p-2 dark:border-blue-900/50 dark:bg-blue-950/20">
                          <span className="text-[11px] font-semibold text-[#0b63ce] dark:text-blue-300">
                            {t(
                              `لوغو «${editingSeriesLogoKey.series}»:`,
                              `Logo « ${editingSeriesLogoKey.series} » :`,
                              `Logo for “${editingSeriesLogoKey.series}”:`
                            )}
                          </span>
                          <input
                            type="text"
                            inputMode="url"
                            maxLength={1000}
                            value={seriesLogoDraft}
                            onChange={(e) => {
                              setSeriesLogoDraft(e.target.value);
                              setSeriesLogoError(null);
                            }}
                            placeholder="https://example.com/series-logo.png"
                            className="code-ltr h-7 min-w-[180px] flex-1 rounded border border-slate-200 bg-white px-2 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleSaveSeriesLogoInline(
                                b,
                                editingSeriesLogoKey.series,
                                seriesLogoDraft
                              )
                            }
                            className="h-7 rounded bg-[#0b63ce] px-2.5 text-[11px] font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                          >
                            {t('حفظ', 'OK', 'Save')}
                          </button>
                          {getSafeSeriesLogoUrl(b, editingSeriesLogoKey.series) && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleSaveSeriesLogoInline(b, editingSeriesLogoKey.series, '')
                              }
                              className="h-7 rounded border border-red-200 bg-white px-2 text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:bg-slate-900"
                            >
                              {t('إزالة', 'Retirer', 'Remove')}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSeriesLogoKey(null);
                              setSeriesLogoError(null);
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
                            aria-label={t('إغلاق', 'Fermer', 'Close')}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          {seriesLogoError && (
                            <p className="w-full text-[11px] font-medium text-red-600 dark:text-red-400">
                              {seriesLogoError}
                            </p>
                          )}
                        </div>
                      )}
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

                      {!b.isCustom &&
                        overriddenBuiltInBrandIds?.has(b.id) &&
                        onResetBrandDefaults && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              if (confirmResetBrandId !== b.id) {
                                setConfirmDeleteBrandId(null);
                                setConfirmResetBrandId(b.id);
                                return;
                              }
                              setBusyBrandId(b.id);
                              try {
                                await onResetBrandDefaults(b.id);
                                setConfirmResetBrandId(null);
                              } finally {
                                setBusyBrandId(null);
                              }
                            }}
                            title={t(
                              'استعادة القسم الأصلي وإلغاء كل التعديلات',
                              'Restaurer la marque d’origine et annuler les modifications',
                              'Restore built-in defaults and clear overrides'
                            )}
                            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                              confirmResetBrandId === b.id
                                ? 'border-amber-600 bg-amber-600 text-white hover:bg-amber-700'
                                : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                            }`}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>
                              {confirmResetBrandId === b.id
                                ? t('تأكيد', 'OK', 'OK')
                                : t('استعادة الأصل', 'Réinitialiser', 'Reset')}
                            </span>
                          </button>
                        )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEditBrand(b)}
                        aria-label={t('تعديل الماركة', 'Modifier la marque', 'Edit brand')}
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/30 dark:hover:text-blue-400"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          if (confirmDeleteBrandId !== b.id) {
                            setConfirmResetBrandId(null);
                            setConfirmDeleteBrandId(b.id);
                            return;
                          }
                          setBusyBrandId(b.id);
                          try {
                            await onDeleteBrand(b);
                            setConfirmDeleteBrandId(null);
                          } finally {
                            setBusyBrandId(null);
                          }
                        }}
                        title={
                          b.isCustom
                            ? t('حذف الماركة نهائياً', 'Supprimer la marque', 'Delete brand')
                            : t('حذف / إخفاء قسم الماركة', 'Masquer la marque', 'Hide / delete brand')
                        }
                        aria-label={t('حذف الماركة', 'Supprimer la marque', 'Delete brand')}
                        className={`flex h-8 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                          confirmDeleteBrandId === b.id
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30'
                        }`}
                      >
                        {confirmDeleteBrandId === b.id ? (
                          t('تأكيد', 'OK', 'OK')
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {hiddenBuiltInBrands.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20">
              <div className="border-b border-amber-200/70 px-5 py-3 dark:border-amber-900/50">
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  {t(
                    `أقسام الماركات المخفية / المحذوفة (${hiddenBuiltInBrands.length})`,
                    `Marques masquées (${hiddenBuiltInBrands.length})`,
                    `Hidden brand sections (${hiddenBuiltInBrands.length})`
                  )}
                </h3>
                <p className="mt-0.5 text-xs text-amber-800/80 dark:text-amber-300/80">
                  {t(
                    'يمكنك استعادة أي ماركة أساسية في أي وقت مع كامل أكوادها.',
                    'Vous pouvez restaurer n’importe quelle marque intégrée avec ses codes.',
                    'Restore any built-in brand section at any time with all its codes.'
                  )}
                </p>
              </div>
              <div className="divide-y divide-amber-200/60 dark:divide-amber-900/40">
                {hiddenBuiltInBrands.map((hb) => {
                  const isBusy = busyBrandId === hb.id;
                  return (
                    <div
                      key={hb.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          {isAr ? `${hb.nameAr} — ${hb.nameEn}` : getBrandDisplayName(hb, lang)}
                        </div>
                        {hb.origin && (
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {hb.origin}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyBrandId(hb.id);
                          try {
                            await onRestoreBrand(hb.id);
                          } finally {
                            setBusyBrandId(null);
                          }
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t('استعادة القسم', 'Restaurer', 'Restore')}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: All Error Codes (built-in + overridden + custom + hidden/restore) */}
      {activeTab === 'codes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(
                'يمكنك إضافة أكواد جديدة أو تعديل وإخفاء واستعادة أي كود أساسي أو مخصص في جميع الأقسام.',
                'Ajoutez, modifiez, masquez ou restaurez n’importe quel code intégré ou personnalisé.',
                'Add, edit, hide, or restore any built-in or custom error code across all sections.'
              )}
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenCreateCode({
                  brandId: codeBrandFilter !== 'all' ? codeBrandFilter : undefined,
                  category: codeCatFilter !== 'all' ? codeCatFilter : undefined,
                })
              }
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              <Plus className="h-4 w-4" />
              {t('إضافة كود عطل', 'Ajouter un code', 'Add error code')}
            </button>
          </div>

          {/* Scope Tabs + Search & Brand/Category Filters */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724]">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  {
                    id: 'all' as CodeScopeFilter,
                    label: t(
                      `الكل (${codeScopeCounts.all})`,
                      `Tous (${codeScopeCounts.all})`,
                      `All (${codeScopeCounts.all})`
                    ),
                  },
                  {
                    id: 'custom' as CodeScopeFilter,
                    label: t(
                      `مضافة (${codeScopeCounts.custom})`,
                      `Personnalisés (${codeScopeCounts.custom})`,
                      `Custom (${codeScopeCounts.custom})`
                    ),
                  },
                  {
                    id: 'edited' as CodeScopeFilter,
                    label: t(
                      `معدّلة (${codeScopeCounts.edited})`,
                      `Modifiés (${codeScopeCounts.edited})`,
                      `Edited (${codeScopeCounts.edited})`
                    ),
                  },
                  {
                    id: 'hidden' as CodeScopeFilter,
                    label: t(
                      `مخفية (${codeScopeCounts.hidden})`,
                      `Masqués (${codeScopeCounts.hidden})`,
                      `Hidden (${codeScopeCounts.hidden})`
                    ),
                  },
                ] as const
              ).map((scope) => (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => {
                    setCodeScopeFilter(scope.id);
                    setConfirmDeleteCodeId(null);
                  }}
                  className={`h-8 shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    codeScopeFilter === scope.id
                      ? 'border-[#0b63ce]/40 bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {scope.label}
                </button>
              ))}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="relative">
                <Search
                  className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
                    isAr ? 'right-3' : 'left-3'
                  }`}
                />
                <input
                  type="text"
                  value={codeSearch}
                  onChange={(e) => setCodeSearch(e.target.value)}
                  placeholder={t(
                    'ابحث بالكود أو العنوان...',
                    'Rechercher un code ou titre...',
                    'Search code or title...'
                  )}
                  className={`h-9 w-full rounded-lg border border-slate-200 bg-slate-50 text-xs dark:border-slate-700 dark:bg-slate-900 ${
                    isAr ? 'pl-3 pr-9' : 'pl-9 pr-3'
                  }`}
                />
              </div>

              <select
                value={codeBrandFilter}
                onChange={(e) => setCodeBrandFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">
                  {t('جميع الماركات', 'Toutes les marques', 'All brands')}
                </option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {isAr ? `${b.nameAr} — ${b.nameEn}` : getBrandDisplayName(b, lang)}
                  </option>
                ))}
              </select>

              <select
                value={codeCatFilter}
                onChange={(e) => setCodeCatFilter(e.target.value as 'all' | FaultCategory)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">
                  {t('جميع الفئات', 'Toutes les catégories', 'All categories')}
                </option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryLabel(cat, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
            {filteredAdminCodes.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {codeScopeFilter === 'hidden'
                  ? t(
                      'لا توجد أكواد أساسية مخفية حالياً.',
                      'Aucun code intégré masqué.',
                      'No hidden built-in codes right now.'
                    )
                  : t(
                      'لا توجد أكواد مطابقة لعوامل التصفية الحالية.',
                      'Aucun code ne correspond aux filtres actuels.',
                      'No codes match your current filters.'
                    )}
              </div>
            ) : (
              <>
                {/* Mobile Codes Cards */}
                <div className="divide-y divide-slate-200 md:hidden dark:divide-slate-800">
                  {filteredAdminCodes.map((raw) => {
                    const c = getLocalizedErrorCode(raw, lang);
                    const isBusy = busyCodeId === raw.id;
                    const isHidden = codeScopeFilter === 'hidden';
                    const isConfirming = confirmDeleteCodeId === raw.id;
                    return (
                      <div key={raw.id} className="flex items-start justify-between gap-3 p-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="code-ltr rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-sm font-bold text-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400">
                              {raw.code}
                            </span>
                            {raw.isCustom ? (
                              <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                                {t('مضاف', 'Personnalisé', 'Custom')}
                              </span>
                            ) : raw.isOverride && !isHidden ? (
                              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                                {t('معدّل', 'Modifié', 'Edited')}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {c.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <span>{getBrandDisplayName(brandMap[raw.brandId], lang, raw.brandId)}</span>
                            {raw.series && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                  {raw.series}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{getCategoryLabel(CATEGORY_MAP[raw.category], lang, raw.category)}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {isHidden ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleAdminRestoreCode(raw.id)}
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-3 text-xs font-semibold text-teal-700 hover:bg-teal-100 disabled:opacity-50 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              {t('استعادة', 'Restaurer', 'Restore')}
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onOpenEditCode(raw)}
                                aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:border-slate-700 dark:hover:bg-blue-950/30"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              {!raw.isCustom && raw.isOverride && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleAdminRestoreCode(raw.id)}
                                  aria-label={t('استعادة الأصلي', 'Restaurer l’origine', 'Restore default')}
                                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleAdminDeleteCode(raw)}
                                aria-label={
                                  raw.isCustom
                                    ? t('حذف الكود', 'Supprimer le code', 'Delete code')
                                    : t('إخفاء الكود', 'Masquer le code', 'Hide code')
                                }
                                className={`flex h-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                                  isConfirming
                                    ? 'border-red-600 bg-red-600 text-white'
                                    : 'border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/30'
                                }`}
                              >
                                {isConfirming ? t('تأكيد', 'OK', 'OK') : <Trash2 className="h-4 w-4" />}
                              </button>
                            </>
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
                        <th className="px-4 py-3 font-semibold">{t('الكود', 'Code', 'Code')}</th>
                        <th className="px-4 py-3 font-semibold">{t('الماركة / الفئة', 'Marque / Catégorie', 'Brand / Category')}</th>
                        <th className="px-4 py-3 font-semibold">{t('العنوان', 'Titre', 'Title')}</th>
                        <th className="px-4 py-3 font-semibold">{t('الحالة', 'Source', 'Source')}</th>
                        <th className="px-4 py-3 font-semibold">{t('إجراءات', 'Actions', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredAdminCodes.map((raw) => {
                        const c = getLocalizedErrorCode(raw, lang);
                        const isBusy = busyCodeId === raw.id;
                        const isHidden = codeScopeFilter === 'hidden';
                        const isConfirming = confirmDeleteCodeId === raw.id;
                        return (
                          <tr key={raw.id} className="align-middle">
                            <td className="code-ltr whitespace-nowrap px-4 py-3 font-bold text-[#0b63ce] dark:text-blue-400">
                              {raw.code}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              <div className="font-medium text-slate-800 dark:text-slate-200">
                                {getBrandDisplayName(brandMap[raw.brandId], lang, raw.brandId)}
                                {raw.series ? ` · ${raw.series}` : ''}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {getCategoryLabel(CATEGORY_MAP[raw.category], lang, raw.category)}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                              {c.title}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs">
                              {isHidden ? (
                                <span className="font-semibold text-red-600 dark:text-red-400">
                                  {t('مخفي', 'Masqué', 'Hidden')}
                                </span>
                              ) : raw.isCustom ? (
                                <span className="font-semibold text-teal-700 dark:text-teal-400">
                                  {t('مضاف', 'Personnalisé', 'Custom')}
                                </span>
                              ) : raw.isOverride ? (
                                <span className="font-semibold text-amber-700 dark:text-amber-400">
                                  {t('معدّل', 'Modifié', 'Edited')}
                                </span>
                              ) : (
                                <span className="text-slate-500 dark:text-slate-400">
                                  {t('أساسي', 'Intégré', 'Built-in')}
                                </span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              {isHidden ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleAdminRestoreCode(raw.id)}
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 disabled:opacity-50 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  {t('استعادة', 'Restaurer', 'Restore')}
                                </button>
                              ) : (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => onOpenEditCode(raw)}
                                    aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                                    className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-blue-50 hover:text-[#0b63ce] dark:hover:bg-blue-950/30"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  {!raw.isCustom && raw.isOverride && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleAdminRestoreCode(raw.id)}
                                      title={t('استعادة النسخة الأصلية', 'Restaurer l’origine', 'Restore default')}
                                      aria-label={t('استعادة الأصلي', 'Restaurer l’origine', 'Restore default')}
                                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    >
                                      <RotateCcw className="h-4 w-4" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleAdminDeleteCode(raw)}
                                    title={
                                      raw.isCustom
                                        ? t('حذف الكود', 'Supprimer', 'Delete')
                                        : t('إخفاء الكود', 'Masquer', 'Hide')
                                    }
                                    aria-label={
                                      raw.isCustom
                                        ? t('حذف الكود', 'Supprimer le code', 'Delete code')
                                        : t('إخفاء الكود', 'Masquer le code', 'Hide code')
                                    }
                                    className={`flex h-8 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors ${
                                      isConfirming
                                        ? 'bg-red-600 text-white'
                                        : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30'
                                    }`}
                                  >
                                    {isConfirming ? t('تأكيد', 'OK', 'OK') : <Trash2 className="h-4 w-4" />}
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

          {/* Section 2b: Main Section Descriptions */}
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0f1724]">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-slate-100">
              {t(
                'وصف الأقسام الثلاثة في الصفحة الرئيسية',
                'Descriptions des 3 sections principales',
                'Descriptions for the 3 main sections'
              )}
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('مكيفات السبليت', 'Climatiseurs Split', 'Split AC')}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={sectionDescSplit}
                  onChange={(e) => setSectionDescSplit(e.target.value)}
                  placeholder={t('أجهزة سبليت وإنفرتر', 'Monosplit & Inverter', 'Monosplit & Inverter')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Multi-Split
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={sectionDescMultiSplit}
                  onChange={(e) => setSectionDescMultiSplit(e.target.value)}
                  placeholder={t('وحدة خارجية متعددة', 'Multi-unités intérieures', 'Multi-zone units')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  HVAC
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={sectionDescHvac}
                  onChange={(e) => setSectionDescHvac(e.target.value)}
                  placeholder={t('مركزي · VRV · VRF · تشيلر', 'VRV/VRF · Gainable · Chiller', 'VRV/VRF · Ducted · Chiller')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(
                'اترك أي حقل فارغاً لاستخدام الوصف الافتراضي.',
                'Laissez vide pour afficher la description par défaut.',
                'Leave any field blank to show the default description.'
              )}
            </p>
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
