import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocsFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Image as ImageIcon,
  Layers,
  Menu,
  MessageSquare,
  Moon,
  Pencil,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
  Stethoscope,
  Sun,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AcComponentId,
  AppView,
  Brand,
  ChatAttachmentKind,
  ChatAttachmentSource,
  ChatMessage,
  ChatMessageAttachment,
  ChatTopic,
  ErrorCode,
  FaultCategory,
  NtcSensorType,
  NtcSpec,
  PublicSettings,
  ServiceLogEntry,
  SeverityLevel,
  SystemType,
  UserProfile,
  UserRole,
  UserStatus,
} from './types';
import { cleanupChatAttachment } from './utils/chatAttachments';
import { BRANDS, CATEGORIES, CATEGORY_MAP } from './data/brands';
import { ERROR_CODES } from './data/errorCodes';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  logFirestoreError,
  OperationType,
} from './firebase';
import { Sidebar } from './components/Sidebar';
import { ErrorCodeDetail } from './components/ErrorCodeDetail';
import { InteractiveAcDiagram } from './components/InteractiveAcDiagram';
import { SymptomWizard } from './components/SymptomWizard';
import { TechTools, type NtcSpecInput } from './components/TechTools';
import { TechChat } from './components/TechChat';
import { ServiceLog } from './components/ServiceLog';
import { QuickSearchModal } from './components/QuickSearchModal';
import { AuthGate } from './components/AuthGate';
import { AdminPanel } from './components/AdminPanel';
import { CodeEditorModal, type CodeEditorPayload } from './components/CodeEditorModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { BrandBrowserBar, BrandLogo, SeriesLogo, getSystemTypeLabel } from './components/BrandBrowserBar';
import { SeriesBrowserView, GENERAL_SERIES_KEY } from './components/SeriesBrowserView';
import { MideaArmoireOutdoorTable } from './components/MideaArmoireOutdoorTable';
import { MideaCondorReferenceTables } from './components/MideaCondorReferenceTables';
import { GeantArticoReferenceTables } from './components/GeantArticoReferenceTables';
import { GeantFrostineReferenceTables } from './components/GeantFrostineReferenceTables';
import { DaikinReferenceTables } from './components/DaikinReferenceTables';
import { MaxwellReferenceTable } from './components/MaxwellReferenceTable';
import { LgReferenceTables } from './components/LgReferenceTables';
import { HisenseReferenceTables } from './components/HisenseReferenceTables';
import { useLanguage } from './contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  mapAuthErrorLocalized,
} from './data/translations';
import { getLocalizedErrorCode } from './data/errorCodesFr';
import {
  foldSeriesKey,
  getAppDisplayName,
  getLogoInitial,
  getSafeHeroImageUrl,
  getSafeLogoUrl,
  getSafeSeriesLogoUrl,
  getSeriesModels,
  isSafeMediaUrl,
  normalizeBuiltInSeries,
  normalizeSeriesKey,
  sanitizeModelList,
  sanitizeSeriesLogos,
  sanitizeSeriesModels,
} from './utils/branding';

const DEFAULT_SETTINGS: PublicSettings = {
  allowRegistration: true,
  maintenanceMode: false,
  announcement: '',
  appName: '',
  tagline: '',
  websiteUrl: '',
  logoUrl: '',
  heroImageUrl: '',
  pressureUnit: 'bar',
  tempUnit: 'C',
  sectionDescSplit: '',
  sectionDescMultiSplit: '',
  sectionDescHvac: '',
};

const CACHED_SETTINGS_KEY = 'tashkhees:cachedSettings';
const CACHED_PROFILE_KEY = 'tashkhees:cachedProfile';

function readCachedJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCachedJson(key: string, value: unknown): void {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export default function App() {
  const { lang, isAr, t } = useLanguage();
  const langRef = useRef(lang);
  langRef.current = lang;

  const viewTitles: Record<AppView, string> = useMemo(
    () => ({
      codes: t('دليل أكواد الأعطال', 'Guide des codes erreur AC', 'AC Error Codes Guide'),
      diagram: t('مخطط الأعطال التفاعلي', 'Schéma interactif', 'Interactive Diagram'),
      wizard: t('المُشخِّص التفاعلي', 'Diagnostic guidé', 'Guided Diagnostics'),
      chat: t('دردشة الفنيين', 'Discussion des techniciens', 'Technicians Chat'),
      tools: t('أدوات الفني', 'Outils technicien', 'Technician Tools'),
      log: t('سجل الصيانة الميداني', 'Journal d’interventions', 'Service Log'),
      admin: t('لوحة إدارة النظام', 'Administration', 'Administration'),
    }),
    [lang]
  );

  // Firebase Auth & RBAC State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Public Settings (hydrated from localStorage for instant offline launch)
  const [settings, setSettings] = useState<PublicSettings>(() => {
    const cached = readCachedJson<Partial<PublicSettings>>(CACHED_SETTINGS_KEY);
    if (!cached) return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...cached,
      pressureUnit: cached.pressureUnit === 'psi' ? 'psi' : 'bar',
      tempUnit: cached.tempUnit === 'F' ? 'F' : 'C',
    };
  });

  // Cloud-synced collections
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminUsersError, setAdminUsersError] = useState<string | null>(null);
  const [adminUsersRefreshing, setAdminUsersRefreshing] = useState(false);
  const [customBrands, setCustomBrands] = useState<Brand[]>([]);
  const [customCodes, setCustomCodes] = useState<ErrorCode[]>([]);
  const [serviceLogs, setServiceLogs] = useState<ServiceLogEntry[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [ntcSpecs, setNtcSpecs] = useState<NtcSpec[]>([]);
  const profileInFlightRef = useRef<Record<string, Promise<UserProfile> | undefined>>({});

  // UI Navigation State
  const [activeView, setActiveView] = useState<AppView>('codes');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);

  // Dual theme persistence
  const [isDark, setIsDark] = useLocalStorage<boolean>('tashkhees:dark', false);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Filters for Error Code Directory
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSystemType, setActiveSystemType] = useState<SystemType>('split');
  const [adminInitialTab, setAdminInitialTab] = useState<'users' | 'brands' | 'codes' | 'logs' | 'settings' | undefined>(undefined);
  const [adminPresetSystemType, setAdminPresetSystemType] = useState<SystemType | undefined>(undefined);
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [seriesFilter, setSeriesFilter] = useState<string>('all');
  const [modelFilter, setModelFilter] = useState<string>('all');
  const [browseStep, setBrowseStep] = useState<'brands' | 'series' | 'codes'>('brands');
  const [showSeriesModelEditor, setShowSeriesModelEditor] = useState(false);
  const [seriesModelDraft, setSeriesModelDraft] = useState('');
  const [seriesModelBusy, setSeriesModelBusy] = useState(false);
  const [renamingSeriesModel, setRenamingSeriesModel] = useState<string | null>(null);
  const [renamingSeriesModelDraft, setRenamingSeriesModelDraft] = useState('');
  const [renamingBrandModel, setRenamingBrandModel] = useState<string | null>(null);
  const [renamingBrandModelDraft, setRenamingBrandModelDraft] = useState('');
  const [showBrandModelEditor, setShowBrandModelEditor] = useState(false);
  const [brandModelDraft, setBrandModelDraft] = useState('');
  const [showBrandLogoEditor, setShowBrandLogoEditor] = useState(false);
  const [brandLogoDraft, setBrandLogoDraft] = useState('');
  const [brandLogoError, setBrandLogoError] = useState<string | null>(null);
  const [brandLogoBusy, setBrandLogoBusy] = useState(false);
  const [showSeriesRenameEditor, setShowSeriesRenameEditor] = useState(false);
  const [seriesRenameDraft, setSeriesRenameDraft] = useState('');
  const [seriesRenameError, setSeriesRenameError] = useState<string | null>(null);
  const [confirmSectionDelete, setConfirmSectionDelete] = useState(false);
  const [confirmDeleteCodeId, setConfirmDeleteCodeId] = useState<string | null>(null);
  const [sectionActionBusy, setSectionActionBusy] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | FaultCategory>('all');
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);

  // Selected code
  const [selectedCodeId, setSelectedCodeId] = useState<string>(ERROR_CODES[2].id);
  const [modalCodeId, setModalCodeId] = useState<string | null>(null);

  // Global admin code editor modal state
  const [codeEditorState, setCodeEditorState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    targetCode: ErrorCode | null;
    presetBrandId?: string;
    presetSystemType?: SystemType;
    presetSeries?: string;
    presetModel?: string;
    presetComponentId?: AcComponentId;
    presetCategory?: FaultCategory;
  }>({
    isOpen: false,
    mode: 'create',
    targetCode: null,
  });

  // Local per-device preferences (bookmarks, checklist ticks, personal field notes)
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>('tashkhees:bookmarks', []);
  const [checkedMap, setCheckedMap] = useLocalStorage<Record<string, number[]>>(
    'tashkhees:checklists',
    {}
  );
  const [notesMap, setNotesMap] = useLocalStorage<Record<string, string>>('tashkhees:notes', {});

  // Draft prefill for service log
  const [logPrefill, setLogPrefill] = useState<{
    brandId: string;
    series?: string;
    code: string;
    diagnosis: string;
  } | null>(null);

  // Merge built-in brands with admin-managed custom brands, overrides & soft-deletes
  const builtInBrandIdSet = useMemo(() => new Set(BRANDS.map((b) => b.id)), []);
  const builtInCodeBrandById = useMemo(
    () => new Map(ERROR_CODES.map((c) => [c.id, c.brandId])),
    []
  );

  // Track which built-in brands have any Firestore override or extra custom code
  const overriddenBuiltInBrandIds = useMemo(() => {
    const set = new Set<string>();
    for (const b of customBrands) {
      if (builtInBrandIdSet.has(b.id)) set.add(b.id);
    }
    for (const c of customCodes) {
      const originalBrandId = builtInCodeBrandById.get(c.id);
      if (originalBrandId) {
        set.add(originalBrandId);
      } else if (builtInBrandIdSet.has(c.brandId)) {
        set.add(c.brandId);
      }
    }
    return set;
  }, [customBrands, customCodes, builtInBrandIdSet, builtInCodeBrandById]);

  const { allBrands, hiddenBuiltInBrands, hiddenBrandIdSet } = useMemo(() => {
    const customMap = new Map(customBrands.map((b) => [b.id, b]));
    const mergedBuiltIn: Brand[] = [];
    const hidden: Brand[] = [];

    for (const b of BRANDS) {
      const override = customMap.get(b.id);
      if (override?.isDeleted) {
        hidden.push({
          ...b,
          nameAr: override.nameAr || b.nameAr,
          nameEn: override.nameEn || b.nameEn,
          origin: override.origin ?? b.origin,
          codeFormatHint: override.codeFormatHint ?? b.codeFormatHint,
          systemType: override.systemType ?? b.systemType ?? 'split',
          series: override.series ?? b.series ?? [],
          logoUrl: override.logoUrl ?? b.logoUrl,
          seriesLogos: sanitizeSeriesLogos(override.seriesLogos ?? b.seriesLogos),
          models: sanitizeModelList(override.models ?? b.models),
          seriesModels: sanitizeSeriesModels(override.seriesModels ?? b.seriesModels),
          isCustom: false,
          isOverride: true,
          isDeleted: true,
        });
      } else if (override) {
        const normalizedSeries: string[] = [];
        const seenSeries = new Set<string>();
        for (const rawS of override.series ?? []) {
          const canon = normalizeBuiltInSeries(b.id, rawS);
          const k = foldSeriesKey(canon);
          if (canon && !seenSeries.has(k)) {
            seenSeries.add(k);
            normalizedSeries.push(canon);
          }
        }
        mergedBuiltIn.push({
          ...b,
          nameAr: override.nameAr || b.nameAr,
          nameEn: override.nameEn || b.nameEn,
          origin: override.origin ?? b.origin,
          codeFormatHint: override.codeFormatHint ?? b.codeFormatHint,
          systemType: override.systemType ?? b.systemType ?? 'split',
          series: normalizedSeries,
          logoUrl: override.logoUrl ?? b.logoUrl,
          seriesLogos: sanitizeSeriesLogos(override.seriesLogos ?? b.seriesLogos),
          models: sanitizeModelList(override.models ?? b.models),
          seriesModels: sanitizeSeriesModels(override.seriesModels ?? b.seriesModels),
          isCustom: false,
          isOverride: true,
          isDeleted: false,
        });
      } else {
        mergedBuiltIn.push({
          ...b,
          systemType: b.systemType ?? 'split',
        });
      }
    }

    const extras = customBrands
      .filter((b) => !builtInBrandIdSet.has(b.id) && !b.isDeleted)
      .map((b) => ({ ...b, isCustom: true, isOverride: false, isDeleted: false }));

    return {
      allBrands: [...mergedBuiltIn, ...extras],
      hiddenBuiltInBrands: hidden,
      hiddenBrandIdSet: new Set(hidden.map((b) => b.id)),
    };
  }, [customBrands, builtInBrandIdSet]);

  const brandMap = useMemo<Record<string, Brand>>(
    () => Object.fromEntries(allBrands.map((b) => [b.id, b])),
    [allBrands]
  );

  // Merge built-in error codes with admin overrides, soft-deletes, and custom codes
  const { allErrorCodes, hiddenBuiltInCodes } = useMemo(() => {
    const customMap = new Map(customCodes.map((c) => [c.id, c]));
    const builtInIds = new Set(ERROR_CODES.map((c) => c.id));
    const mergedBuiltIn: ErrorCode[] = [];
    const hidden: ErrorCode[] = [];

    for (const base of ERROR_CODES) {
      const ov = customMap.get(base.id);
      if (ov) {
        if (ov.isDeleted) {
          hidden.push({
            ...base,
            ...ov,
            measurements: base.measurements,
            unitTypes: base.unitTypes,
            isCustom: false,
            isOverride: true,
            isDeleted: true,
          });
        } else {
          const resolvedSeries = base.id.startsWith('gea-art-')
            ? 'Artico'
            : base.id.startsWith('gea-fro-')
            ? 'Frostine'
            : normalizeBuiltInSeries(base.brandId, ov.series ?? base.series ?? '');
          mergedBuiltIn.push({
            ...base,
            ...ov,
            series: resolvedSeries || base.series,
            measurements: base.measurements,
            unitTypes: base.unitTypes,
            ledBlink: ov.ledBlink !== undefined ? ov.ledBlink : base.ledBlink,
            isCustom: false,
            isOverride: true,
            isDeleted: false,
          });
        }
      } else {
        mergedBuiltIn.push(base);
      }
    }

    const extras = customCodes
      .filter((c) => !builtInIds.has(c.id) && !c.isDeleted)
      .map((c) => {
        const normalized = c.series ? normalizeBuiltInSeries(c.brandId, c.series) : undefined;
        return {
          ...c,
          series: normalized || c.series,
          isCustom: true,
          isOverride: false,
          isDeleted: false,
        };
      });

    return {
      allErrorCodes: [...extras, ...mergedBuiltIn].filter((c) => !hiddenBrandIdSet.has(c.brandId)),
      hiddenBuiltInCodes: hidden,
    };
  }, [customCodes, hiddenBrandIdSet]);

  // Load public settings (no PII)
  useEffect(() => {
    const ref = doc(db, 'settings', 'public');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as PublicSettings;
          const nextSettings: PublicSettings = {
            allowRegistration: data.allowRegistration ?? true,
            maintenanceMode: data.maintenanceMode ?? false,
            announcement: data.announcement ?? '',
            appName: data.appName ?? '',
            tagline: data.tagline ?? '',
            websiteUrl: data.websiteUrl ?? '',
            logoUrl: data.logoUrl ?? '',
            heroImageUrl: data.heroImageUrl ?? '',
            pressureUnit: data.pressureUnit === 'psi' ? 'psi' : 'bar',
            tempUnit: data.tempUnit === 'F' ? 'F' : 'C',
            sectionDescSplit: typeof data.sectionDescSplit === 'string' ? data.sectionDescSplit : '',
            sectionDescMultiSplit:
              typeof data.sectionDescMultiSplit === 'string' ? data.sectionDescMultiSplit : '',
            sectionDescHvac: typeof data.sectionDescHvac === 'string' ? data.sectionDescHvac : '',
          };
          setSettings(nextSettings);
          writeCachedJson(CACHED_SETTINGS_KEY, nextSettings);
        }
      },
      () => {
        // Ignore if doc doesn't exist yet or transiently offline
      }
    );
    return unsub;
  }, []);

  const cacheActiveProfile = useCallback((nextProfile: UserProfile | null) => {
    if (nextProfile && (nextProfile.status === 'active' || nextProfile.role === 'admin')) {
      writeCachedJson(CACHED_PROFILE_KEY, {
        uid: nextProfile.uid,
        username: nextProfile.username,
        email: nextProfile.email,
        role: nextProfile.role,
        status: nextProfile.status,
        adminNote: nextProfile.adminNote ?? '',
      });
    } else if (nextProfile) {
      writeCachedJson(CACHED_PROFILE_KEY, null);
    }
  }, []);

  // Ensure user profile exists in Firestore after sign-in / registration (deduplicated per uid)
  const ensureUserProfile = useCallback(async (user: User, preferredUsername?: string) => {
    const existingFlight = profileInFlightRef.current[user.uid];
    if (existingFlight && !preferredUsername) {
      return existingFlight;
    }

    const run = async (): Promise<UserProfile> => {
      const userRef = doc(db, 'users', user.uid);
      let snap;
      try {
        snap = await getDoc(userRef);
      } catch (error) {
        const cached = readCachedJson<UserProfile>(CACHED_PROFILE_KEY);
        if (cached && cached.uid === user.uid && (cached.status === 'active' || cached.role === 'admin')) {
          return cached;
        }
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      }

      const isVerifiedBootstrapAdmin =
        user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() && user.emailVerified;

      if (!snap.exists()) {
        const rawName = (
          preferredUsername ||
          user.displayName ||
          user.email?.split('@')[0] ||
          'فني جديد'
        )
          .trim()
          .slice(0, 60);
        const cleanName = rawName.length >= 2 ? rawName : `${rawName || 'فني'} -`.slice(0, 60);

        const rawEmail = (user.email ?? '').trim().toLowerCase().slice(0, 160);
        const cleanEmail = rawEmail.length >= 5 ? rawEmail : `user-${user.uid.slice(0, 8)}@local.app`;

        const newProfile = {
          uid: user.uid,
          username: cleanName,
          email: cleanEmail,
          role: isVerifiedBootstrapAdmin ? 'admin' : 'technician',
          status: isVerifiedBootstrapAdmin ? 'active' : 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        try {
          await setDoc(userRef, newProfile);
        } catch (error) {
          // If a concurrent call already created the profile, read and return it instead of failing
          try {
            const retrySnap = await getDoc(userRef);
            if (retrySnap.exists()) {
              return retrySnap.data() as UserProfile;
            }
          } catch {
            // Fall through to structured error
          }
          handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`);
        }

        if (isVerifiedBootstrapAdmin) {
          try {
            await setDoc(doc(db, 'admins', user.uid), {
              uid: user.uid,
              grantedBy: user.uid,
              createdAt: serverTimestamp(),
            });
          } catch {
            // Admin marker may already exist or not be needed for bootstrap email
          }
        }

        return {
          uid: newProfile.uid,
          username: newProfile.username,
          email: newProfile.email,
          role: newProfile.role as UserRole,
          status: newProfile.status as UserStatus,
        };
      }

      const existingData = snap.data() as UserProfile;

      // Ensure verified bootstrap owner also has admin marker if needed
      if (isVerifiedBootstrapAdmin && existingData.role === 'admin') {
        try {
          const markerSnap = await getDoc(doc(db, 'admins', user.uid));
          if (!markerSnap.exists()) {
            await setDoc(doc(db, 'admins', user.uid), {
              uid: user.uid,
              grantedBy: user.uid,
              createdAt: serverTimestamp(),
            });
          }
        } catch {
          // Non-blocking
        }
      }

      return existingData;
    };

    const promise = run().finally(() => {
      if (profileInFlightRef.current[user.uid] === promise) {
        delete profileInFlightRef.current[user.uid];
      }
    });
    profileInFlightRef.current[user.uid] = promise;
    return promise;
  }, []);

  // Handle redirect result if returning from mobile Google redirect login
  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      setAuthError(mapAuthErrorLocalized(err, langRef.current));
    });
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setProfileLoadError(null);
        setAdminUsers([]);
        setServiceLogs([]);
        setChatMessages([]);
        setCustomBrands([]);
        setCustomCodes([]);
        setAuthReady(true);
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);
      setProfileLoadError(null);
      try {
        const loadedProfile = await ensureUserProfile(user);
        setProfile(loadedProfile);
        cacheActiveProfile(loadedProfile);
      } catch (err) {
        const cached = readCachedJson<UserProfile>(CACHED_PROFILE_KEY);
        if (cached && cached.uid === user.uid && (cached.status === 'active' || cached.role === 'admin')) {
          setProfile(cached);
          setProfileLoadError(null);
        } else {
          console.error('Failed to load profile:', err);
          setProfile(null);
          setProfileLoadError(
            langRef.current === 'fr'
              ? 'Impossible de charger les données de votre compte. Vérifiez votre connexion Internet et réessayez.'
              : langRef.current === 'en'
              ? 'Unable to load your account data. Check your internet connection and try again.'
              : 'تعذر تحميل بيانات حسابك من الخادم. تحقق من الاتصال بالإنترنت ثم اضغط «إعادة المحاولة».'
          );
        }
      } finally {
        setProfileLoading(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, [ensureUserProfile, cacheActiveProfile]);

  // Live profile listener so when Admin activates a pending technician, the gate unlocks automatically!
  const currentUid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !currentUid) return;
    const unsub = onSnapshot(
      doc(db, 'users', currentUid),
      (snap) => {
        if (snap.exists()) {
          const nextProfile = snap.data() as UserProfile;
          setProfile(nextProfile);
          cacheActiveProfile(nextProfile);
          setProfileLoadError(null);
        }
      },
      (error) => {
        logFirestoreError(error, OperationType.GET, `users/${currentUid}`);
      }
    );
    return unsub;
  }, [authReady, currentUid, cacheActiveProfile]);

  const isAdmin = profile?.role === 'admin';
  const isAuthorized = Boolean(profile && (profile.status === 'active' || isAdmin));

  // Subscribe to Custom Brands & Series for active technicians / admins
  useEffect(() => {
    if (!authReady || !currentUid || !isAuthorized) return;
    const path = 'customBrands';
    const q = query(collection(db, path), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Brand[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nameAr: data.nameAr ?? d.id,
            nameEn: data.nameEn ?? d.id,
            origin: data.origin ?? '',
            commonTypes: ['سبليت', 'إنفرتر'],
            codeFormatHint: data.codeFormatHint ?? '',
            systemType:
              data.systemType === 'multi_split' || data.systemType === 'hvac'
                ? data.systemType
                : 'split',
            series: Array.isArray(data.series)
              ? data.series.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
              : [],
            logoUrl: typeof data.logoUrl === 'string' ? data.logoUrl : undefined,
            seriesLogos: sanitizeSeriesLogos(data.seriesLogos),
            models: sanitizeModelList(data.models),
            seriesModels: sanitizeSeriesModels(data.seriesModels),
            isCustom: data.isOverride ? false : true,
            isOverride: Boolean(data.isOverride),
            isDeleted: Boolean(data.isDeleted),
          };
        });
        setCustomBrands(list);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, currentUid, isAuthorized]);

  // Subscribe to Custom Error Codes for active technicians / admins
  useEffect(() => {
    if (!authReady || !currentUid || !isAuthorized) return;
    const path = 'customErrorCodes';
    const q = query(collection(db, path), limit(1000));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ErrorCode[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            code: data.code ?? '',
            brandId: data.brandId ?? 'lg',
            systemType:
              data.systemType === 'multi_split' ||
              data.systemType === 'hvac' ||
              data.systemType === 'split'
                ? data.systemType
                : undefined,
            series: typeof data.series === 'string' && data.series.trim() ? data.series.trim() : undefined,
            model: typeof data.model === 'string' && data.model.trim() ? data.model.trim() : undefined,
            category: (data.category ?? 'sensors') as FaultCategory,
            severity: (data.severity ?? 'warning') as SeverityLevel,
            componentId: (data.componentId ?? 'indoor_pcb') as AcComponentId,
            unitTypes: ['سبليت', 'إنفرتر'],
            title: data.title ?? '',
            summary: data.summary ?? '',
            causes: Array.isArray(data.causes) && data.causes.length > 0 ? data.causes : ['حسب الفحص الميداني'],
            checkSteps:
              Array.isArray(data.checkSteps) && data.checkSteps.length > 0
                ? data.checkSteps
                : ['افحص التوصيلات والقياسات المرجعية.'],
            measurements: [],
            safetyNote: data.safetyNote ?? 'افصل التيار الكهربائي قبل الفحص.',
            commonPart: data.commonPart ?? 'حسب الفحص الميداني',
            ledBlink: typeof data.ledBlink === 'string' && data.ledBlink.trim() ? data.ledBlink.trim() : undefined,
            isCustom: data.isOverride ? false : true,
            isOverride: Boolean(data.isOverride),
            isDeleted: Boolean(data.isDeleted),
          };
        });
        setCustomCodes(list);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, currentUid, isAuthorized]);

  // Subscribe to Service Logs (Admins manage all; active technicians have read-only access)
  useEffect(() => {
    if (!authReady || !currentUid || !isAuthorized) return;
    const path = 'serviceLogs';
    const q = query(collection(db, path), limit(200));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ServiceLogEntry[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerId: data.ownerId ?? '',
              ownerUsername: data.ownerUsername ?? 'فني',
              date: data.date ?? '',
              siteName: data.siteName ?? '',
              brandId: data.brandId ?? 'lg',
              model: data.model ?? '',
              code: data.code ?? '—',
              diagnosis: data.diagnosis ?? '',
              actionTaken: data.actionTaken ?? '',
              status: (data.status ?? 'resolved') as ServiceLogEntry['status'],
              technicianNote: data.technicianNote ?? '',
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        setServiceLogs(list);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, currentUid, isAuthorized, isAdmin]);

  // Subscribe to Technicians Chat messages (works offline via IndexedDB persistent cache)
  useEffect(() => {
    if (!authReady || !currentUid || !isAuthorized) return;
    const path = 'chatMessages';
    const q = query(collection(db, path), orderBy('clientCreatedAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const list: ChatMessage[] = snap.docs
          .map((d) => {
            const data = d.data();
            const topicRaw = data.topic;
            const topic: ChatTopic =
              topicRaw === 'faults' || topicRaw === 'ideas' || topicRaw === 'tips'
                ? topicRaw
                : 'general';
            return {
              id: d.id,
              authorId: data.authorId ?? '',
              authorName: data.authorName ?? 'فني',
              authorRole: (data.authorRole === 'admin' ? 'admin' : 'technician') as UserRole,
              topic,
              text: data.text ?? '',
              brandTag: typeof data.brandTag === 'string' && data.brandTag ? data.brandTag : undefined,
              codeTag: typeof data.codeTag === 'string' && data.codeTag ? data.codeTag : undefined,
              replyToId: typeof data.replyToId === 'string' && data.replyToId ? data.replyToId : undefined,
              replyToAuthor:
                typeof data.replyToAuthor === 'string' && data.replyToAuthor
                  ? data.replyToAuthor
                  : undefined,
              replyToSnippet:
                typeof data.replyToSnippet === 'string' && data.replyToSnippet
                  ? data.replyToSnippet
                  : undefined,
              attachmentKind:
                data.attachmentKind === 'image' ||
                data.attachmentKind === 'video' ||
                data.attachmentKind === 'file'
                  ? (data.attachmentKind as ChatAttachmentKind)
                  : undefined,
              attachmentName:
                typeof data.attachmentName === 'string' && data.attachmentName
                  ? data.attachmentName
                  : undefined,
              attachmentMime:
                typeof data.attachmentMime === 'string' && data.attachmentMime
                  ? data.attachmentMime
                  : undefined,
              attachmentSize:
                typeof data.attachmentSize === 'number' && data.attachmentSize >= 0
                  ? data.attachmentSize
                  : undefined,
              attachmentSource:
                data.attachmentSource === 'storage' ||
                data.attachmentSource === 'firestore' ||
                data.attachmentSource === 'link'
                  ? (data.attachmentSource as ChatAttachmentSource)
                  : undefined,
              attachmentUrl:
                typeof data.attachmentUrl === 'string' && data.attachmentUrl
                  ? data.attachmentUrl
                  : undefined,
              attachmentId:
                typeof data.attachmentId === 'string' && data.attachmentId
                  ? data.attachmentId
                  : undefined,
              attachmentStoragePath:
                typeof data.attachmentStoragePath === 'string' && data.attachmentStoragePath
                  ? data.attachmentStoragePath
                  : undefined,
              clientCreatedAt:
                typeof data.clientCreatedAt === 'number' && data.clientCreatedAt > 0
                  ? data.clientCreatedAt
                  : Date.now(),
              hasPendingWrites: d.metadata.hasPendingWrites,
            };
          })
          .reverse();
        setChatMessages(list);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, currentUid, isAuthorized]);

  // Subscribe to manually entered NTC sensor specs per brand/model (cached offline)
  useEffect(() => {
    if (!authReady || !currentUid || !isAuthorized) return;
    const path = 'ntcSpecs';
    const q = query(collection(db, path), limit(300));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: NtcSpec[] = snap.docs.map((d) => {
          const data = d.data();
          const stRaw = data.sensorType;
          const sensorType: NtcSensorType =
            stRaw === 'room' || stRaw === 'evap' || stRaw === 'cond' || stRaw === 'discharge'
              ? stRaw
              : 'other';
          return {
            id: d.id,
            brandId: typeof data.brandId === 'string' ? data.brandId : '',
            model: typeof data.model === 'string' ? data.model : '',
            sensorType,
            r25: typeof data.r25 === 'number' ? data.r25 : 10,
            beta: typeof data.beta === 'number' ? data.beta : 3435,
            note: typeof data.note === 'string' && data.note ? data.note : undefined,
            createdBy: typeof data.createdBy === 'string' ? data.createdBy : '',
          };
        });
        setNtcSpecs(list);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, currentUid, isAuthorized]);

  // Admin-only: live list of all registered technicians
  useEffect(() => {
    if (!authReady || !currentUid || !isAdmin) return;
    const path = 'users';
    const q = query(collection(db, path), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAdminUsersError(null);
        setAdminUsers(snap.docs.map((d) => d.data() as UserProfile));
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
        const code = (error as { code?: string })?.code ?? '';
        setAdminUsersError(
          code === 'permission-denied'
            ? langRef.current === 'fr'
              ? 'Accès refusé à la liste des inscriptions. Vérifiez que vous êtes connecté avec votre compte Google administrateur vérifié (ba34rca@gmail.com).'
              : langRef.current === 'en'
              ? 'Access denied to registration list. Ensure you are signed in with the verified admin Google account (ba34rca@gmail.com).'
              : 'تعذر جلب قائمة طلبات التسجيل بسبب صلاحية الحساب. تأكد من تسجيل الدخول بحساب Google الموثق للإدارة (ba34rca@gmail.com).'
            : langRef.current === 'fr'
            ? 'Impossible de synchroniser les demandes d’inscription pour le moment. Appuyez sur Actualiser.'
            : langRef.current === 'en'
            ? 'Unable to sync registration requests right now. Tap Refresh.'
            : 'تعذر تحديث قائمة طلبات التسجيل حالياً. اضغط على زر «تحديث» للمحاولة مجدداً.'
        );
      }
    );
    return unsub;
  }, [authReady, currentUid, isAdmin]);

  const handleRefreshAdminUsers = useCallback(async () => {
    if (!isAdmin) return;
    setAdminUsersRefreshing(true);
    setAdminUsersError(null);
    try {
      const snap = await getDocsFromServer(query(collection(db, 'users'), limit(200)));
      setAdminUsers(snap.docs.map((d) => d.data() as UserProfile));
    } catch (error) {
      logFirestoreError(error, OperationType.LIST, 'users');
      const code = (error as { code?: string })?.code ?? '';
      setAdminUsersError(
        code === 'permission-denied'
          ? langRef.current === 'fr'
            ? 'Accès refusé (permission-denied). Connectez-vous avec votre compte Google vérifié (ba34rca@gmail.com).'
            : langRef.current === 'en'
            ? 'Access denied (permission-denied). Sign in with your verified Google account (ba34rca@gmail.com).'
            : 'تم رفض الوصول لقائمة المستخدمين (permission-denied). تأكد من الدخول بحساب Google الموثق (ba34rca@gmail.com).'
          : langRef.current === 'fr'
          ? 'Échec de l’actualisation depuis le serveur. Vérifiez votre connexion Internet.'
          : langRef.current === 'en'
          ? 'Failed to refresh from server. Check your internet connection.'
          : 'تعذر التحديث من الخادم. تحقق من الاتصال بالإنترنت وأعد المحاولة.'
      );
    } finally {
      setAdminUsersRefreshing(false);
    }
  }, [isAdmin]);

  // Guard: kick non-admin out of admin view
  useEffect(() => {
    if (activeView === 'admin' && !isAdmin) {
      setActiveView('codes');
    }
  }, [activeView, isAdmin]);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    if (!isAuthorized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthorized]);

  // Auth Actions
  const handleLoginEmail = async (email: string, password: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError(mapAuthErrorLocalized(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegisterEmail = async (username: string, email: string, password: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: username });
      const created = await ensureUserProfile(cred.user, username);
      setProfile(created);
    } catch (err) {
      setAuthError(mapAuthErrorLocalized(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginGoogle = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      // On mobile browsers or installed PWAs where popups are blocked, fall back to redirect
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setAuthError(mapAuthErrorLocalized(redirectErr, lang));
        }
      } else {
        setAuthError(mapAuthErrorLocalized(err, lang));
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRetryProfileLoad = async () => {
    if (!firebaseUser) return;
    setProfileLoading(true);
    setProfileLoadError(null);
    try {
      const loadedProfile = await ensureUserProfile(firebaseUser);
      setProfile(loadedProfile);
    } catch (err) {
      console.error('Retry profile load failed:', err);
      setProfileLoadError(
        t(
          'تعذر تحميل بيانات حسابك. تحقق من اتصال الإنترنت وأعد المحاولة.',
          'Impossible de charger les données de votre compte. Vérifiez votre connexion Internet.',
          'Unable to load your account data. Check your internet connection.'
        )
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthBusy(true);
    try {
      writeCachedJson(CACHED_PROFILE_KEY, null);
      await signOut(auth);
      setActiveView('codes');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshStatus = async () => {
    if (!firebaseUser) return;
    setAuthBusy(true);
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateOwnUsername = async (newUsername: string) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    setAuthBusy(true);
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        username: newUsername.slice(0, 60),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setAuthBusy(false);
    }
  };

  // Admin Management Handlers
  const handleUpdateUserStatus = async (uid: string, status: UserStatus) => {
    if (!profile) return;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        status,
        reviewedBy: profile.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleUpdateUserRole = async (uid: string, role: UserRole) => {
    if (!profile) return;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        role,
        reviewedBy: profile.uid,
        updatedAt: serverTimestamp(),
      });
      if (role === 'admin') {
        await setDoc(doc(db, 'admins', uid), {
          uid,
          grantedBy: profile.uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(doc(db, 'admins', uid));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleUpdateUserNote = async (uid: string, note: string) => {
    if (!profile) return;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        adminNote: note.slice(0, 300),
        reviewedBy: profile.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteUser = async (uid: string) => {
    const path = `users/${uid}`;
    try {
      await deleteDoc(doc(db, 'users', uid));
      try {
        await deleteDoc(doc(db, 'admins', uid));
      } catch {
        // Ignore if not an admin
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSaveSettings = async (next: PublicSettings) => {
    if (!profile) return;
    const path = 'settings/public';
    const docData: Record<string, unknown> = {
      allowRegistration: next.allowRegistration,
      maintenanceMode: next.maintenanceMode,
      announcement: (next.announcement ?? '').slice(0, 400),
      appName: (next.appName ?? '').trim().slice(0, 60),
      tagline: (next.tagline ?? '').trim().slice(0, 80),
      websiteUrl: (next.websiteUrl ?? '').trim().slice(0, 200),
      logoUrl: (next.logoUrl ?? '').trim().slice(0, 1000),
      heroImageUrl: (next.heroImageUrl ?? '').trim().slice(0, 1000),
      pressureUnit: next.pressureUnit === 'psi' ? 'psi' : 'bar',
      tempUnit: next.tempUnit === 'F' ? 'F' : 'C',
      sectionDescSplit: (next.sectionDescSplit ?? '').trim().slice(0, 160),
      sectionDescMultiSplit: (next.sectionDescMultiSplit ?? '').trim().slice(0, 160),
      sectionDescHvac: (next.sectionDescHvac ?? '').trim().slice(0, 160),
      updatedBy: profile.uid,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'settings', 'public'), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleSaveSectionDescriptions = async (descs: Record<SystemType, string>) => {
    await handleSaveSettings({
      ...settings,
      sectionDescSplit: (descs.split ?? '').trim().slice(0, 160),
      sectionDescMultiSplit: (descs.multi_split ?? '').trim().slice(0, 160),
      sectionDescHvac: (descs.hvac ?? '').trim().slice(0, 160),
    });
  };

  const handleSaveBrand = async (payload: {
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
  }): Promise<string | void> => {
    if (!profile) return;
    const rawSlug = (payload.id || payload.nameEn || payload.nameAr)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    const brandId =
      rawSlug && /^[a-z0-9_-]+$/.test(rawSlug)
        ? rawSlug
        : `brand-${Date.now().toString(36)}`;
    const path = `customBrands/${brandId}`;
    const docRef = doc(db, 'customBrands', brandId);
    const cleanSeries = payload.series
      .map((s) => s.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 30);
    const rawLogo = (payload.logoUrl ?? '').trim().slice(0, 1000);
    const cleanLogoUrl = rawLogo && isSafeMediaUrl(rawLogo) ? rawLogo : '';
    const cleanSeriesLogos = sanitizeSeriesLogos(payload.seriesLogos);
    const cleanModels = sanitizeModelList(payload.models, 40);
    const cleanSeriesModels = sanitizeSeriesModels(payload.seriesModels);

    try {
      const existingSnap = await getDoc(docRef);
      const isOverride = builtInBrandIdSet.has(brandId);
      const existingSystem = existingSnap.exists() ? existingSnap.data()?.systemType : undefined;
      const resolvedSystemType: SystemType =
        payload.systemType === 'multi_split' ||
        payload.systemType === 'hvac' ||
        payload.systemType === 'split'
          ? payload.systemType
          : existingSystem === 'multi_split' || existingSystem === 'hvac'
          ? existingSystem
          : 'split';
      if (existingSnap.exists()) {
        await updateDoc(docRef, {
          nameAr: payload.nameAr.slice(0, 60),
          nameEn: payload.nameEn.slice(0, 60),
          origin: payload.origin.slice(0, 60),
          codeFormatHint: payload.codeFormatHint.slice(0, 100),
          systemType: resolvedSystemType,
          series: cleanSeries,
          logoUrl: cleanLogoUrl,
          seriesLogos: cleanSeriesLogos,
          models: cleanModels,
          seriesModels: cleanSeriesModels,
          isOverride,
          isDeleted: false,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          nameAr: payload.nameAr.slice(0, 60),
          nameEn: payload.nameEn.slice(0, 60),
          origin: payload.origin.slice(0, 60),
          codeFormatHint: payload.codeFormatHint.slice(0, 100),
          systemType: resolvedSystemType,
          series: cleanSeries,
          logoUrl: cleanLogoUrl,
          seriesLogos: cleanSeriesLogos,
          models: cleanModels,
          seriesModels: cleanSeriesModels,
          isOverride,
          isDeleted: false,
          createdBy: profile.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return brandId;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDeleteAnyBrand = async (brand: Brand) => {
    if (!profile || !isAdmin) return;
    const path = `customBrands/${brand.id}`;
    const docRef = doc(db, 'customBrands', brand.id);
    try {
      if (brand.isCustom) {
        await deleteDoc(docRef);
      } else {
        const existingSnap = await getDoc(docRef);
        const rawLogo = (brand.logoUrl ?? '').trim().slice(0, 1000);
        const baseFields = {
          nameAr: (brand.nameAr || brand.id).slice(0, 60),
          nameEn: (brand.nameEn || brand.id).slice(0, 60),
          origin: (brand.origin ?? '').slice(0, 60),
          codeFormatHint: (brand.codeFormatHint ?? '').slice(0, 100),
          systemType: brand.systemType ?? 'split',
          series: (brand.series ?? []).map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 30),
          logoUrl: rawLogo && isSafeMediaUrl(rawLogo) ? rawLogo : '',
          seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
          models: sanitizeModelList(brand.models),
          seriesModels: sanitizeSeriesModels(brand.seriesModels),
          isOverride: true,
          isDeleted: true,
        };
        if (existingSnap.exists()) {
          await updateDoc(docRef, {
            ...baseFields,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...baseFields,
            createdBy: profile.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (brandFilter === brand.id) {
        setBrandFilter('all');
        setSeriesFilter('all');
        setBrowseStep('brands');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleRestoreBrand = async (brandId: string) => {
    if (!isAdmin) return;
    const path = `customBrands/${brandId}`;
    try {
      await deleteDoc(doc(db, 'customBrands', brandId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  /** Reset a built-in brand by deleting its Firestore brand override and ALL custom/overridden/deleted error code docs linked to it. */
  const handleResetBuiltInBrandToDefaults = async (brandId: string) => {
    if (!isAdmin || !builtInBrandIdSet.has(brandId)) return;

    const builtInIdsForBrand = new Set(
      ERROR_CODES.filter((c) => c.brandId === brandId).map((c) => c.id)
    );
    const codeIdsToDelete = new Set<string>();

    // Collect from live state (covers built-in codes even if moved to another brandId)
    for (const c of customCodes) {
      if (builtInIdsForBrand.has(c.id) || c.brandId === brandId) {
        codeIdsToDelete.add(c.id);
      }
    }

    // Also fetch fresh from Firestore by brandId so no stale/uncached doc is missed
    try {
      const serverSnap = await getDocsFromServer(
        query(collection(db, 'customErrorCodes'), where('brandId', '==', brandId))
      );
      for (const d of serverSnap.docs) {
        codeIdsToDelete.add(d.id);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'customErrorCodes');
      return;
    }

    const refsToDelete = [
      ...Array.from(codeIdsToDelete).map((id) => doc(db, 'customErrorCodes', id)),
      doc(db, 'customBrands', brandId),
    ];

    try {
      const CHUNK_SIZE = 400;
      for (let i = 0; i < refsToDelete.length; i += CHUNK_SIZE) {
        const batch = writeBatch(db);
        for (const ref of refsToDelete.slice(i, i + CHUNK_SIZE)) {
          batch.delete(ref);
        }
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `customBrands/${brandId}`);
      return;
    }

    if (brandFilter === brandId) {
      setSeriesFilter('all');
      setModelFilter('all');
      setConfirmSectionDelete(false);
      setShowSeriesRenameEditor(false);
      setSeriesRenameDraft('');
      setSeriesRenameError(null);
    }
  };

  const handleQuickAddSeries = async (brand: Brand, seriesName: string, modelsInput?: string) => {
    const clean = seriesName.trim().slice(0, 60);
    if (!clean) return;
    const current = brand.series ?? [];
    if (current.some((s) => s.trim().toLowerCase() === clean.toLowerCase())) return;
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const additions = (modelsInput ?? '')
      .split(/[,،]/)
      .map((m) => m.trim())
      .filter(Boolean);
    if (additions.length > 0) {
      const key = normalizeSeriesKey(clean);
      nextSeriesModels[key] = sanitizeModelList([...(nextSeriesModels[key] ?? []), ...additions], 40);
    }
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      series: [...current, clean],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: sanitizeModelList(brand.models),
      seriesModels: nextSeriesModels,
    });
  };

  const handleQuickRemoveSeries = async (brand: Brand, seriesName: string) => {
    const next = (brand.series ?? []).filter(
      (s) => s.trim().toLowerCase() !== seriesName.trim().toLowerCase()
    );
    const nextLogos = { ...sanitizeSeriesLogos(brand.seriesLogos) };
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const key = normalizeSeriesKey(seriesName);
    delete nextLogos[key];
    delete nextSeriesModels[key];
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      series: next,
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: nextLogos,
      models: sanitizeModelList(brand.models),
      seriesModels: nextSeriesModels,
    });
  };

  const buildSafeCodeDocFields = (
    code: ErrorCode,
    overrides?: { series?: string; isDeleted?: boolean }
  ): Record<string, unknown> => {
    const validCategories: FaultCategory[] = [
      'sensors',
      'electrical',
      'refrigerant',
      'compressor',
      'fan',
      'drain',
      'pcb',
      'communication',
    ];
    const validComponents: AcComponentId[] = [
      'indoor_pcb',
      'room_sensor',
      'evap_sensor',
      'indoor_fan',
      'drain_system',
      'comm_cable',
      'refrigerant_pipes',
      'outdoor_pcb',
      'compressor',
      'outdoor_fan',
      'cond_sensor',
      'four_way_valve',
    ];
    const validSeverities = ['critical', 'warning', 'info'] as const;
    const validSystems: SystemType[] = ['split', 'multi_split', 'hvac'];

    const safeCode = (code.code || 'ERR').trim().slice(0, 30) || 'ERR';
    const rawTitle = (code.title || safeCode).trim();
    const safeTitle = (rawTitle.length >= 2 ? rawTitle : `${safeCode} - fault`).slice(0, 160);
    const rawSys = code.systemType ?? brandMap[code.brandId]?.systemType ?? 'split';
    const safeSystem: SystemType = validSystems.includes(rawSys) ? rawSys : 'split';
    const safeCategory: FaultCategory = validCategories.includes(code.category)
      ? code.category
      : 'pcb';
    const safeComponent: AcComponentId = validComponents.includes(code.componentId)
      ? code.componentId
      : 'indoor_pcb';
    const rawSev = code.severity ?? 'warning';
    const safeSeverity = (validSeverities as readonly string[]).includes(rawSev)
      ? rawSev
      : 'warning';

    return {
      code: safeCode,
      brandId: (code.brandId || 'unknown').trim().slice(0, 40) || 'unknown',
      systemType: safeSystem,
      category: safeCategory,
      severity: safeSeverity,
      componentId: safeComponent,
      title: safeTitle,
      summary: (code.summary || '').slice(0, 600),
      causes: (code.causes ?? []).slice(0, 15).map((s) => String(s).slice(0, 400)),
      checkSteps: (code.checkSteps ?? []).slice(0, 20).map((s) => String(s).slice(0, 400)),
      safetyNote: (code.safetyNote || '').slice(0, 300),
      commonPart: (code.commonPart || '').slice(0, 120),
      series: (overrides?.series ?? code.series ?? '').trim().slice(0, 60),
      model: (code.model ?? '').trim().slice(0, 80),
      ledBlink: (code.ledBlink ?? '').trim().slice(0, 100),
      isOverride: builtInCodeIdSet.has(code.id),
      isDeleted: overrides?.isDeleted ?? false,
    };
  };

  const handleRenameSection = async (brand: Brand, oldSeriesKey: string, newName: string) => {
    if (!profile || !isAdmin) return;
    const cleanName = newName.trim().slice(0, 60);
    if (!cleanName) return;
    const isGeneral = oldSeriesKey === GENERAL_SERIES_KEY;
    if (!isGeneral && oldSeriesKey.trim() === cleanName) return;

    const oldFold = foldSeriesKey(oldSeriesKey);
    const newFold = foldSeriesKey(cleanName);
    const existingBrandSeries = seriesByBrand[brand.id] ?? [];
    const collidesWithOtherSeries = existingBrandSeries.some(
      (s) => foldSeriesKey(s) === newFold && (isGeneral || foldSeriesKey(s) !== oldFold)
    );
    if (collidesWithOtherSeries) {
      setSeriesRenameError(
        t(
          'يوجد قسم آخر بنفس هذا الاسم. اختر اسماً مختلفاً لتجنب اختلاط الأكواد.',
          'Une autre série porte déjà ce nom. Choisissez un nom différent pour éviter tout mélange.',
          'Another series already has this name. Choose a different name to avoid mixing codes.'
        )
      );
      return;
    }
    setSeriesRenameError(null);

    const newKey = normalizeSeriesKey(cleanName);
    const oldKey = normalizeSeriesKey(oldSeriesKey);
    const existingDocIds = new Set(customCodes.map((c) => c.id));

    const matchingCodes = allErrorCodes.filter((c) => {
      if (c.brandId !== brand.id) return false;
      const s = (c.series ?? '').trim();
      return isGeneral ? !s : foldSeriesKey(s) === oldFold;
    });

    try {
      const CHUNK_SIZE = 400;
      for (let i = 0; i < matchingCodes.length; i += CHUNK_SIZE) {
        const batch = writeBatch(db);
        for (const code of matchingCodes.slice(i, i + CHUNK_SIZE)) {
          const docRef = doc(db, 'customErrorCodes', code.id);
          const fields = buildSafeCodeDocFields(code, { series: cleanName, isDeleted: false });
          if (existingDocIds.has(code.id)) {
            batch.update(docRef, {
              ...fields,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(docRef, {
              ...fields,
              createdBy: profile.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'customErrorCodes');
      return;
    }

    const currentSeries = brand.series ?? [];
    const nextSeries: string[] = [];
    const seen = new Set<string>();
    const pushUnique = (val: string) => {
      const tVal = val.trim();
      if (!tVal) return;
      const k = foldSeriesKey(tVal);
      if (seen.has(k)) return;
      seen.add(k);
      nextSeries.push(tVal);
    };
    for (const s of currentSeries) {
      if (!isGeneral && foldSeriesKey(s) === oldFold) {
        pushUnique(cleanName);
      } else {
        pushUnique(s);
      }
    }
    pushUnique(cleanName);

    const nextLogos = { ...sanitizeSeriesLogos(brand.seriesLogos) };
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    if (!isGeneral && oldKey !== newKey) {
      if (nextLogos[oldKey] && !nextLogos[newKey]) {
        nextLogos[newKey] = nextLogos[oldKey];
      }
      delete nextLogos[oldKey];
      if (nextSeriesModels[oldKey]) {
        nextSeriesModels[newKey] = sanitizeModelList(
          [...(nextSeriesModels[newKey] ?? []), ...nextSeriesModels[oldKey]],
          40
        );
        delete nextSeriesModels[oldKey];
      }
    }

    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      series: nextSeries,
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: nextLogos,
      models: sanitizeModelList(brand.models),
      seriesModels: nextSeriesModels,
    });

    if (
      brandFilter === brand.id &&
      (seriesFilter === oldSeriesKey || (isGeneral && seriesFilter === 'all'))
    ) {
      setSeriesFilter(cleanName);
      setShowSeriesRenameEditor(false);
      setSeriesRenameDraft('');
    }
  };

  const handleDeleteSection = async (brand: Brand, seriesKey: string) => {
    if (!profile || !isAdmin) return;
    const isGeneral = seriesKey === GENERAL_SERIES_KEY;
    const targetFold = foldSeriesKey(seriesKey);
    const existingDocIds = new Set(customCodes.map((c) => c.id));

    const matchingCodes = allErrorCodes.filter((c) => {
      if (c.brandId !== brand.id) return false;
      const s = (c.series ?? '').trim();
      return isGeneral ? !s : foldSeriesKey(s) === targetFold;
    });
    const deletedIdSet = new Set(matchingCodes.map((c) => c.id));

    try {
      const CHUNK_SIZE = 400;
      for (let i = 0; i < matchingCodes.length; i += CHUNK_SIZE) {
        const batch = writeBatch(db);
        for (const code of matchingCodes.slice(i, i + CHUNK_SIZE)) {
          const docRef = doc(db, 'customErrorCodes', code.id);
          if (!builtInCodeIdSet.has(code.id)) {
            batch.delete(docRef);
          } else {
            const fields = buildSafeCodeDocFields(code, { isDeleted: true });
            if (existingDocIds.has(code.id)) {
              batch.update(docRef, {
                ...fields,
                updatedAt: serverTimestamp(),
              });
            } else {
              batch.set(docRef, {
                ...fields,
                createdBy: profile.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
          }
        }
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'customErrorCodes');
      return;
    }

    if (modalCodeId && deletedIdSet.has(modalCodeId)) setModalCodeId(null);
    if (selectedCodeId && deletedIdSet.has(selectedCodeId)) setSelectedCodeId('');

    if (!isGeneral) {
      await handleQuickRemoveSeries(brand, seriesKey);
    }

    if (
      brandFilter === brand.id &&
      (seriesFilter === seriesKey || (isGeneral && seriesFilter === 'all'))
    ) {
      setConfirmSectionDelete(false);
      setShowSeriesRenameEditor(false);
      setSeriesRenameDraft('');
      setSeriesFilter('all');
      setModelFilter('all');
      const remainingNamedSeries = (seriesByBrand[brand.id] ?? []).filter(
        (s) => isGeneral || foldSeriesKey(s) !== targetFold
      );
      if (remainingNamedSeries.length > 0) {
        setBrowseStep('series');
      } else {
        setBrowseStep('brands');
        setBrandFilter('all');
      }
    }
  };

  useEffect(() => {
    if (!confirmSectionDelete) return;
    const timer = window.setTimeout(() => setConfirmSectionDelete(false), 4500);
    return () => window.clearTimeout(timer);
  }, [confirmSectionDelete]);

  useEffect(() => {
    if (!confirmDeleteCodeId) return;
    const timer = window.setTimeout(() => setConfirmDeleteCodeId(null), 4500);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteCodeId]);

  const handleUpdateBrandLogo = async (brand: Brand, logoUrl: string) => {
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      series: brand.series ?? [],
      logoUrl,
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: sanitizeModelList(brand.models),
      seriesModels: sanitizeSeriesModels(brand.seriesModels),
    });
  };

  const handleUpdateSeriesLogo = async (brand: Brand, seriesName: string, logoUrl: string) => {
    const nextLogos = { ...sanitizeSeriesLogos(brand.seriesLogos) };
    const key = normalizeSeriesKey(seriesName);
    const trimmed = logoUrl.trim().slice(0, 1000);
    if (trimmed && isSafeMediaUrl(trimmed)) {
      nextLogos[key] = trimmed;
    } else {
      delete nextLogos[key];
    }
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: nextLogos,
      models: sanitizeModelList(brand.models),
      seriesModels: sanitizeSeriesModels(brand.seriesModels),
    });
  };

  const handleAddBrandModel = async (brand: Brand, modelInput: string) => {
    const additions = modelInput
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (additions.length === 0) return;
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      systemType: brand.systemType ?? 'split',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: sanitizeModelList([...(brand.models ?? []), ...additions], 40),
      seriesModels: sanitizeSeriesModels(brand.seriesModels),
    });
  };

  const handleRenameBrandModel = async (brand: Brand, oldName: string, newName: string) => {
    const cleanNew = newName.trim().slice(0, 80);
    if (!cleanNew || cleanNew.toLowerCase() === oldName.toLowerCase()) return;
    const replaced = sanitizeModelList(brand.models).map((m) =>
      m.toLowerCase() === oldName.toLowerCase() ? cleanNew : m
    );
    const nextModels = sanitizeModelList(replaced, 40);
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      systemType: brand.systemType ?? 'split',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: nextModels,
      seriesModels: sanitizeSeriesModels(brand.seriesModels),
    });
    if (modelFilter.toLowerCase() === oldName.toLowerCase()) {
      setModelFilter(cleanNew);
    }
  };

  const handleRemoveBrandModel = async (brand: Brand, modelName: string) => {
    const nextModels = sanitizeModelList(brand.models).filter(
      (m) => m.toLowerCase() !== modelName.toLowerCase()
    );
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      systemType: brand.systemType ?? 'split',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: nextModels,
      seriesModels: sanitizeSeriesModels(brand.seriesModels),
    });
    if (modelFilter.toLowerCase() === modelName.toLowerCase()) {
      setModelFilter('all');
    }
  };

  const handleAddSeriesModel = async (brand: Brand, seriesName: string, modelInput: string) => {
    const additions = modelInput
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (additions.length === 0) return;
    const key = normalizeSeriesKey(seriesName);
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    nextSeriesModels[key] = sanitizeModelList([...(nextSeriesModels[key] ?? []), ...additions], 40);
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      systemType: brand.systemType ?? 'split',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: sanitizeModelList(brand.models),
      seriesModels: nextSeriesModels,
    });
  };

  const handleRenameSeriesModel = async (
    brand: Brand,
    seriesName: string,
    oldName: string,
    newName: string
  ) => {
    const cleanNew = newName.trim().slice(0, 80);
    if (!cleanNew || cleanNew.toLowerCase() === oldName.toLowerCase()) return;
    const key = normalizeSeriesKey(seriesName);
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const replaced = (nextSeriesModels[key] ?? []).map((m) =>
      m.toLowerCase() === oldName.toLowerCase() ? cleanNew : m
    );
    nextSeriesModels[key] = sanitizeModelList(replaced, 40);
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      systemType: brand.systemType ?? 'split',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: sanitizeModelList(brand.models),
      seriesModels: nextSeriesModels,
    });
    if (modelFilter.toLowerCase() === oldName.toLowerCase()) {
      setModelFilter(cleanNew);
    }
  };

  const handleRemoveSeriesModel = async (brand: Brand, seriesName: string, modelName: string) => {
    const key = normalizeSeriesKey(seriesName);
    const nextSeriesModels = { ...sanitizeSeriesModels(brand.seriesModels) };
    const filtered = (nextSeriesModels[key] ?? []).filter(
      (m) => m.toLowerCase() !== modelName.toLowerCase()
    );
    if (filtered.length > 0) {
      nextSeriesModels[key] = filtered;
    } else {
      delete nextSeriesModels[key];
    }
    await handleSaveBrand({
      id: brand.id,
      nameAr: brand.nameAr,
      nameEn: brand.nameEn,
      origin: brand.origin ?? '',
      codeFormatHint: brand.codeFormatHint ?? '',
      systemType: brand.systemType ?? 'split',
      series: brand.series ?? [],
      logoUrl: brand.logoUrl ?? '',
      seriesLogos: sanitizeSeriesLogos(brand.seriesLogos),
      models: sanitizeModelList(brand.models),
      seriesModels: nextSeriesModels,
    });
    if (modelFilter.toLowerCase() === modelName.toLowerCase()) {
      setModelFilter('all');
    }
  };

  // Global Admin Error Code Editor Helpers
  const openCreateCodeModal = useCallback(
    (presets?: {
      brandId?: string;
      systemType?: SystemType;
      series?: string;
      model?: string;
      componentId?: AcComponentId;
      category?: FaultCategory;
    }) => {
      if (!isAdmin) return;
      setCodeEditorState({
        isOpen: true,
        mode: 'create',
        targetCode: null,
        presetBrandId: presets?.brandId,
        presetSystemType: presets?.systemType,
        presetSeries: presets?.series,
        presetModel: presets?.model,
        presetComponentId: presets?.componentId,
        presetCategory: presets?.category,
      });
    },
    [isAdmin]
  );

  const openEditCodeModal = useCallback(
    (code: ErrorCode) => {
      if (!isAdmin) return;
      setCodeEditorState({
        isOpen: true,
        mode: 'edit',
        targetCode: code,
      });
    },
    [isAdmin]
  );

  const closeCodeEditorModal = useCallback(() => {
    setCodeEditorState((prev) => ({ ...prev, isOpen: false, targetCode: null }));
  }, []);

  const builtInCodeIdSet = useMemo(() => new Set(ERROR_CODES.map((c) => c.id)), []);

  const handleSaveAnyCode = async (payload: CodeEditorPayload, targetCode?: ErrorCode | null) => {
    if (!profile || !isAdmin) return;
    const baseFields: Record<string, unknown> = {
      code: payload.code.slice(0, 30),
      brandId: payload.brandId.slice(0, 40),
      systemType: payload.systemType ?? 'split',
      category: payload.category,
      severity: payload.severity ?? 'warning',
      componentId: payload.componentId,
      title: payload.title.slice(0, 160),
      summary: payload.summary.slice(0, 600),
      causes: payload.causes.slice(0, 15).map((s) => s.slice(0, 400)),
      checkSteps: payload.checkSteps.slice(0, 20).map((s) => s.slice(0, 400)),
      safetyNote: payload.safetyNote.slice(0, 300),
      commonPart: payload.commonPart.slice(0, 120),
      series: payload.series && payload.series.trim() ? payload.series.trim().slice(0, 60) : '',
      model: payload.model && payload.model.trim() ? payload.model.trim().slice(0, 80) : '',
      ledBlink: payload.ledBlink && payload.ledBlink.trim() ? payload.ledBlink.trim().slice(0, 100) : '',
    };

    if (targetCode) {
      const id = targetCode.id;
      const isBuiltIn = builtInCodeIdSet.has(id);
      const path = `customErrorCodes/${id}`;
      const docRef = doc(db, 'customErrorCodes', id);
      try {
        const existingSnap = await getDoc(docRef);
        if (existingSnap.exists()) {
          await updateDoc(docRef, {
            ...baseFields,
            isOverride: isBuiltIn,
            isDeleted: false,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...baseFields,
            isOverride: isBuiltIn,
            isDeleted: false,
            createdBy: profile.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setSelectedCodeId(id);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
      return;
    }

    const path = 'customErrorCodes';
    try {
      const createdRef = await addDoc(collection(db, path), {
        ...baseFields,
        isOverride: false,
        isDeleted: false,
        createdBy: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSelectedCodeId(createdRef.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteOrHideCode = async (code: ErrorCode) => {
    if (!profile || !isAdmin) return;
    const isBuiltIn = builtInCodeIdSet.has(code.id);
    const path = `customErrorCodes/${code.id}`;
    const docRef = doc(db, 'customErrorCodes', code.id);

    try {
      if (!isBuiltIn) {
        await deleteDoc(docRef);
      } else {
        const existingSnap = await getDoc(docRef);
        const baseFields: Record<string, unknown> = {
          code: code.code.slice(0, 30),
          brandId: code.brandId.slice(0, 40),
          systemType: code.systemType ?? brandMap[code.brandId]?.systemType ?? 'split',
          category: code.category,
          severity: code.severity ?? 'warning',
          componentId: code.componentId,
          title: (code.title || code.code).slice(0, 160),
          summary: (code.summary || '').slice(0, 600),
          causes: (code.causes ?? []).slice(0, 15).map((s) => s.slice(0, 400)),
          checkSteps: (code.checkSteps ?? []).slice(0, 20).map((s) => s.slice(0, 400)),
          safetyNote: (code.safetyNote || '').slice(0, 300),
          commonPart: (code.commonPart || '').slice(0, 120),
          series: (code.series ?? '').slice(0, 60),
          ledBlink: (code.ledBlink ?? '').slice(0, 100),
          isOverride: true,
          isDeleted: true,
        };
        if (existingSnap.exists()) {
          await updateDoc(docRef, {
            ...baseFields,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...baseFields,
            createdBy: profile.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (modalCodeId === code.id) setModalCodeId(null);
      if (selectedCodeId === code.id) setSelectedCodeId('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleRestoreBuiltInCode = async (codeId: string) => {
    if (!isAdmin) return;
    const path = `customErrorCodes/${codeId}`;
    try {
      await deleteDoc(doc(db, 'customErrorCodes', codeId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Service Logs CRUD (Admin only — Firestore rules enforce the same restriction)
  const addServiceLog = async (entry: Omit<ServiceLogEntry, 'id' | 'ownerId' | 'ownerUsername'>) => {
    if (!profile || !isAdmin) return;
    const path = 'serviceLogs';
    try {
      await addDoc(collection(db, path), {
        ownerId: profile.uid,
        ownerUsername: profile.username.slice(0, 60),
        date: entry.date.slice(0, 20),
        siteName: entry.siteName.slice(0, 150),
        brandId: entry.brandId.slice(0, 40),
        model: entry.model.slice(0, 100),
        code: entry.code.slice(0, 40),
        diagnosis: entry.diagnosis.slice(0, 300),
        actionTaken: entry.actionTaken.slice(0, 300),
        status: entry.status,
        technicianNote: entry.technicianNote.slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateServiceLog = async (
    id: string,
    patch: Partial<
      Pick<
        ServiceLogEntry,
        'date' | 'siteName' | 'brandId' | 'model' | 'code' | 'diagnosis' | 'actionTaken' | 'status' | 'technicianNote'
      >
    >
  ) => {
    if (!isAdmin) return;
    const path = `serviceLogs/${id}`;
    const docData: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.date !== undefined) docData.date = patch.date.slice(0, 20);
    if (patch.siteName !== undefined) docData.siteName = patch.siteName.slice(0, 150);
    if (patch.brandId !== undefined) docData.brandId = patch.brandId.slice(0, 40);
    if (patch.model !== undefined) docData.model = patch.model.slice(0, 100);
    if (patch.code !== undefined) docData.code = patch.code.slice(0, 40);
    if (patch.diagnosis !== undefined) docData.diagnosis = patch.diagnosis.slice(0, 300);
    if (patch.actionTaken !== undefined) docData.actionTaken = patch.actionTaken.slice(0, 300);
    if (patch.status !== undefined) docData.status = patch.status;
    if (patch.technicianNote !== undefined) {
      docData.technicianNote = patch.technicianNote.slice(0, 500);
    }
    try {
      await updateDoc(doc(db, 'serviceLogs', id), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const updateServiceLogStatus = async (id: string, status: ServiceLogEntry['status']) => {
    if (!isAdmin) return;
    await handleUpdateServiceLog(id, { status });
  };

  const deleteServiceLog = async (id: string) => {
    if (!isAdmin) return;
    const path = `serviceLogs/${id}`;
    try {
      await deleteDoc(doc(db, 'serviceLogs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSendChatMessage = async (payload: {
    topic: ChatTopic;
    text: string;
    brandTag?: string;
    codeTag?: string;
    replyTo?: { id: string; author: string; snippet: string };
    attachment?: ChatMessageAttachment;
  }) => {
    if (!profile || !isAuthorized) return;
    const cleanText = payload.text.trim().slice(0, 1000);
    const att = payload.attachment;
    const hasValidAtt = Boolean(att && (att.url || att.attachmentId));
    if (!cleanText && !hasValidAtt) return;

    const cleanName = (profile.username || 'فني').trim().slice(0, 60) || 'فني';
    const docData: Record<string, unknown> = {
      authorId: profile.uid,
      authorName: cleanName,
      authorRole: isAdmin ? 'admin' : 'technician',
      topic: payload.topic,
      text: cleanText,
      clientCreatedAt: Date.now(),
      createdAt: serverTimestamp(),
    };

    const cleanBrand = payload.brandTag?.trim().slice(0, 40);
    if (cleanBrand) docData.brandTag = cleanBrand;

    const cleanCode = payload.codeTag?.trim().slice(0, 30);
    if (cleanCode) docData.codeTag = cleanCode;

    if (payload.replyTo?.id) {
      docData.replyToId = payload.replyTo.id.slice(0, 128);
      if (payload.replyTo.author) {
        docData.replyToAuthor = payload.replyTo.author.trim().slice(0, 60);
      }
      if (payload.replyTo.snippet) {
        docData.replyToSnippet = payload.replyTo.snippet.trim().slice(0, 140);
      }
    }

    if (att && hasValidAtt) {
      docData.attachmentKind = att.kind;
      docData.attachmentSource = att.source;
      if (att.name) docData.attachmentName = att.name.trim().slice(0, 140);
      if (att.mime) docData.attachmentMime = att.mime.trim().slice(0, 100);
      if (typeof att.size === 'number' && att.size >= 0 && att.size <= 52428800) {
        docData.attachmentSize = Math.round(att.size);
      }
      if (att.url) docData.attachmentUrl = att.url.trim().slice(0, 1000);
      if (att.attachmentId) docData.attachmentId = att.attachmentId.slice(0, 128);
      if (att.storagePath) docData.attachmentStoragePath = att.storagePath.slice(0, 260);
    }

    const colRef = collection(db, 'chatMessages');
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      // Queue in Firestore IndexedDB immediately without awaiting server ACK
      void addDoc(colRef, docData).catch((error) => {
        logFirestoreError(error, OperationType.CREATE, 'chatMessages');
      });
      return;
    }

    try {
      await addDoc(colRef, docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'chatMessages');
    }
  };

  const handleDeleteChatMessage = async (message: ChatMessage) => {
    if (!profile || !isAuthorized) return;
    const messageId = message.id;
    const path = `chatMessages/${messageId}`;
    const docRef = doc(db, 'chatMessages', messageId);
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      void deleteDoc(docRef).catch((error) => {
        logFirestoreError(error, OperationType.DELETE, path);
      });
      return;
    }
    try {
      await deleteDoc(docRef);
      void cleanupChatAttachment(message);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleAddNtcSpec = async (payload: NtcSpecInput) => {
    if (!profile || !isAdmin) return;
    const cleanData: Record<string, unknown> = {
      brandId: payload.brandId.trim().slice(0, 40),
      model: payload.model.trim().slice(0, 80),
      sensorType: payload.sensorType,
      r25: Number(payload.r25),
      beta: Math.round(Number(payload.beta)),
      createdBy: profile.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.note?.trim()) {
      cleanData.note = payload.note.trim().slice(0, 200);
    }
    try {
      await addDoc(collection(db, 'ntcSpecs'), cleanData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'ntcSpecs');
    }
  };

  const handleUpdateNtcSpec = async (id: string, payload: NtcSpecInput) => {
    if (!profile || !isAdmin) return;
    const path = `ntcSpecs/${id}`;
    const existing = ntcSpecs.find((s) => s.id === id);
    if (!existing) return;
    const updateData: Record<string, unknown> = {
      brandId: payload.brandId.trim().slice(0, 40),
      model: payload.model.trim().slice(0, 80),
      sensorType: payload.sensorType,
      r25: Number(payload.r25),
      beta: Math.round(Number(payload.beta)),
      note: payload.note?.trim().slice(0, 200) ?? '',
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'ntcSpecs', id), updateData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteNtcSpec = async (id: string) => {
    if (!profile || !isAdmin) return;
    const path = `ntcSpecs/${id}`;
    try {
      await deleteDoc(doc(db, 'ntcSpecs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Deduplicated series list per brand (combining declared brand.series + series found on codes)
  const { seriesByBrand, seriesCountByBrand } = useMemo(() => {
    const map: Record<string, string[]> = {};
    const seen: Record<string, Set<string>> = {};

    const addSeries = (brandId: string, raw: string) => {
      const clean = normalizeBuiltInSeries(brandId, raw);
      if (!clean) return;
      if (!map[brandId]) {
        map[brandId] = [];
        seen[brandId] = new Set();
      }
      const key = foldSeriesKey(clean);
      if (!seen[brandId].has(key)) {
        seen[brandId].add(key);
        map[brandId].push(clean);
      }
    };

    for (const b of allBrands) {
      for (const s of b.series ?? []) addSeries(b.id, s);
    }
    for (const c of allErrorCodes) {
      if (c.series?.trim()) addSeries(c.brandId, c.series);
    }

    const counts: Record<string, number> = {};
    for (const b of allBrands) {
      counts[b.id] = map[b.id]?.length ?? 0;
    }
    return { seriesByBrand: map, seriesCountByBrand: counts };
  }, [allBrands, allErrorCodes]);

  // Code counts per brand for the visible brand browser grid
  const codeCountByBrand = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of allErrorCodes) {
      counts[c.brandId] = (counts[c.brandId] ?? 0) + 1;
    }
    return counts;
  }, [allErrorCodes]);

  // Section counts & filtered brands for Split / Multi-Split / HVAC
  const sectionCounts = useMemo<Record<SystemType, { brands: number; codes: number }>>(() => {
    const result: Record<SystemType, { brands: number; codes: number }> = {
      split: { brands: 0, codes: 0 },
      multi_split: { brands: 0, codes: 0 },
      hvac: { brands: 0, codes: 0 },
    };
    for (const b of allBrands) {
      const sec: SystemType = b.systemType ?? 'split';
      result[sec].brands += 1;
    }
    for (const c of allErrorCodes) {
      const sec: SystemType = c.systemType ?? brandMap[c.brandId]?.systemType ?? 'split';
      result[sec].codes += 1;
    }
    return result;
  }, [allBrands, allErrorCodes, brandMap]);

  const brandsForActiveSection = useMemo(
    () => allBrands.filter((b) => (b.systemType ?? 'split') === activeSystemType),
    [allBrands, activeSystemType]
  );

  // Code counts per series & unassigned count inside the currently selected brand
  const { seriesCodeCounts, unassignedCountForActiveBrand } = useMemo(() => {
    const counts: Record<string, number> = {};
    let unassigned = 0;
    if (brandFilter === 'all') return { seriesCodeCounts: counts, unassignedCountForActiveBrand: 0 };
    for (const c of allErrorCodes) {
      if (c.brandId !== brandFilter) continue;
      if (c.series?.trim()) {
        const key = foldSeriesKey(c.series);
        counts[key] = (counts[key] ?? 0) + 1;
      } else {
        unassigned += 1;
      }
    }
    return { seriesCodeCounts: counts, unassignedCountForActiveBrand: unassigned };
  }, [brandFilter, allErrorCodes]);

  const activeSeriesModels = useMemo(() => {
    if (brandFilter === 'all' || seriesFilter === 'all' || seriesFilter === GENERAL_SERIES_KEY) {
      return [];
    }
    const b = brandMap[brandFilter];
    return b ? getSeriesModels(b, seriesFilter) : [];
  }, [brandFilter, seriesFilter, brandMap]);

  // Available AC models for the current brand / series view (brand models + series models + models attached to codes)
  const availableModelsForScope = useMemo(() => {
    if (brandFilter === 'all') return [];
    const b = brandMap[brandFilter];
    if (!b) return [];
    const fromBrand = sanitizeModelList(b.models);
    const fromSeries = activeSeriesModels;
    const fromCodes = allErrorCodes
      .filter((c) => {
        if (c.brandId !== brandFilter) return false;
        if (seriesFilter === GENERAL_SERIES_KEY) return !(c.series ?? '').trim();
        if (seriesFilter !== 'all') {
          return foldSeriesKey(c.series ?? '') === foldSeriesKey(seriesFilter);
        }
        return true;
      })
      .flatMap((c) =>
        (c.model ?? '')
          .split(/[,،]/)
          .map((m) => m.trim())
          .filter(Boolean)
      );
    return sanitizeModelList([...fromSeries, ...fromBrand, ...fromCodes], 80);
  }, [brandFilter, seriesFilter, brandMap, activeSeriesModels, allErrorCodes]);

  // Filtered Error Codes
  const { filteredCodes, modelFilterFellBackToGeneral, modelFilterIsSharedSeries } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = allErrorCodes.filter((item) => {
      if (brandFilter !== 'all' && item.brandId !== brandFilter) return false;
      if (brandFilter === 'all' && !q && !onlyBookmarks && categoryFilter === 'all') {
        const effectiveSection: SystemType =
          item.systemType ?? brandMap[item.brandId]?.systemType ?? 'split';
        if (effectiveSection !== activeSystemType) return false;
      }
      if (seriesFilter === GENERAL_SERIES_KEY) {
        if ((item.series ?? '').trim().length > 0) return false;
      } else if (
        seriesFilter !== 'all' &&
        foldSeriesKey(item.series ?? '') !== foldSeriesKey(seriesFilter)
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (onlyBookmarks && !bookmarks.includes(item.id)) return false;

      if (!q) return true;
      const brand = brandMap[item.brandId];
      const cat = CATEGORY_MAP[item.category];
      const loc = getLocalizedErrorCode(item, lang);
      const itemSeriesModels = brand && item.series ? getSeriesModels(brand, item.series) : [];
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (item.series && item.series.toLowerCase().includes(q)) ||
        (item.model && item.model.toLowerCase().includes(q)) ||
        itemSeriesModels.some((m) => m.toLowerCase().includes(q)) ||
        loc.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        loc.summary.toLowerCase().includes(q) ||
        item.commonPart.toLowerCase().includes(q) ||
        brand?.nameAr.toLowerCase().includes(q) ||
        brand?.nameEn.toLowerCase().includes(q) ||
        cat?.labelAr.toLowerCase().includes(q) ||
        getCategoryLabel(cat, lang).toLowerCase().includes(q)
      );
    });

    if (modelFilter !== 'all') {
      const mKey = modelFilter.trim().toLowerCase();
      const getTokens = (raw?: string) =>
        (raw ?? '')
          .split(/[,،]/)
          .map((x) => x.trim().toLowerCase())
          .filter(Boolean);

      const isKnownSeriesModel = activeSeriesModels.some((m) => m.toLowerCase() === mKey);
      if (isKnownSeriesModel) {
        const compatible = base.filter((item) => {
          const tokens = getTokens(item.model);
          return tokens.length === 0 || tokens.includes(mKey);
        });
        return {
          filteredCodes: compatible,
          modelFilterFellBackToGeneral: false,
          modelFilterIsSharedSeries: true,
        };
      }

      const exactMatches = base.filter((item) => getTokens(item.model).includes(mKey));
      if (exactMatches.length > 0) {
        return {
          filteredCodes: exactMatches,
          modelFilterFellBackToGeneral: false,
          modelFilterIsSharedSeries: false,
        };
      }

      // No dedicated codes assigned to this exact model yet — show general codes for this brand/series
      return {
        filteredCodes: base.filter((item) => getTokens(item.model).length === 0),
        modelFilterFellBackToGeneral: true,
        modelFilterIsSharedSeries: false,
      };
    }

    return {
      filteredCodes: base,
      modelFilterFellBackToGeneral: false,
      modelFilterIsSharedSeries: false,
    };
  }, [
    allErrorCodes,
    brandMap,
    activeSeriesModels,
    searchQuery,
    brandFilter,
    seriesFilter,
    modelFilter,
    categoryFilter,
    onlyBookmarks,
    bookmarks,
    lang,
    activeSystemType,
  ]);

  const activeDesktopCode = useMemo(() => {
    return (
      filteredCodes.find((c) => c.id === selectedCodeId) ??
      filteredCodes[0] ??
      allErrorCodes.find((c) => c.id === selectedCodeId) ??
      allErrorCodes[0]
    );
  }, [allErrorCodes, selectedCodeId, filteredCodes]);

  const activeModalCode = useMemo(() => {
    return modalCodeId ? allErrorCodes.find((c) => c.id === modalCodeId) ?? null : null;
  }, [allErrorCodes, modalCodeId]);

  const pendingUsersCount = useMemo(
    () => adminUsers.filter((u) => u.status === 'pending').length,
    [adminUsers]
  );

  const appName = getAppDisplayName(settings, lang);
  const logoInitial = getLogoInitial(settings, lang);
  const logoUrl = getSafeLogoUrl(settings);
  const customBannerUrl = getSafeHeroImageUrl(settings, '');

  // Loading gate
  if (!authReady || profileLoading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f4f6f9] dark:bg-[#0b111a]">
        <div className="text-center">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={appName}
              className="mx-auto h-10 w-10 rounded-lg border border-slate-200 bg-white object-cover dark:border-slate-700"
            />
          ) : (
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b63ce] text-base font-bold text-white">
              {logoInitial}
            </span>
          )}
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            {t('جاري التحقق من حالة الحساب...', 'Vérification du compte...', 'Checking account status...')}
          </p>
        </div>
      </div>
    );
  }

  // Profile load failure gate (avoids silently bouncing authenticated admin back to sign-in)
  if (firebaseUser && !profile && profileLoadError) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f4f6f9] p-4 dark:bg-[#0b111a]">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-[#0f1724]">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b63ce] text-base font-bold text-white">
            {logoInitial}
          </span>
          <h1 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-100">
            {t('تعذر تحميل بيانات الحساب', 'Problème de connexion au compte', 'Unable to load account')}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {profileLoadError}
          </p>
          <p className="code-ltr mt-2 text-[11px] font-medium text-slate-500">
            {firebaseUser.email}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleRetryProfileLoad}
              disabled={profileLoading}
              className="flex h-11 flex-1 items-center justify-center rounded-xl bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-60"
            >
              {t('إعادة المحاولة', 'Réessayer', 'Retry')}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={authBusy}
              className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {t('خروج', 'Déconnexion', 'Sign out')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated gate
  if (!firebaseUser || !profile) {
    return (
      <AuthGate
        mode="auth"
        settings={settings}
        authError={authError}
        isBusy={authBusy}
        onLoginEmail={handleLoginEmail}
        onRegisterEmail={handleRegisterEmail}
        onLoginGoogle={handleLoginGoogle}
        onLogout={handleLogout}
        onRefreshStatus={handleRefreshStatus}
        onUpdateUsername={handleUpdateOwnUsername}
        onClearError={() => setAuthError(null)}
      />
    );
  }

  // Hard membership approval / suspension gate (Admins bypass)
  if (!isAdmin && profile.status === 'pending') {
    return (
      <AuthGate
        mode="pending"
        profile={profile}
        settings={settings}
        authError={authError}
        isBusy={authBusy}
        onLoginEmail={handleLoginEmail}
        onRegisterEmail={handleRegisterEmail}
        onLoginGoogle={handleLoginGoogle}
        onLogout={handleLogout}
        onRefreshStatus={handleRefreshStatus}
        onUpdateUsername={handleUpdateOwnUsername}
        onClearError={() => setAuthError(null)}
      />
    );
  }

  if (!isAdmin && profile.status === 'suspended') {
    return (
      <AuthGate
        mode="suspended"
        profile={profile}
        settings={settings}
        authError={authError}
        isBusy={authBusy}
        onLoginEmail={handleLoginEmail}
        onRegisterEmail={handleRegisterEmail}
        onLoginGoogle={handleLoginGoogle}
        onLogout={handleLogout}
        onRefreshStatus={handleRefreshStatus}
        onUpdateUsername={handleUpdateOwnUsername}
        onClearError={() => setAuthError(null)}
      />
    );
  }

  // Maintenance mode gate for technicians
  if (!isAdmin && settings.maintenanceMode) {
    return (
      <AuthGate
        mode="maintenance"
        profile={profile}
        settings={settings}
        authError={authError}
        isBusy={authBusy}
        onLoginEmail={handleLoginEmail}
        onRegisterEmail={handleRegisterEmail}
        onLoginGoogle={handleLoginGoogle}
        onLogout={handleLogout}
        onRefreshStatus={handleRefreshStatus}
        onUpdateUsername={handleUpdateOwnUsername}
        onClearError={() => setAuthError(null)}
      />
    );
  }

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleStep = (codeId: string, stepIndex: number) => {
    setCheckedMap((prev) => {
      const current = prev[codeId] ?? [];
      const next = current.includes(stepIndex)
        ? current.filter((i) => i !== stepIndex)
        : [...current, stepIndex];
      return { ...prev, [codeId]: next };
    });
  };

  const resetSteps = (codeId: string) => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      delete next[codeId];
      return next;
    });
  };

  const saveNote = (codeId: string, text: string) => {
    setNotesMap((prev) => ({ ...prev, [codeId]: text }));
  };

  const handleLogFromCode = (errorCode: ErrorCode) => {
    if (!isAdmin) return;
    setModalCodeId(null);
    setLogPrefill({
      brandId: errorCode.brandId,
      series: errorCode.model || (modelFilter !== 'all' ? modelFilter : undefined) || errorCode.series,
      code: errorCode.code,
      diagnosis: errorCode.title,
    });
    setActiveView('log');
  };

  const handleSelectCodeFromOtherView = (code: ErrorCode) => {
    setSelectedCodeId(code.id);
    setModalCodeId(code.id);
  };

  const handleRowClick = (code: ErrorCode) => {
    setSelectedCodeId(code.id);
    if (window.innerWidth < 1280) {
      setModalCodeId(code.id);
    }
  };

  const handleEnterBrand = (id: string) => {
    setBrandFilter(id);
    setSeriesFilter('all');
    setModelFilter('all');
    setShowBrandLogoEditor(false);
    setBrandLogoError(null);
    setShowSeriesRenameEditor(false);
    setSeriesRenameDraft('');
    setConfirmSectionDelete(false);
    setConfirmDeleteCodeId(null);
    setSearchQuery('');
    setCategoryFilter('all');
    setOnlyBookmarks(false);
    if (id !== 'all' && (seriesByBrand[id]?.length ?? 0) > 0) {
      setBrowseStep('series');
    } else {
      setBrowseStep('codes');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterSeries = (seriesKey: string) => {
    setSeriesFilter(seriesKey);
    setModelFilter('all');
    setShowSeriesModelEditor(false);
    setSeriesModelDraft('');
    setShowBrandLogoEditor(false);
    setBrandLogoError(null);
    setShowSeriesRenameEditor(false);
    setSeriesRenameDraft('');
    setConfirmSectionDelete(false);
    setConfirmDeleteCodeId(null);
    setSearchQuery('');
    setCategoryFilter('all');
    setOnlyBookmarks(false);
    setBrowseStep('codes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterModel = (seriesKey: string | null, modelName: string) => {
    setSeriesFilter(seriesKey ?? 'all');
    setModelFilter(modelName);
    setShowSeriesModelEditor(false);
    setSeriesModelDraft('');
    setShowBrandLogoEditor(false);
    setBrandLogoError(null);
    setShowSeriesRenameEditor(false);
    setSeriesRenameDraft('');
    setConfirmSectionDelete(false);
    setConfirmDeleteCodeId(null);
    setSearchQuery('');
    setCategoryFilter('all');
    setOnlyBookmarks(false);
    setBrowseStep('codes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToBrands = () => {
    setBrowseStep('brands');
    setBrandFilter('all');
    setSeriesFilter('all');
    setModelFilter('all');
    setShowSeriesModelEditor(false);
    setSeriesModelDraft('');
    setShowBrandLogoEditor(false);
    setBrandLogoError(null);
    setShowSeriesRenameEditor(false);
    setSeriesRenameDraft('');
    setConfirmSectionDelete(false);
    setConfirmDeleteCodeId(null);
    setSearchQuery('');
    setCategoryFilter('all');
    setOnlyBookmarks(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromCodes = () => {
    if (activeBrand && (seriesByBrand[activeBrand.id]?.length ?? 0) > 0 && !onlyBookmarks) {
      setSeriesFilter('all');
      setModelFilter('all');
      setShowSeriesModelEditor(false);
      setSeriesModelDraft('');
      setShowBrandLogoEditor(false);
      setBrandLogoError(null);
      setShowSeriesRenameEditor(false);
      setSeriesRenameDraft('');
      setConfirmSectionDelete(false);
      setConfirmDeleteCodeId(null);
      setSearchQuery('');
      setCategoryFilter('all');
      setBrowseStep('series');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleBackToBrands();
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setModelFilter('all');
    setOnlyBookmarks(false);
    if (browseStep !== 'codes') {
      setSeriesFilter('all');
      setBrandFilter('all');
    }
  };

  const isCategoryOrBookmarkFilter = categoryFilter !== 'all' || onlyBookmarks;
  const isDirectSearchOrFilter =
    searchQuery.trim() !== '' || isCategoryOrBookmarkFilter;

  const hasActiveFilters =
    isDirectSearchOrFilter || brandFilter !== 'all' || seriesFilter !== 'all' || modelFilter !== 'all';

  const activeBrand = brandFilter !== 'all' ? brandMap[brandFilter] : undefined;
  const activeBrandHasSeries = Boolean(activeBrand && (seriesByBrand[activeBrand.id]?.length ?? 0) > 0);
  // Keep Step 1 mounted while typing in searchQuery so the mobile keyboard never dismisses on the first character.
  const showBrandsStep = !isCategoryOrBookmarkFilter && browseStep === 'brands';
  const showSeriesStep = !isDirectSearchOrFilter && browseStep === 'series' && Boolean(activeBrand);
  const BackChevron = isAr ? ChevronRight : ChevronLeft;

  return (
    <div className="flex min-h-[100dvh] bg-[#f1f5f9] text-slate-900 dark:bg-[#090e17] dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        totalCodes={allErrorCodes.length}
        totalBrands={allBrands.length}
        bookmarkCount={bookmarks.length}
        logCount={serviceLogs.length}
        chatCount={chatMessages.length}
        pendingUsersCount={pendingUsersCount}
        profile={profile}
        settings={settings}
        onOpenBookmarks={() => {
          setActiveView('codes');
          setBrandFilter('all');
          setSeriesFilter('all');
          setBrowseStep('codes');
          setOnlyBookmarks(true);
        }}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-md dark:border-slate-800 dark:bg-[#0f1724]/95 sm:px-6 lg:h-16">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label={t('فتح القائمة', 'Ouvrir le menu', 'Open menu')}
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden whitespace-nowrap text-slate-400 dark:text-slate-500 sm:inline">
                {appName}
              </span>
              <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">/</span>
              <span className="truncate whitespace-nowrap font-bold text-slate-900 dark:text-slate-100">
                {viewTitles[activeView]}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher compact />
            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 sm:px-3"
              aria-label={t('بحث سريع', 'Recherche rapide', 'Quick search')}
            >
              <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">
                {t('بحث سريع...', 'Recherche rapide...', 'Quick search...')}
              </span>
              <span className="code-ltr hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400 dark:border-slate-700 dark:bg-slate-800 md:inline">
                Ctrl K
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label={
                isDark
                  ? t('التبديل للوضع الفاتح', 'Passer au thème clair', 'Switch to light theme')
                  : t('التبديل للوضع الداكن', 'Passer au thème sombre', 'Switch to dark theme')
              }
              title={
                isDark
                  ? t('الوضع الفاتح', 'Thème clair', 'Light theme')
                  : t('الوضع الداكن', 'Thème sombre', 'Dark theme')
              }
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Admin alert banner when new registrations are pending */}
        {isAdmin && pendingUsersCount > 0 && activeView !== 'admin' && (
          <button
            type="button"
            onClick={() => setActiveView('admin')}
            className="no-print flex w-full items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-start text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100/70 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 sm:px-6"
          >
            <span>
              {t(
                `لديك ${pendingUsersCount} طلب تسجيل جديد بانتظار التفعيل والمراجعة`,
                `${pendingUsersCount} nouvelle(s) demande(s) d’inscription en attente de validation`,
                `${pendingUsersCount} new registration request(s) awaiting approval`
              )}
            </span>
            <span className="shrink-0 underline">
              {t('مراجعة الآن', 'Voir', 'Review')}
            </span>
          </button>
        )}

        {/* Announcement banner inside app */}
        {settings.announcement && activeView !== 'admin' && (
          <div className="no-print border-b border-blue-200 bg-blue-50/70 px-4 py-2 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200 sm:px-6">
            <strong className="font-semibold">{t('تنويه: ', 'Note : ', 'Note: ')}</strong>
            {settings.announcement}
          </div>
        )}

        <main className="flex-1 pb-24 lg:pb-0">
          {activeView === 'codes' && showBrandsStep && (
            <div className="mx-auto max-w-5xl space-y-4 p-3.5 sm:space-y-5 sm:p-6">
              {/* Step 1: Clean Title & Quick Direct Search */}
              <div className="flex items-end justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
                    {t('دليل أكواد أعطال التكييف', 'Guide des codes erreur AC', 'AC Error Codes Guide')}
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:mt-1 sm:text-sm">
                    {t(
                      'اختر الماركة أولاً ثم السلسلة لعرض الأكواد بشكل منظم.',
                      'Choisissez d’abord la marque puis la série pour accéder aux codes.',
                      'Select a brand first, then its series to browse codes cleanly.'
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <div className="text-xs font-semibold text-[#0b63ce] tabular-nums dark:text-blue-400">
                    {t(
                      `${allErrorCodes.length} كود`,
                      `${allErrorCodes.length} codes`,
                      `${allErrorCodes.length} codes`
                    )}
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => openCreateCodeModal()}
                      className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg bg-[#0b63ce] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">
                        {t('إضافة كود', 'Ajouter un code', 'Add code')}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Prominent Search + Quick Bookmark Shortcut */}
              <div className="card-elevated space-y-2.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0f1724] sm:p-4">
                <div className="relative">
                  <Search
                    className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
                      isAr ? 'right-3.5' : 'left-3.5'
                    }`}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(
                      'ابحث مباشرة بالكود (E1, CH05, U4) أو وصف العطل...',
                      'Rechercher un code (E1, CH05, U4) ou une panne...',
                      'Search by code (E1, CH05, U4) or fault description...'
                    )}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={t('مسح البحث', 'Effacer la recherche', 'Clear search')}
                      className={`absolute top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${
                        isAr ? 'left-2' : 'right-2'
                      }`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyBookmarks(true);
                      setBrowseStep('codes');
                    }}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-all hover:bg-white active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {t(
                      `المحفوظة (${bookmarks.length})`,
                      `Favoris (${bookmarks.length})`,
                      `Saved (${bookmarks.length})`
                    )}
                  </button>
                  {searchQuery.trim() !== '' && (
                    <span className="ms-auto shrink-0 text-xs font-semibold text-[#0b63ce] tabular-nums dark:text-blue-400">
                      {t(
                        `${filteredCodes.length} نتيجة`,
                        `${filteredCodes.length} résultat${filteredCodes.length > 1 ? 's' : ''}`,
                        `${filteredCodes.length} result${filteredCodes.length !== 1 ? 's' : ''}`
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Inline live search results (keeps search input mounted so mobile keyboard stays open) */}
              {searchQuery.trim() !== '' ? (
                filteredCodes.length === 0 ? (
                  <div className="card-elevated rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#0f1724]">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {t(
                        'لا توجد أكواد مطابقة لخيارات البحث الحالية.',
                        'Aucun code ne correspond à votre recherche.',
                        'No error codes match your search.'
                      )}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {t(
                        'جرّب كوداً مثل E1 أو CH05 أو اسم الماركة.',
                        'Essayez un code comme E1, CH05 ou une marque.',
                        'Try a code like E1, CH05, or a brand name.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-4 inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {t('مسح البحث', 'Effacer la recherche', 'Clear search')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredCodes.map((raw) => {
                      const item = getLocalizedErrorCode(raw, lang);
                      const brand = brandMap[raw.brandId];
                      const category = CATEGORY_MAP[raw.category];
                      const isSaved = bookmarks.includes(raw.id);
                      const ChevronIcon = isAr ? ChevronLeft : ChevronRight;
                      return (
                        <div
                          key={raw.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedCodeId(raw.id);
                            setModalCodeId(raw.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedCodeId(raw.id);
                              setModalCodeId(raw.id);
                            }
                          }}
                          className="card-elevated flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-[#0b63ce]/40 active:scale-[0.985] dark:border-slate-800 dark:bg-[#0f1724] dark:hover:border-blue-500/40"
                        >
                          <div className="flex min-h-[54px] min-w-[64px] shrink-0 items-center justify-center rounded-xl border border-blue-200/90 bg-blue-50/90 px-2.5 text-[#0b63ce] dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
                            <span className="code-ltr text-base font-extrabold leading-none tracking-tight">
                              {raw.code}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                              {item.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                {getBrandDisplayName(brand, lang, raw.brandId)}
                              </span>
                              {raw.series && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-[#0b63ce] dark:text-blue-400">
                                    {raw.series}
                                  </span>
                                </>
                              )}
                              {raw.model && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="code-ltr rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                    {raw.model}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span>{getCategoryLabel(category, lang, raw.category)}</span>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmark(raw.id);
                              }}
                              aria-label={
                                isSaved
                                  ? t('إزالة من المحفوظات', 'Retirer des favoris', 'Remove bookmark')
                                  : t('حفظ الكود', 'Ajouter aux favoris', 'Bookmark code')
                              }
                              className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                                isSaved
                                  ? 'text-[#0b63ce] hover:bg-blue-100/70 dark:text-blue-400 dark:hover:bg-blue-950/50'
                                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                              }`}
                            >
                              <Bookmark
                                className="h-4 w-4"
                                fill={isSaved ? 'currentColor' : 'none'}
                              />
                            </button>
                            <ChevronIcon className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                /* Direct-Entry Three-Section & Brands Grid */
                <BrandBrowserBar
                  brands={brandsForActiveSection}
                  codeCountByBrand={codeCountByBrand}
                  seriesCountByBrand={seriesCountByBrand}
                  activeSystemType={activeSystemType}
                  sectionCounts={sectionCounts}
                  onSelectSystemType={(sec) => setActiveSystemType(sec)}
                  onBrowseSectionCodes={(sec) => {
                    setActiveSystemType(sec);
                    setBrandFilter('all');
                    setSeriesFilter('all');
                    setModelFilter('all');
                    setCategoryFilter('all');
                    setOnlyBookmarks(false);
                    setSearchQuery('');
                    setBrowseStep('codes');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenAddBrand={
                    isAdmin
                      ? (sec) => {
                          setAdminPresetSystemType(sec);
                          setAdminInitialTab('brands');
                          setActiveView('admin');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      : undefined
                  }
                  onOpenAddCode={
                    isAdmin
                      ? (sec) => {
                          openCreateCodeModal({ systemType: sec });
                        }
                      : undefined
                  }
                  sectionDescriptions={{
                    split: settings.sectionDescSplit,
                    multi_split: settings.sectionDescMultiSplit,
                    hvac: settings.sectionDescHvac,
                  }}
                  onSaveSectionDescriptions={isAdmin ? handleSaveSectionDescriptions : undefined}
                  isAdmin={isAdmin}
                  onEnterBrand={handleEnterBrand}
                  onDeleteBrand={handleDeleteAnyBrand}
                  onUpdateBrandLogo={handleUpdateBrandLogo}
                />
              )}
            </div>
          )}

          {activeView === 'codes' && showSeriesStep && activeBrand && (
            <div className="mx-auto max-w-4xl p-3.5 sm:p-6">
              <SeriesBrowserView
                brand={activeBrand}
                seriesList={seriesByBrand[activeBrand.id] ?? []}
                seriesCodeCounts={seriesCodeCounts}
                unassignedCount={unassignedCountForActiveBrand}
                totalBrandCodes={codeCountByBrand[activeBrand.id] ?? 0}
                isAdmin={isAdmin}
                onBackToBrands={handleBackToBrands}
                onSelectSeries={handleEnterSeries}
                onSelectModel={handleEnterModel}
                onAddSeries={handleQuickAddSeries}
                onRemoveSeries={handleQuickRemoveSeries}
                onRenameSeries={handleRenameSection}
                onDeleteSection={handleDeleteSection}
                onDeleteBrand={handleDeleteAnyBrand}
                hasBuiltInOverrides={
                  !activeBrand.isCustom && overriddenBuiltInBrandIds.has(activeBrand.id)
                }
                onResetBrandToDefaults={(b) => handleResetBuiltInBrandToDefaults(b.id)}
                onUpdateBrandLogo={handleUpdateBrandLogo}
                onUpdateSeriesLogo={handleUpdateSeriesLogo}
                onAddBrandModel={handleAddBrandModel}
                onRenameBrandModel={handleRenameBrandModel}
                onRemoveBrandModel={handleRemoveBrandModel}
                onAddSeriesModel={handleAddSeriesModel}
                onRenameSeriesModel={handleRenameSeriesModel}
                onRemoveSeriesModel={handleRemoveSeriesModel}
              />
            </div>
          )}

          {activeView === 'codes' && !showBrandsStep && !showSeriesStep && (
            <div className="grid min-h-[calc(100dvh-4rem)] xl:grid-cols-12">
              <div className="flex min-w-0 flex-col space-y-3.5 p-3.5 sm:space-y-4 sm:p-6 xl:col-span-7">
                {/* Step 3: Clean Breadcrumb + Codes List Header */}
                <div className="card-elevated rounded-2xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0f1724] sm:p-4">
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={handleBackToBrands}
                      className="font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
                    >
                      {t('الماركات', 'Marques', 'Brands')}
                    </button>
                    {activeBrand && (
                      <>
                        <span aria-hidden="true">/</span>
                        {activeBrandHasSeries ? (
                          <button
                            type="button"
                            onClick={handleBackFromCodes}
                            className="font-semibold text-[#0b63ce] hover:underline dark:text-blue-400"
                          >
                            {getBrandDisplayName(activeBrand, lang, activeBrand.id)}
                          </button>
                        ) : (
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {getBrandDisplayName(activeBrand, lang, activeBrand.id)}
                          </span>
                        )}
                      </>
                    )}
                    {seriesFilter !== 'all' && (
                      <>
                        <span aria-hidden="true">/</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {seriesFilter === GENERAL_SERIES_KEY
                            ? t('أكواد عامة', 'Codes généraux', 'General codes')
                            : seriesFilter}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleBackFromCodes}
                      className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition-colors hover:border-[#0b63ce]/40 hover:bg-[#eff6ff] hover:text-[#0b63ce] active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-blue-950/50 dark:hover:text-blue-300"
                    >
                      <BackChevron className="h-4 w-4" />
                      <span>
                        {activeBrand && activeBrandHasSeries && !onlyBookmarks
                          ? t('السلاسل', 'Séries', 'Series')
                          : t('الماركات', 'Marques', 'Brands')}
                      </span>
                    </button>

                    {activeBrand ? (
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        {seriesFilter !== 'all' &&
                        seriesFilter !== GENERAL_SERIES_KEY &&
                        getSafeSeriesLogoUrl(activeBrand, seriesFilter) ? (
                          <SeriesLogo brand={activeBrand} seriesName={seriesFilter} size="md" />
                        ) : (
                          <BrandLogo brand={activeBrand} size="md" variant="primary" />
                        )}
                        <div className="min-w-0 flex-1">
                          <h1 className="truncate text-base font-bold leading-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                            {seriesFilter === GENERAL_SERIES_KEY
                              ? `${getBrandDisplayName(activeBrand, lang, activeBrand.id)} — ${t('أكواد عامة', 'Codes généraux', 'General codes')}`
                              : seriesFilter !== 'all'
                              ? `${getBrandDisplayName(activeBrand, lang, activeBrand.id)} · ${seriesFilter}`
                              : getBrandDisplayName(activeBrand, lang, activeBrand.id)}
                          </h1>
                          <p className="truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            {t(
                              `${filteredCodes.length} كود`,
                              `${filteredCodes.length} code${filteredCodes.length > 1 ? 's' : ''}`,
                              `${filteredCodes.length} code${filteredCodes.length !== 1 ? 's' : ''}`
                            )}
                            {activeBrand.codeFormatHint ? ` · ${activeBrand.codeFormatHint}` : ''}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <h1 className="truncate text-base font-bold leading-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                          {onlyBookmarks
                            ? t('الأكواد المحفوظة', 'Codes favoris', 'Saved codes')
                            : getSystemTypeLabel(activeSystemType, t)}
                        </h1>
                        <p className="truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {onlyBookmarks
                            ? t(
                                `${filteredCodes.length} كود`,
                                `${filteredCodes.length} code${filteredCodes.length > 1 ? 's' : ''}`,
                                `${filteredCodes.length} code${filteredCodes.length !== 1 ? 's' : ''}`
                              )
                            : t(
                                `${filteredCodes.length} من ${sectionCounts[activeSystemType].codes} كود`,
                                `${filteredCodes.length} / ${sectionCounts[activeSystemType].codes} codes`,
                                `${filteredCodes.length} / ${sectionCounts[activeSystemType].codes} codes`
                              )}
                        </p>
                      </div>
                    )}

                    {isAdmin && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        {activeBrand && (
                          <button
                            type="button"
                            onClick={() => {
                              setBrandLogoDraft(activeBrand.logoUrl ?? '');
                              setBrandLogoError(null);
                              setShowSeriesModelEditor(false);
                              setShowBrandLogoEditor((v) => !v);
                            }}
                            title={t('لوغو الماركة', 'Logo marque', 'Brand logo')}
                            aria-label={t('لوغو الماركة', 'Logo marque', 'Brand logo')}
                            className={`inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                              showBrandLogoEditor
                                ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                            }`}
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              {t('اللوغو', 'Logo', 'Logo')}
                            </span>
                          </button>
                        )}
                        {activeBrand && seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowBrandLogoEditor(false);
                              setShowSeriesRenameEditor(false);
                              setConfirmSectionDelete(false);
                              setShowSeriesModelEditor((v) => !v);
                            }}
                            className={`inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                              showSeriesModelEditor
                                ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                            }`}
                          >
                            <Tag className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              {t('موديلات السلسلة', 'Modèles', 'Models')}
                            </span>
                          </button>
                        )}
                        {activeBrand &&
                          (seriesFilter !== 'all' || !activeBrandHasSeries) && (
                            <>
                              <button
                                type="button"
                                disabled={sectionActionBusy}
                                onClick={() => {
                                  const isGen =
                                    seriesFilter === GENERAL_SERIES_KEY || seriesFilter === 'all';
                                  setShowBrandLogoEditor(false);
                                  setShowSeriesModelEditor(false);
                                  setConfirmSectionDelete(false);
                                  setSeriesRenameDraft(isGen ? '' : seriesFilter);
                                  setShowSeriesRenameEditor((v) => !v);
                                }}
                                title={
                                  seriesFilter === GENERAL_SERIES_KEY || seriesFilter === 'all'
                                    ? t(
                                        'تسمية أو نقل هذا القسم',
                                        'Nommer ou déplacer cette section',
                                        'Name or move this section'
                                      )
                                    : t('تعديل اسم القسم', 'Renommer la section', 'Rename section')
                                }
                                aria-label={t(
                                  'تعديل اسم القسم',
                                  'Renommer la section',
                                  'Rename section'
                                )}
                                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:opacity-50 ${
                                  showSeriesRenameEditor
                                    ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                                }`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={sectionActionBusy}
                                onClick={async () => {
                                  const targetKey =
                                    seriesFilter !== 'all' ? seriesFilter : GENERAL_SERIES_KEY;
                                  if (!confirmSectionDelete) {
                                    setShowSeriesRenameEditor(false);
                                    setConfirmSectionDelete(true);
                                    return;
                                  }
                                  setSectionActionBusy(true);
                                  try {
                                    await handleDeleteSection(activeBrand, targetKey);
                                  } finally {
                                    setSectionActionBusy(false);
                                    setConfirmSectionDelete(false);
                                  }
                                }}
                                title={t(
                                  'حذف القسم وأكواده',
                                  'Supprimer la section et ses codes',
                                  'Delete section and its codes'
                                )}
                                aria-label={t(
                                  'حذف القسم وأكواده',
                                  'Supprimer la section et ses codes',
                                  'Delete section and its codes'
                                )}
                                className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-colors disabled:opacity-50 ${
                                  confirmSectionDelete
                                    ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                                    : 'border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40'
                                }`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {confirmSectionDelete && (
                                  <span>{t('تأكيد', 'OK', 'Confirm')}</span>
                                )}
                              </button>
                            </>
                          )}
                        <button
                          type="button"
                          onClick={() =>
                            openCreateCodeModal({
                              brandId: brandFilter !== 'all' ? brandFilter : undefined,
                              systemType: activeBrand
                                ? activeBrand.systemType ?? activeSystemType
                                : activeSystemType,
                              series:
                                seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                                  ? seriesFilter
                                  : undefined,
                              model:
                                modelFilter !== 'all' && !modelFilterIsSharedSeries
                                  ? modelFilter
                                  : undefined,
                              category: categoryFilter !== 'all' ? categoryFilter : undefined,
                            })
                          }
                          className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-[#0b63ce] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6]"
                        >
                          <Plus className="h-4 w-4" />
                          <span className="hidden sm:inline">
                            {t('إضافة كود', 'Ajouter un code', 'Add code')}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Inline Brand Logo Editor in Step 3 (works for brands with or without series) */}
                  {isAdmin && activeBrand && showBrandLogoEditor && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const trimmed = brandLogoDraft.trim().slice(0, 1000);
                        if (trimmed && !isSafeMediaUrl(trimmed)) {
                          setBrandLogoError(
                            t(
                              'أدخل رابط صورة صالح يبدأ بـ https:// أو http:// أو /',
                              'Entrez une URL d’image valide commençant par https://, http:// ou /',
                              'Enter a valid image URL starting with https://, http://, or /'
                            )
                          );
                          return;
                        }
                        setBrandLogoBusy(true);
                        setBrandLogoError(null);
                        try {
                          await handleUpdateBrandLogo(activeBrand, trimmed);
                          setShowBrandLogoEditor(false);
                        } finally {
                          setBrandLogoBusy(false);
                        }
                      }}
                      className="mt-3 space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {brandLogoDraft.trim() && isSafeMediaUrl(brandLogoDraft.trim()) && (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 ring-1 ring-slate-200 dark:ring-slate-700">
                            <img
                              src={brandLogoDraft.trim()}
                              alt=""
                              className="h-full w-full object-contain"
                            />
                          </span>
                        )}
                        <input
                          type="text"
                          inputMode="url"
                          maxLength={1000}
                          value={brandLogoDraft}
                          onChange={(e) => {
                            setBrandLogoDraft(e.target.value);
                            setBrandLogoError(null);
                          }}
                          placeholder="https://example.com/brand-logo.png"
                          className="code-ltr h-9 min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-left text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                        />
                        <button
                          type="submit"
                          disabled={brandLogoBusy}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {t('حفظ اللوغو', 'Enregistrer', 'Save')}
                        </button>
                        {activeBrand.logoUrl && (
                          <button
                            type="button"
                            disabled={brandLogoBusy}
                            onClick={async () => {
                              setBrandLogoBusy(true);
                              try {
                                await handleUpdateBrandLogo(activeBrand, '');
                                setBrandLogoDraft('');
                                setShowBrandLogoEditor(false);
                              } finally {
                                setBrandLogoBusy(false);
                              }
                            }}
                            className="h-9 rounded-xl border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400"
                          >
                            {t('إزالة', 'Retirer', 'Remove')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setShowBrandLogoEditor(false);
                            setBrandLogoError(null);
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          aria-label={t('إغلاق', 'Fermer', 'Close')}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      {brandLogoError && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                          {brandLogoError}
                        </p>
                      )}
                    </form>
                  )}

                  {/* Inline Section Rename Editor (works for named series & General codes) */}
                  {isAdmin &&
                    activeBrand &&
                    showSeriesRenameEditor &&
                    (seriesFilter !== 'all' || !activeBrandHasSeries) && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const trimmed = seriesRenameDraft.trim().slice(0, 60);
                          if (!trimmed) return;
                          const targetKey =
                            seriesFilter !== 'all' ? seriesFilter : GENERAL_SERIES_KEY;
                          setSectionActionBusy(true);
                          try {
                            await handleRenameSection(activeBrand, targetKey, trimmed);
                          } finally {
                            setSectionActionBusy(false);
                          }
                        }}
                        className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800"
                      >
                        <input
                          type="text"
                          maxLength={60}
                          value={seriesRenameDraft}
                          onChange={(e) => {
                            setSeriesRenameDraft(e.target.value);
                            setSeriesRenameError(null);
                          }}
                          placeholder={
                            seriesFilter === GENERAL_SERIES_KEY || seriesFilter === 'all'
                              ? t(
                                  'اسم القسم الجديد (مثال: Split Standard)',
                                  'Nom de la section (ex : Split Standard)',
                                  'New section name (e.g. Split Standard)'
                                )
                              : t(
                                  'الاسم الجديد للقسم...',
                                  'Nouveau nom de section...',
                                  'New section name...'
                                )
                          }
                          className="h-9 min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                        />
                        <button
                          type="submit"
                          disabled={sectionActionBusy || !seriesRenameDraft.trim()}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0b63ce] px-3.5 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {t('حفظ الاسم', 'Enregistrer', 'Save')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowSeriesRenameEditor(false);
                            setSeriesRenameDraft('');
                            setSeriesRenameError(null);
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          aria-label={t('إغلاق', 'Fermer', 'Close')}
                        >
                          <X className="h-4 w-4" />
                        </button>
                        {seriesRenameError && (
                          <p className="w-full text-xs font-medium text-red-600 dark:text-red-400">
                            {seriesRenameError}
                          </p>
                        )}
                      </form>
                    )}

                  {/* Inline Series Compatible Models Bar (visible inside a named series) */}
                  {activeBrand &&
                    seriesFilter !== 'all' &&
                    seriesFilter !== GENERAL_SERIES_KEY &&
                    (activeSeriesModels.length > 0 || (isAdmin && showSeriesModelEditor)) && (
                      <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            <Tag className="h-3.5 w-3.5" />
                            {t(
                              `موديلات «${seriesFilter}» (نفس الأكواد):`,
                              `Modèles « ${seriesFilter} » (mêmes codes) :`,
                              `“${seriesFilter}” models (shared codes):`
                            )}
                          </span>
                          {activeSeriesModels.map((m) => {
                            const isSelected = modelFilter.toLowerCase() === m.toLowerCase();
                            const isRenamingThis = renamingSeriesModel === m;
                            if (isAdmin && isRenamingThis) {
                              return (
                                <form
                                  key={m}
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    const next = renamingSeriesModelDraft.trim();
                                    if (!next) return;
                                    setSeriesModelBusy(true);
                                    try {
                                      await handleRenameSeriesModel(activeBrand, seriesFilter, m, next);
                                      setRenamingSeriesModel(null);
                                      setRenamingSeriesModelDraft('');
                                    } finally {
                                      setSeriesModelBusy(false);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    autoFocus
                                    maxLength={80}
                                    value={renamingSeriesModelDraft}
                                    onChange={(e) => setRenamingSeriesModelDraft(e.target.value)}
                                    className="code-ltr h-6 w-28 rounded border border-emerald-500 bg-white px-1.5 text-xs text-left dark:bg-slate-900"
                                  />
                                  <button
                                    type="submit"
                                    disabled={seriesModelBusy || !renamingSeriesModelDraft.trim()}
                                    className="flex h-6 items-center rounded bg-emerald-600 px-1.5 text-[10px] font-bold text-white disabled:opacity-50"
                                    aria-label={t('حفظ', 'Enregistrer', 'Save')}
                                  >
                                    <Check className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingSeriesModel(null);
                                      setRenamingSeriesModelDraft('');
                                    }}
                                    className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 dark:border-slate-700"
                                    aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </form>
                              );
                            }
                            return (
                              <span
                                key={m}
                                className={`code-ltr inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-semibold transition-colors ${
                                  isSelected
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setModelFilter(isSelected ? 'all' : m)}
                                  className="hover:underline"
                                >
                                  {m}
                                </button>
                                {isAdmin && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={seriesModelBusy}
                                      onClick={() => {
                                        setRenamingSeriesModel(m);
                                        setRenamingSeriesModelDraft(m);
                                      }}
                                      aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                                      className={
                                        isSelected
                                          ? 'text-emerald-100 hover:text-white'
                                          : 'text-emerald-600/80 hover:text-[#0b63ce]'
                                      }
                                    >
                                      <Pencil className="h-2.5 w-2.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={seriesModelBusy}
                                      onClick={async () => {
                                        setSeriesModelBusy(true);
                                        try {
                                          await handleRemoveSeriesModel(activeBrand, seriesFilter, m);
                                        } finally {
                                          setSeriesModelBusy(false);
                                        }
                                      }}
                                      aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                                      className={
                                        isSelected
                                          ? 'text-emerald-100 hover:text-white'
                                          : 'text-emerald-500 hover:text-red-600'
                                      }
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </>
                                )}
                              </span>
                            );
                          })}
                          {isAdmin && !showSeriesModelEditor && (
                            <button
                              type="button"
                              onClick={() => setShowSeriesModelEditor(true)}
                              className="inline-flex h-6 items-center gap-1 rounded-lg border border-dashed border-emerald-400 px-2 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                            >
                              <Plus className="h-3 w-3" />
                              {t('إضافة موديل', 'Ajouter', 'Add')}
                            </button>
                          )}
                        </div>

                        {isAdmin && showSeriesModelEditor && (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const clean = seriesModelDraft.trim();
                              if (!clean) return;
                              setSeriesModelBusy(true);
                              try {
                                await handleAddSeriesModel(activeBrand, seriesFilter, clean);
                                setSeriesModelDraft('');
                              } finally {
                                setSeriesModelBusy(false);
                              }
                            }}
                            className="flex flex-wrap items-center gap-1.5"
                          >
                            <input
                              type="text"
                              maxLength={240}
                              value={seriesModelDraft}
                              onChange={(e) => setSeriesModelDraft(e.target.value)}
                              placeholder={t(
                                'أضف موديلات تعمل بنفس الأكواد (مثال: CS12-AF, CS18-AF)...',
                                'Modèles partageant ces codes (ex. CS12-AF, CS18-AF)...',
                                'Models sharing these codes (e.g. CS12-AF, CS18-AF)...'
                              )}
                              className="code-ltr h-8 min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="submit"
                              disabled={seriesModelBusy || !seriesModelDraft.trim()}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0b63ce] px-3 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              {t('حفظ', 'Enregistrer', 'Save')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowSeriesModelEditor(false)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                              aria-label={t('إغلاق', 'Fermer', 'Close')}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                </div>

                {/* Compact Search + Simplified Filters */}
                <div className="card-elevated space-y-2.5 rounded-2xl border border-slate-200/90 bg-white p-3 dark:border-slate-800 dark:bg-[#0f1724] sm:p-3.5">
                  <div className="relative">
                    <Search
                      className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
                        isAr ? 'right-3.5' : 'left-3.5'
                      }`}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        activeBrand
                          ? t(
                              `ابحث داخل ${
                                seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                                  ? `${getBrandDisplayName(activeBrand, lang)} ${seriesFilter}`
                                  : getBrandDisplayName(activeBrand, lang)
                              }...`,
                              `Rechercher dans ${
                                seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                                  ? `${getBrandDisplayName(activeBrand, lang)} ${seriesFilter}`
                                  : getBrandDisplayName(activeBrand, lang)
                              }...`,
                              `Search in ${
                                seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                                  ? `${getBrandDisplayName(activeBrand, lang)} ${seriesFilter}`
                                  : getBrandDisplayName(activeBrand, lang)
                              }...`
                            )
                          : t(
                              'ابحث بالكود (E1, CH05, U4) أو وصف العطل...',
                              'Rechercher un code (E1, CH05, U4) ou une panne...',
                              'Search by code (E1, CH05, U4) or fault description...'
                            )
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label={t('مسح البحث', 'Effacer la recherche', 'Clear search')}
                        className={`absolute top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${
                          isAr ? 'left-2' : 'right-2'
                        }`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter('all');
                        setOnlyBookmarks(false);
                      }}
                      className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] ${
                        categoryFilter === 'all' && !onlyBookmarks
                          ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {t('الكل', 'Tous', 'All')}
                    </button>

                    <button
                      type="button"
                      onClick={() => setOnlyBookmarks((v) => !v)}
                      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] ${
                        onlyBookmarks
                          ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={onlyBookmarks ? 'currentColor' : 'none'}
                      />
                      {t(
                        `المحفوظة (${bookmarks.length})`,
                        `Favoris (${bookmarks.length})`,
                        `Saved (${bookmarks.length})`
                      )}
                    </button>

                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          setCategoryFilter(categoryFilter === cat.id ? 'all' : cat.id)
                        }
                        className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-medium transition-colors ${
                          categoryFilter === cat.id
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                            : 'border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                        }`}
                      >
                        {getCategoryLabel(cat, lang)}
                      </button>
                    ))}

                    {isDirectSearchOrFilter && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap px-2.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        {t('مسح', 'Réinit.', 'Clear')}
                      </button>
                    )}
                  </div>

                  {/* Optional AC Model Selector Bar (shows extra brand/code models not already in the series bar, with full admin add/rename/delete) */}
                  {(() => {
                    const seriesKeySet = new Set(activeSeriesModels.map((m) => m.toLowerCase()));
                    const brandModelKeySet = new Set(
                      sanitizeModelList(activeBrand?.models).map((m) => m.toLowerCase())
                    );
                    const extraModels =
                      seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                        ? availableModelsForScope.filter((m) => !seriesKeySet.has(m.toLowerCase()))
                        : availableModelsForScope;
                    if (extraModels.length === 0 && !(isAdmin && activeBrand && (showBrandModelEditor || seriesFilter === 'all' || seriesFilter === GENERAL_SERIES_KEY))) {
                      return null;
                    }
                    return (
                      <div className="space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
                        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                          <span className="inline-flex shrink-0 items-center gap-1 pe-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <Tag className="h-3.5 w-3.5 text-[#0b63ce] dark:text-blue-400" />
                            {t('الموديل:', 'Modèle :', 'Model:')}
                          </span>
                          <button
                            type="button"
                            onClick={() => setModelFilter('all')}
                            className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                              modelFilter === 'all'
                                ? 'border-[#0b63ce] bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                            }`}
                          >
                            {t('كل الموديلات', 'Tous', 'All models')}
                          </button>
                          {extraModels.map((m) => {
                            const isSelected = modelFilter.toLowerCase() === m.toLowerCase();
                            const isBrandModel = Boolean(activeBrand && brandModelKeySet.has(m.toLowerCase()));
                            const isRenamingThis = isAdmin && isBrandModel && renamingBrandModel === m;
                            if (isRenamingThis && activeBrand) {
                              return (
                                <form
                                  key={m}
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    const next = renamingBrandModelDraft.trim();
                                    if (!next) return;
                                    setSeriesModelBusy(true);
                                    try {
                                      await handleRenameBrandModel(activeBrand, m, next);
                                      setRenamingBrandModel(null);
                                      setRenamingBrandModelDraft('');
                                    } finally {
                                      setSeriesModelBusy(false);
                                    }
                                  }}
                                  className="inline-flex shrink-0 items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    autoFocus
                                    maxLength={80}
                                    value={renamingBrandModelDraft}
                                    onChange={(e) => setRenamingBrandModelDraft(e.target.value)}
                                    className="code-ltr h-7 w-28 rounded-lg border border-[#0b63ce] bg-white px-2 text-xs text-left dark:bg-slate-900"
                                  />
                                  <button
                                    type="submit"
                                    disabled={seriesModelBusy || !renamingBrandModelDraft.trim()}
                                    className="flex h-7 items-center rounded-lg bg-[#0b63ce] px-2 text-[10px] font-bold text-white disabled:opacity-50"
                                    aria-label={t('حفظ', 'Enregistrer', 'Save')}
                                  >
                                    <Check className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingBrandModel(null);
                                      setRenamingBrandModelDraft('');
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
                                    aria-label={t('إلغاء', 'Annuler', 'Cancel')}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </form>
                              );
                            }
                            return (
                              <span
                                key={m}
                                className={`code-ltr inline-flex min-h-[30px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                                  isSelected
                                    ? 'border-[#0b63ce] bg-[#0b63ce] text-white'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setModelFilter(isSelected ? 'all' : m)}
                                  className="hover:underline"
                                >
                                  {m}
                                </button>
                                {isAdmin && isBrandModel && activeBrand && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={seriesModelBusy}
                                      onClick={() => {
                                        setRenamingBrandModel(m);
                                        setRenamingBrandModelDraft(m);
                                      }}
                                      aria-label={t(`تعديل الموديل ${m}`, `Renommer ${m}`, `Rename ${m}`)}
                                      className={
                                        isSelected
                                          ? 'text-blue-100 hover:text-white'
                                          : 'text-slate-400 hover:text-[#0b63ce]'
                                      }
                                    >
                                      <Pencil className="h-2.5 w-2.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={seriesModelBusy}
                                      onClick={async () => {
                                        setSeriesModelBusy(true);
                                        try {
                                          await handleRemoveBrandModel(activeBrand, m);
                                        } finally {
                                          setSeriesModelBusy(false);
                                        }
                                      }}
                                      aria-label={t(`حذف الموديل ${m}`, `Retirer ${m}`, `Remove ${m}`)}
                                      className={
                                        isSelected
                                          ? 'text-blue-100 hover:text-white'
                                          : 'text-slate-400 hover:text-red-600'
                                      }
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </>
                                )}
                              </span>
                            );
                          })}
                          {isAdmin && activeBrand && !showBrandModelEditor && (
                            <button
                              type="button"
                              onClick={() => setShowBrandModelEditor(true)}
                              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-dashed border-[#0b63ce]/50 px-2 text-[11px] font-semibold text-[#0b63ce] hover:bg-blue-50 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-950/40"
                            >
                              <Plus className="h-3 w-3" />
                              {t('إضافة موديل', 'Ajouter', 'Add')}
                            </button>
                          )}
                        </div>
                        {isAdmin && activeBrand && showBrandModelEditor && (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const clean = brandModelDraft.trim();
                              if (!clean) return;
                              setSeriesModelBusy(true);
                              try {
                                await handleAddBrandModel(activeBrand, clean);
                                setBrandModelDraft('');
                              } finally {
                                setSeriesModelBusy(false);
                              }
                            }}
                            className="flex flex-wrap items-center gap-1.5"
                          >
                            <input
                              type="text"
                              maxLength={240}
                              value={brandModelDraft}
                              onChange={(e) => setBrandModelDraft(e.target.value)}
                              placeholder={t(
                                'أضف موديل للماركة (افصل بفاصلة)...',
                                'Ajouter des modèles (séparés par virgule)...',
                                'Add brand models (comma-separated)...'
                              )}
                              className="code-ltr h-8 min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-left dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="submit"
                              disabled={seriesModelBusy || !brandModelDraft.trim()}
                              className="h-8 rounded-lg bg-[#0b63ce] px-3 text-xs font-semibold text-white hover:bg-[#094fa6] disabled:opacity-50"
                            >
                              {t('حفظ', 'OK', 'Add')}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowBrandModelEditor(false);
                                setBrandModelDraft('');
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                              aria-label={t('إغلاق', 'Fermer', 'Close')}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })()}

                  {modelFilter !== 'all' && modelFilterIsSharedSeries && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/90 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        {t(
                          `أكواد سلسلة «${seriesFilter}» مشتركة ومتوافقة مع الموديل «${modelFilter}».`,
                          `Les codes de la série « ${seriesFilter} » s’appliquent au modèle « ${modelFilter} ».`,
                          `All “${seriesFilter}” series codes are shared with and compatible with model “${modelFilter}”.`
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => setModelFilter('all')}
                        className="shrink-0 font-bold underline"
                      >
                        {t('عرض الكل', 'Tout afficher', 'Show all')}
                      </button>
                    </div>
                  )}

                  {modelFilter !== 'all' && modelFilterFellBackToGeneral && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200/80 bg-blue-50/60 px-3 py-2 text-xs text-[#0b63ce] dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300">
                      <span>
                        {t(
                          `لا توجد أكواد مخصصة حصرياً للموديل «${modelFilter}» بعد — يتم عرض الأكواد العامة المتوافقة مع هذه الماركة/السلسلة.`,
                          `Aucun code dédié au modèle « ${modelFilter} » — affichage des codes généraux compatibles.`,
                          `No codes dedicated exclusively to model “${modelFilter}” yet — showing compatible general codes.`
                        )}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            openCreateCodeModal({
                              brandId: brandFilter !== 'all' ? brandFilter : undefined,
                              series:
                                seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                                  ? seriesFilter
                                  : undefined,
                              model: modelFilter,
                            })
                          }
                          className="shrink-0 font-bold underline"
                        >
                          {t('إضافة كود لهذا الموديل', 'Ajouter un code', 'Add code for model')}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Results Section */}
                {filteredCodes.length === 0 ? (
                  <div className="card-elevated rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#0f1724]">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {onlyBookmarks
                        ? t(
                            'لم تقم بحفظ أي كود عطل بعد.',
                            'Aucun code enregistré en favori.',
                            'No saved error codes yet.'
                          )
                        : t(
                            'لا توجد أكواد مطابقة لخيارات البحث الحالية.',
                            'Aucun code ne correspond à votre recherche.',
                            'No error codes match your search.'
                          )}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {t(
                        'جرّب مسح الفلاتر أو العودة لاختيار سلسلة أو ماركة أخرى.',
                        'Effacez les filtres ou revenez choisir une autre série ou marque.',
                        'Clear filters or go back to select another series or brand.'
                      )}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            openCreateCodeModal({
                              brandId: brandFilter !== 'all' ? brandFilter : undefined,
                              series:
                                seriesFilter !== 'all' && seriesFilter !== GENERAL_SERIES_KEY
                                  ? seriesFilter
                                  : undefined,
                              model: modelFilter !== 'all' ? modelFilter : undefined,
                              category: categoryFilter !== 'all' ? categoryFilter : undefined,
                            })
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6]"
                        >
                          <Plus className="h-4 w-4" />
                          {t('إضافة كود هنا', 'Ajouter un code ici', 'Add code here')}
                        </button>
                      )}
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {t('مسح الفلاتر', 'Effacer les filtres', 'Clear filters')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleBackFromCodes}
                        className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {activeBrand && activeBrandHasSeries && !onlyBookmarks
                          ? t('العودة للسلاسل', 'Retour aux séries', 'Back to series')
                          : t('العودة للماركات', 'Retour aux marques', 'Back to brands')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card List */}
                    <div className="space-y-2.5 md:hidden">
                      {filteredCodes.map((raw) => {
                        const item = getLocalizedErrorCode(raw, lang);
                        const brand = brandMap[raw.brandId];
                        const category = CATEGORY_MAP[raw.category];
                        const isSelected = activeDesktopCode?.id === raw.id;
                        const isSaved = bookmarks.includes(raw.id);
                        const ChevronIcon = isAr ? ChevronLeft : ChevronRight;
                        return (
                          <div
                            key={raw.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleRowClick(raw)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleRowClick(raw);
                              }
                            }}
                            className={`card-elevated flex items-center gap-3 rounded-2xl border p-3.5 transition-all active:scale-[0.985] ${
                              isSelected
                                ? 'border-[#0b63ce]/60 bg-[#eff6ff]/70 dark:border-blue-500/50 dark:bg-[#0b63ce]/15'
                                : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724]'
                            }`}
                          >
                            <div className="flex min-h-[54px] min-w-[64px] shrink-0 items-center justify-center rounded-xl border border-blue-200/90 bg-blue-50/90 px-2.5 text-[#0b63ce] dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
                              <span className="code-ltr text-base font-extrabold leading-none tracking-tight">
                                {raw.code}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                                {item.title}
                              </h3>

                              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                  {getBrandDisplayName(brand, lang, raw.brandId)}
                                </span>
                                {raw.series && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-[#0b63ce] dark:text-blue-400">
                                      {raw.series}
                                    </span>
                                  </>
                                )}
                                {raw.model && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="code-ltr rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                      {raw.model}
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span>{getCategoryLabel(category, lang, raw.category)}</span>
                                {raw.isCustom && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                      {t('مخصص', 'Personnalisé', 'Custom')}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5">
                              {isAdmin && (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditCodeModal(raw);
                                    }}
                                    aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-blue-50 hover:text-[#0b63ce] dark:hover:bg-blue-950/50 dark:hover:text-blue-400"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (confirmDeleteCodeId !== raw.id) {
                                        setConfirmDeleteCodeId(raw.id);
                                        return;
                                      }
                                      setConfirmDeleteCodeId(null);
                                      void handleDeleteOrHideCode(raw);
                                    }}
                                    aria-label={t(
                                      'حذف أو إخفاء الكود',
                                      'Supprimer ou masquer le code',
                                      'Delete or hide code'
                                    )}
                                    className={`flex h-9 items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold transition-colors ${
                                      confirmDeleteCodeId === raw.id
                                        ? 'bg-red-600 text-white hover:bg-red-700'
                                        : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400'
                                    }`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    {confirmDeleteCodeId === raw.id && (
                                      <span>{t('تأكيد', 'OK', 'OK')}</span>
                                    )}
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(raw.id);
                                }}
                                aria-label={
                                  isSaved
                                    ? t('إزالة من المحفوظات', 'Retirer des favoris', 'Remove bookmark')
                                    : t('حفظ الكود', 'Ajouter aux favoris', 'Bookmark code')
                                }
                                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                                  isSaved
                                    ? 'text-[#0b63ce] hover:bg-blue-100/70 dark:text-blue-400 dark:hover:bg-blue-950/50'
                                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                                }`}
                              >
                                <Bookmark
                                  className="h-4 w-4"
                                  fill={isSaved ? 'currentColor' : 'none'}
                                />
                              </button>
                              <ChevronIcon className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table */}
                    <div className="card-elevated hidden flex-1 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1724] md:block">
                      <table className="w-full text-start text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-3 font-semibold">{t('الكود', 'Code', 'Code')}</th>
                            <th className="px-4 py-3 font-semibold">
                              {t('العطل والماركة', 'Panne & marque', 'Fault & brand')}
                            </th>
                            <th className="px-4 py-3 text-end font-semibold">
                              {t('حفظ', 'Favori', 'Save')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {filteredCodes.map((raw) => {
                            const item = getLocalizedErrorCode(raw, lang);
                            const brand = brandMap[raw.brandId];
                            const category = CATEGORY_MAP[raw.category];
                            const isSelected = activeDesktopCode?.id === raw.id;
                            const isSaved = bookmarks.includes(raw.id);
                            return (
                              <tr
                                key={raw.id}
                                onClick={() => handleRowClick(raw)}
                                className={`cursor-pointer transition-colors duration-100 ${
                                  isSelected
                                    ? 'bg-[#eff6ff]/85 dark:bg-[#0b63ce]/15'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                }`}
                              >
                                <td className="whitespace-nowrap px-4 py-3 align-top">
                                  <span
                                    className={`code-ltr text-base font-bold ${
                                      isSelected
                                        ? 'text-[#0b63ce] dark:text-blue-400'
                                        : 'text-slate-900 dark:text-slate-100'
                                    }`}
                                  >
                                    {raw.code}
                                  </span>
                                </td>
                                <td className="px-4 py-3 align-top">
                                  <div className="font-semibold leading-snug text-slate-900 dark:text-slate-100">
                                    {item.title}
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{getBrandDisplayName(brand, lang, raw.brandId)}</span>
                                    {raw.series && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">
                                          {raw.series}
                                        </span>
                                      </>
                                    )}
                                    {raw.model && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="code-ltr rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                          {raw.model}
                                        </span>
                                      </>
                                    )}
                                    <span aria-hidden="true">·</span>
                                    <span>{getCategoryLabel(category, lang, raw.category)}</span>
                                    {raw.isCustom && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                          {t('كود مخصص', 'Code personnalisé', 'Custom code')}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-end align-top">
                                  <div className="inline-flex items-center gap-1">
                                    {isAdmin && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openEditCodeModal(raw);
                                          }}
                                          aria-label={t('تعديل الكود', 'Modifier le code', 'Edit code')}
                                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-blue-50 hover:text-[#0b63ce] dark:hover:bg-blue-950/50 dark:hover:text-blue-400"
                                        >
                                          <Pencil className="h-4 w-4" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirmDeleteCodeId !== raw.id) {
                                              setConfirmDeleteCodeId(raw.id);
                                              return;
                                            }
                                            setConfirmDeleteCodeId(null);
                                            void handleDeleteOrHideCode(raw);
                                          }}
                                          aria-label={t(
                                            'حذف أو إخفاء الكود',
                                            'Supprimer ou masquer le code',
                                            'Delete or hide code'
                                          )}
                                          className={`inline-flex h-8 items-center justify-center gap-1 rounded-md px-1.5 text-[11px] font-bold transition-colors ${
                                            confirmDeleteCodeId === raw.id
                                              ? 'bg-red-600 text-white hover:bg-red-700'
                                              : 'text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400'
                                          }`}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                          {confirmDeleteCodeId === raw.id && (
                                            <span>{t('تأكيد', 'OK', 'OK')}</span>
                                          )}
                                        </button>
                                      </>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleBookmark(raw.id);
                                      }}
                                      aria-label={
                                        isSaved
                                          ? t('إزالة من المحفوظات', 'Retirer des favoris', 'Remove bookmark')
                                          : t('حفظ الكود', 'Ajouter aux favoris', 'Bookmark code')
                                      }
                                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                                        isSaved
                                          ? 'text-[#0b63ce] hover:bg-blue-100/70 dark:text-blue-400 dark:hover:bg-blue-950/50'
                                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                                      }`}
                                    >
                                      <Bookmark
                                        className="h-4 w-4"
                                        fill={isSaved ? 'currentColor' : 'none'}
                                      />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {brandFilter === 'midea' &&
                  seriesFilter.trim().toLowerCase() === 'armoire midea' &&
                  !onlyBookmarks && <MideaArmoireOutdoorTable lang={lang} />}

                {((brandFilter === 'midea' &&
                  seriesFilter.trim().toLowerCase() === 'midea inverter') ||
                  (brandFilter === 'condor' &&
                    seriesFilter.trim().toLowerCase() === 'alpha') ||
                  (brandFilter === 'kiowa' &&
                    seriesFilter.trim().toLowerCase() === 'saa-wkb23')) &&
                  !onlyBookmarks && <MideaCondorReferenceTables lang={lang} />}

                {brandFilter === 'geant' &&
                  (foldSeriesKey(seriesFilter) === 'artico' ||
                    foldSeriesKey(seriesFilter) === 'geant artico') &&
                  !onlyBookmarks && <GeantArticoReferenceTables lang={lang} />}

                {brandFilter === 'geant' &&
                  (foldSeriesKey(seriesFilter) === 'frostine' ||
                    foldSeriesKey(seriesFilter) === 'geant frostine') &&
                  !onlyBookmarks && <GeantFrostineReferenceTables lang={lang} />}

                {brandFilter === 'iris' &&
                  foldSeriesKey(seriesFilter) === 'azao' &&
                  !onlyBookmarks && (
                    <GeantArticoReferenceTables lang={lang} titleLabel="iRIS AZAO" />
                  )}

                {brandFilter === 'triboss' &&
                  foldSeriesKey(seriesFilter) === 'inverter 1' &&
                  !onlyBookmarks && (
                    <GeantArticoReferenceTables lang={lang} titleLabel="TRIBOSS Inverter 1" />
                  )}

                {brandFilter === 'tcl' &&
                  seriesFilter.trim().toLowerCase() === 'inverter' &&
                  !onlyBookmarks && (
                    <GeantFrostineReferenceTables lang={lang} titleLabel="TCL Inverter" />
                  )}

                {brandFilter === 'daikin' && !onlyBookmarks && (
                  <DaikinReferenceTables lang={lang} />
                )}

                {brandFilter === 'maxwell' &&
                  seriesFilter.trim().toLowerCase() === 'inverter' &&
                  !onlyBookmarks && <MaxwellReferenceTable lang={lang} />}

                {brandFilter === 'lg' && !onlyBookmarks && <LgReferenceTables lang={lang} />}

                {brandFilter === 'hisense' && !onlyBookmarks && (
                  <HisenseReferenceTables lang={lang} titleLabel="Hisense Smart DC Inverter" />
                )}

                {brandFilter === 'geant' &&
                  foldSeriesKey(seriesFilter) === 'era plus' &&
                  !onlyBookmarks && (
                    <HisenseReferenceTables lang={lang} titleLabel="Géant ERA PLUS" />
                  )}
              </div>

              <div className="hidden xl:sticky xl:top-16 xl:col-span-5 xl:block xl:h-[calc(100vh-4rem)]">
                {activeDesktopCode && (
                  <ErrorCodeDetail
                    errorCode={activeDesktopCode}
                    brandMap={brandMap}
                    isBookmarked={bookmarks.includes(activeDesktopCode.id)}
                    onToggleBookmark={toggleBookmark}
                    checkedSteps={checkedMap[activeDesktopCode.id] ?? []}
                    onToggleStep={toggleStep}
                    onResetSteps={resetSteps}
                    note={notesMap[activeDesktopCode.id] ?? ''}
                    onSaveNote={saveNote}
                    onLogJob={handleLogFromCode}
                    canLogJob={isAdmin}
                    isAdmin={isAdmin}
                    onEditCode={openEditCodeModal}
                    onRestoreCode={(id) => void handleRestoreBuiltInCode(id)}
                  />
                )}
              </div>
            </div>
          )}

          {activeView === 'diagram' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <InteractiveAcDiagram
                errorCodes={allErrorCodes}
                brandMap={brandMap}
                onSelectCode={handleSelectCodeFromOtherView}
                imageUrl={customBannerUrl || undefined}
                isAdmin={isAdmin}
                onAddCodeForComponent={(componentId) => openCreateCodeModal({ componentId })}
                onEditCode={openEditCodeModal}
              />
            </div>
          )}

          {activeView === 'wizard' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <SymptomWizard
                errorCodes={allErrorCodes}
                brandMap={brandMap}
                onSelectCode={handleSelectCodeFromOtherView}
                isAdmin={isAdmin}
                onEditCode={openEditCodeModal}
              />
            </div>
          )}

          {activeView === 'tools' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <TechTools
                defaultPressureUnit={settings.pressureUnit ?? 'bar'}
                defaultTempUnit={settings.tempUnit ?? 'C'}
                imageUrl={customBannerUrl || undefined}
                brands={allBrands}
                ntcSpecs={ntcSpecs}
                isAdmin={isAdmin}
                onAddNtcSpec={handleAddNtcSpec}
                onUpdateNtcSpec={handleUpdateNtcSpec}
                onDeleteNtcSpec={handleDeleteNtcSpec}
              />
            </div>
          )}

          {activeView === 'chat' && (
            <div className="mx-auto max-w-5xl p-3 sm:p-5">
              <TechChat
                messages={chatMessages}
                profile={profile}
                brands={allBrands}
                isAdmin={isAdmin}
                onSendMessage={handleSendChatMessage}
                onDeleteMessage={handleDeleteChatMessage}
              />
            </div>
          )}

          {activeView === 'log' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <ServiceLog
                entries={serviceLogs}
                brands={allBrands}
                brandMap={brandMap}
                onAdd={addServiceLog}
                onUpdate={isAdmin ? handleUpdateServiceLog : undefined}
                onUpdateStatus={updateServiceLogStatus}
                onDelete={deleteServiceLog}
                draftPrefill={logPrefill}
                onClearPrefill={() => setLogPrefill(null)}
                readOnly={!isAdmin}
              />
            </div>
          )}

          {activeView === 'admin' && isAdmin && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <AdminPanel
                currentAdminUid={profile.uid}
                users={adminUsers}
                usersError={adminUsersError}
                usersRefreshing={adminUsersRefreshing}
                onRefreshUsers={handleRefreshAdminUsers}
                settings={settings}
                brands={allBrands}
                hiddenBuiltInBrands={hiddenBuiltInBrands}
                brandMap={brandMap}
                allCodes={allErrorCodes}
                hiddenBuiltInCodes={hiddenBuiltInCodes}
                allServiceLogs={serviceLogs}
                onUpdateUserStatus={handleUpdateUserStatus}
                onUpdateUserRole={handleUpdateUserRole}
                onUpdateUserNote={handleUpdateUserNote}
                onDeleteUser={handleDeleteUser}
                onSaveSettings={handleSaveSettings}
                onSaveBrand={handleSaveBrand}
                onDeleteBrand={handleDeleteAnyBrand}
                onRestoreBrand={handleRestoreBrand}
                overriddenBuiltInBrandIds={overriddenBuiltInBrandIds}
                onResetBrandDefaults={handleResetBuiltInBrandToDefaults}
                onOpenCreateCode={(preset) => openCreateCodeModal(preset)}
                onOpenEditCode={openEditCodeModal}
                onDeleteAnyCode={handleDeleteOrHideCode}
                onRestoreCode={handleRestoreBuiltInCode}
                onUpdateLog={handleUpdateServiceLog}
                onDeleteLog={deleteServiceLog}
                initialTab={adminInitialTab}
                presetBrandSystemType={adminPresetSystemType}
              />
            </div>
          )}
        </main>
      </div>

      {activeModalCode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-0 backdrop-blur-[2px] sm:p-6"
          onClick={() => setModalCodeId(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="h-[100dvh] w-full overflow-hidden rounded-none shadow-2xl sm:h-full sm:max-h-[90vh] sm:max-w-3xl sm:rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ErrorCodeDetail
              errorCode={activeModalCode}
              brandMap={brandMap}
              isBookmarked={bookmarks.includes(activeModalCode.id)}
              onToggleBookmark={toggleBookmark}
              checkedSteps={checkedMap[activeModalCode.id] ?? []}
              onToggleStep={toggleStep}
              onResetSteps={resetSteps}
              note={notesMap[activeModalCode.id] ?? ''}
              onSaveNote={saveNote}
              onLogJob={handleLogFromCode}
              canLogJob={isAdmin}
              isAdmin={isAdmin}
              onEditCode={openEditCodeModal}
              onRestoreCode={(id) => void handleRestoreBuiltInCode(id)}
              onClose={() => setModalCodeId(null)}
              isModal
            />
          </div>
        </div>
      )}

      <QuickSearchModal
        isOpen={quickSearchOpen}
        onClose={() => setQuickSearchOpen(false)}
        errorCodes={allErrorCodes}
        brandMap={brandMap}
        onSelectCode={(code) => {
          setSelectedCodeId(code.id);
          if (activeView === 'codes' && window.innerWidth >= 1280) {
            setModalCodeId(null);
          } else {
            setModalCodeId(code.id);
          }
        }}
      />

      {/* Android / Mobile Bottom Navigation Bar */}
      <nav
        aria-label={t('التنقل السريع على الهاتف', 'Navigation mobile', 'Mobile navigation')}
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-slate-800 dark:bg-[#0f1724]/95 dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)] lg:hidden"
      >
        <div className="grid h-16 grid-cols-5 px-1">
          {[
            { id: 'codes' as AppView, label: t('الأكواد', 'Codes', 'Codes'), icon: Search },
            { id: 'diagram' as AppView, label: t('المخطط', 'Schéma', 'Diagram'), icon: Layers },
            { id: 'chat' as AppView, label: t('الدردشة', 'Chat', 'Chat'), icon: MessageSquare },
            { id: 'tools' as AppView, label: t('الأدوات', 'Outils', 'Tools'), icon: SlidersHorizontal },
            isAdmin
              ? { id: 'admin' as AppView, label: t('الإدارة', 'Admin', 'Admin'), icon: Shield }
              : { id: 'log' as AppView, label: t('السجل', 'Journal', 'Log'), icon: ClipboardList },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'codes' && activeView === 'codes' && !showBrandsStep) {
                    handleBackToBrands();
                  } else {
                    setActiveView(item.id);
                  }
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors active:scale-95 ${
                  isActive
                    ? 'text-[#0b63ce] dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span
                  className={`relative flex h-8 w-12 items-center justify-center rounded-xl transition-colors ${
                    isActive ? 'bg-[#eff6ff] dark:bg-blue-950/70' : ''
                  }`}
                >
                  <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.3 : 1.75} />
                  {item.id === 'admin' && pendingUsersCount > 0 && (
                    <span className="code-ltr absolute -top-0.5 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold leading-none text-white">
                      {pendingUsersCount > 9 ? '9+' : pendingUsersCount}
                    </span>
                  )}
                </span>
                <span className="truncate whitespace-nowrap leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {isAdmin && (
        <CodeEditorModal
          isOpen={codeEditorState.isOpen}
          mode={codeEditorState.mode}
          initialCode={codeEditorState.targetCode}
          presetBrandId={codeEditorState.presetBrandId}
          presetSystemType={codeEditorState.presetSystemType}
          presetSeries={codeEditorState.presetSeries}
          presetModel={codeEditorState.presetModel}
          presetComponentId={codeEditorState.presetComponentId}
          presetCategory={codeEditorState.presetCategory}
          brands={allBrands}
          brandMap={brandMap}
          onSave={handleSaveAnyCode}
          onDelete={handleDeleteOrHideCode}
          onRestore={handleRestoreBuiltInCode}
          onClose={closeCodeEditorModal}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
