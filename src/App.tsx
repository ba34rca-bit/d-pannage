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
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Bookmark,
  ClipboardList,
  Layers,
  Menu,
  Moon,
  Search,
  Shield,
  SlidersHorizontal,
  Stethoscope,
  Sun,
  X,
} from 'lucide-react';
import type {
  AcComponentId,
  AppView,
  Brand,
  ErrorCode,
  FaultCategory,
  PublicSettings,
  ServiceLogEntry,
  SeverityLevel,
  UserProfile,
  UserRole,
  UserStatus,
} from './types';
import { BRANDS, CATEGORIES, CATEGORY_MAP, SEVERITY_META } from './data/brands';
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
import { TechTools } from './components/TechTools';
import { ServiceLog } from './components/ServiceLog';
import { QuickSearchModal } from './components/QuickSearchModal';
import { AuthGate } from './components/AuthGate';
import { AdminPanel } from './components/AdminPanel';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { useLanguage } from './contexts/LanguageContext';
import {
  getBrandDisplayName,
  getCategoryLabel,
  getSeverityLabel,
  mapAuthErrorLocalized,
} from './data/translations';
import { getLocalizedErrorCode } from './data/errorCodesFr';

const DEFAULT_SETTINGS: PublicSettings = {
  allowRegistration: true,
  maintenanceMode: false,
  announcement: '',
};

export default function App() {
  const { lang, isFr } = useLanguage();
  const langRef = useRef(lang);
  langRef.current = lang;

  const viewTitles: Record<AppView, string> = useMemo(
    () => ({
      codes: isFr ? 'Guide des codes erreur' : 'دليل أكواد الأعطال',
      diagram: isFr ? 'Schéma interactif' : 'مخطط الأعطال التفاعلي',
      wizard: isFr ? 'Diagnostic guidé' : 'المُشخِّص التفاعلي',
      tools: isFr ? 'Outils technicien' : 'أدوات الفني',
      log: isFr ? 'Journal d’interventions' : 'سجل الصيانة الميداني',
      admin: isFr ? 'Administration' : 'لوحة إدارة النظام',
    }),
    [isFr]
  );

  // Firebase Auth & RBAC State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Public Settings
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);

  // Cloud-synced collections
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [customBrands, setCustomBrands] = useState<Brand[]>([]);
  const [customCodes, setCustomCodes] = useState<ErrorCode[]>([]);
  const [serviceLogs, setServiceLogs] = useState<ServiceLogEntry[]>([]);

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
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [seriesFilter, setSeriesFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FaultCategory>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | SeverityLevel>('all');
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);

  // Selected code
  const [selectedCodeId, setSelectedCodeId] = useState<string>(ERROR_CODES[2].id);
  const [modalCodeId, setModalCodeId] = useState<string | null>(null);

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

  // Merge built-in brands with admin-managed custom brands & series
  const allBrands = useMemo<Brand[]>(() => {
    const customMap = new Map(customBrands.map((b) => [b.id, b]));
    const mergedBuiltIn = BRANDS.map((b) => {
      const override = customMap.get(b.id);
      if (override) {
        return {
          ...b,
          series: override.series ?? [],
          isCustom: false,
        };
      }
      return b;
    });
    const builtInIds = new Set(BRANDS.map((b) => b.id));
    const extras = customBrands
      .filter((b) => !builtInIds.has(b.id))
      .map((b) => ({ ...b, isCustom: true }));
    return [...mergedBuiltIn, ...extras];
  }, [customBrands]);

  const brandMap = useMemo<Record<string, Brand>>(
    () => Object.fromEntries(allBrands.map((b) => [b.id, b])),
    [allBrands]
  );

  // Combine built-in error codes with admin-managed custom codes
  const allErrorCodes = useMemo(() => {
    return [...customCodes, ...ERROR_CODES];
  }, [customCodes]);

  // Load public settings (no PII)
  useEffect(() => {
    const ref = doc(db, 'settings', 'public');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as PublicSettings;
          setSettings({
            allowRegistration: data.allowRegistration ?? true,
            maintenanceMode: data.maintenanceMode ?? false,
            announcement: data.announcement ?? '',
          });
        }
      },
      () => {
        // Ignore if doc doesn't exist yet or transiently offline
      }
    );
    return unsub;
  }, []);

  // Ensure user profile exists in Firestore after sign-in / registration
  const ensureUserProfile = useCallback(async (user: User, preferredUsername?: string) => {
    const userRef = doc(db, 'users', user.uid);
    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    }

    const isVerifiedBootstrapAdmin =
      user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() && user.emailVerified;

    if (!snap.exists()) {
      const cleanName = (
        preferredUsername ||
        user.displayName ||
        user.email?.split('@')[0] ||
        'فني جديد'
      ).slice(0, 60);

      const newProfile = {
        uid: user.uid,
        username: cleanName,
        email: (user.email ?? '').toLowerCase().slice(0, 160),
        role: isVerifiedBootstrapAdmin ? 'admin' : 'technician',
        status: isVerifiedBootstrapAdmin ? 'active' : 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(userRef, newProfile);
      } catch (error) {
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
      } catch (err) {
        console.error('Failed to load profile:', err);
        setProfile(null);
        setProfileLoadError(
          langRef.current === 'fr'
            ? 'Impossible de charger les données de votre compte. Vérifiez votre connexion Internet et réessayez.'
            : 'تعذر تحميل بيانات حسابك من الخادم. تحقق من الاتصال بالإنترنت ثم اضغط «إعادة المحاولة».'
        );
      } finally {
        setProfileLoading(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, [ensureUserProfile]);

  // Live profile listener so when Admin activates a pending technician, the gate unlocks automatically!
  const currentUid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !currentUid) return;
    const unsub = onSnapshot(
      doc(db, 'users', currentUid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
          setProfileLoadError(null);
        }
      },
      (error) => {
        logFirestoreError(error, OperationType.GET, `users/${currentUid}`);
      }
    );
    return unsub;
  }, [authReady, currentUid]);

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
            series: Array.isArray(data.series)
              ? data.series.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
              : [],
            isCustom: true,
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
    const q = query(collection(db, path), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ErrorCode[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            code: data.code ?? '',
            brandId: data.brandId ?? 'lg',
            series: typeof data.series === 'string' && data.series.trim() ? data.series.trim() : undefined,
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
            isCustom: true,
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

  // Subscribe to Service Logs (Admin sees all; active technician sees strictly own logs)
  useEffect(() => {
    if (!authReady || !currentUid || !isAuthorized) return;
    const path = 'serviceLogs';
    const q = isAdmin
      ? query(collection(db, path), limit(200))
      : query(collection(db, path), where('ownerId', '==', currentUid), limit(100));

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

  // Admin-only: live list of all registered technicians
  useEffect(() => {
    if (!authReady || !currentUid || !isAdmin) return;
    const path = 'users';
    const q = query(collection(db, path), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAdminUsers(snap.docs.map((d) => d.data() as UserProfile));
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, currentUid, isAdmin]);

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
        lang === 'fr'
          ? 'Impossible de charger les données de votre compte. Vérifiez votre connexion Internet.'
          : 'تعذر تحميل بيانات حسابك. تحقق من اتصال الإنترنت وأعد المحاولة.'
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthBusy(true);
    try {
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

  const handleSaveSettings = async (
    next: Pick<PublicSettings, 'allowRegistration' | 'maintenanceMode' | 'announcement'>
  ) => {
    if (!profile) return;
    const path = 'settings/public';
    try {
      await setDoc(doc(db, 'settings', 'public'), {
        allowRegistration: next.allowRegistration,
        maintenanceMode: next.maintenanceMode,
        announcement: next.announcement.slice(0, 400),
        updatedBy: profile.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleSaveBrand = async (payload: {
    id?: string;
    nameAr: string;
    nameEn: string;
    origin: string;
    codeFormatHint: string;
    series: string[];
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

    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        await updateDoc(docRef, {
          nameAr: payload.nameAr.slice(0, 60),
          nameEn: payload.nameEn.slice(0, 60),
          origin: payload.origin.slice(0, 60),
          codeFormatHint: payload.codeFormatHint.slice(0, 100),
          series: cleanSeries,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          nameAr: payload.nameAr.slice(0, 60),
          nameEn: payload.nameEn.slice(0, 60),
          origin: payload.origin.slice(0, 60),
          codeFormatHint: payload.codeFormatHint.slice(0, 100),
          series: cleanSeries,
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

  const handleDeleteCustomBrand = async (id: string) => {
    const path = `customBrands/${id}`;
    try {
      await deleteDoc(doc(db, 'customBrands', id));
      if (brandFilter === id) {
        setBrandFilter('all');
        setSeriesFilter('all');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleAddCustomCode = async (payload: {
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
  }) => {
    if (!profile) return;
    const path = 'customErrorCodes';
    try {
      const docData: Record<string, unknown> = {
        code: payload.code.slice(0, 30),
        brandId: payload.brandId.slice(0, 40),
        category: payload.category,
        severity: payload.severity,
        componentId: payload.componentId,
        title: payload.title.slice(0, 160),
        summary: payload.summary.slice(0, 600),
        causes: payload.causes.slice(0, 15).map((s) => s.slice(0, 400)),
        checkSteps: payload.checkSteps.slice(0, 20).map((s) => s.slice(0, 400)),
        safetyNote: payload.safetyNote.slice(0, 300),
        commonPart: payload.commonPart.slice(0, 120),
        createdBy: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.series && payload.series.trim()) {
        docData.series = payload.series.trim().slice(0, 60);
      }
      await addDoc(collection(db, path), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteCustomCode = async (id: string) => {
    const path = `customErrorCodes/${id}`;
    try {
      await deleteDoc(doc(db, 'customErrorCodes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Service Logs CRUD (Firestore)
  const addServiceLog = async (entry: Omit<ServiceLogEntry, 'id' | 'ownerId' | 'ownerUsername'>) => {
    if (!profile) return;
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

  const updateServiceLogStatus = async (id: string, status: ServiceLogEntry['status']) => {
    const path = `serviceLogs/${id}`;
    try {
      await updateDoc(doc(db, 'serviceLogs', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteServiceLog = async (id: string) => {
    const path = `serviceLogs/${id}`;
    try {
      await deleteDoc(doc(db, 'serviceLogs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Available series for current brand filter
  const availableSeries = useMemo(() => {
    const set = new Set<string>();
    if (brandFilter !== 'all') {
      for (const s of brandMap[brandFilter]?.series ?? []) {
        set.add(s);
      }
      for (const c of allErrorCodes) {
        if (c.brandId === brandFilter && c.series?.trim()) {
          set.add(c.series.trim());
        }
      }
    } else {
      for (const b of allBrands) {
        for (const s of b.series ?? []) set.add(s);
      }
      for (const c of allErrorCodes) {
        if (c.series?.trim()) set.add(c.series.trim());
      }
    }
    return Array.from(set);
  }, [brandFilter, brandMap, allBrands, allErrorCodes]);

  // Filtered Error Codes
  const filteredCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allErrorCodes.filter((item) => {
      if (brandFilter !== 'all' && item.brandId !== brandFilter) return false;
      if (
        seriesFilter !== 'all' &&
        (item.series ?? '').trim().toLowerCase() !== seriesFilter.toLowerCase()
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (severityFilter !== 'all' && item.severity !== severityFilter) return false;
      if (onlyBookmarks && !bookmarks.includes(item.id)) return false;

      if (!q) return true;
      const brand = brandMap[item.brandId];
      const cat = CATEGORY_MAP[item.category];
      const loc = getLocalizedErrorCode(item, lang);
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (item.series && item.series.toLowerCase().includes(q)) ||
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
  }, [
    allErrorCodes,
    brandMap,
    searchQuery,
    brandFilter,
    seriesFilter,
    categoryFilter,
    severityFilter,
    onlyBookmarks,
    bookmarks,
    lang,
  ]);

  const activeDesktopCode = useMemo(() => {
    return allErrorCodes.find((c) => c.id === selectedCodeId) ?? filteredCodes[0] ?? allErrorCodes[0];
  }, [allErrorCodes, selectedCodeId, filteredCodes]);

  const activeModalCode = useMemo(() => {
    return modalCodeId ? allErrorCodes.find((c) => c.id === modalCodeId) ?? null : null;
  }, [allErrorCodes, modalCodeId]);

  const pendingUsersCount = useMemo(
    () => adminUsers.filter((u) => u.status === 'pending').length,
    [adminUsers]
  );

  // Loading gate
  if (!authReady || profileLoading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f4f6f9] dark:bg-[#0b111a]">
        <div className="text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b63ce] text-base font-bold text-white">
            {isFr ? 'T' : 'ت'}
          </span>
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            {isFr ? 'Vérification du compte...' : 'جاري التحقق من حالة الحساب...'}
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
            {isFr ? 'T' : 'ت'}
          </span>
          <h1 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-100">
            {isFr ? 'Problème de connexion au compte' : 'تعذر تحميل بيانات الحساب'}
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
              {isFr ? 'Réessayer' : 'إعادة المحاولة'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={authBusy}
              className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {isFr ? 'Déconnexion' : 'خروج'}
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
    setModalCodeId(null);
    setLogPrefill({
      brandId: errorCode.brandId,
      series: errorCode.series,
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

  const handleResetFilters = () => {
    setSearchQuery('');
    setBrandFilter('all');
    setSeriesFilter('all');
    setCategoryFilter('all');
    setSeverityFilter('all');
    setOnlyBookmarks(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    brandFilter !== 'all' ||
    seriesFilter !== 'all' ||
    categoryFilter !== 'all' ||
    severityFilter !== 'all' ||
    onlyBookmarks;

  return (
    <div className="flex min-h-[100dvh] bg-[#f4f6f9] text-slate-900 dark:bg-[#0b111a] dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        totalCodes={allErrorCodes.length}
        totalBrands={allBrands.length}
        bookmarkCount={bookmarks.length}
        logCount={serviceLogs.length}
        pendingUsersCount={pendingUsersCount}
        profile={profile}
        onOpenBookmarks={() => {
          setActiveView('codes');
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
              aria-label={isFr ? 'Ouvrir le menu' : 'فتح القائمة'}
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden whitespace-nowrap text-slate-400 dark:text-slate-500 sm:inline">
                {isFr ? 'Tashkhees' : 'تشخيص'}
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
              aria-label={isFr ? 'Recherche rapide' : 'بحث سريع'}
            >
              <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">
                {isFr ? 'Recherche rapide...' : 'بحث سريع...'}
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
                isFr
                  ? isDark
                    ? 'Passer au thème clair'
                    : 'Passer au thème sombre'
                  : isDark
                  ? 'التبديل للوضع الفاتح'
                  : 'التبديل للوضع الداكن'
              }
              title={
                isFr
                  ? isDark
                    ? 'Thème clair'
                    : 'Thème sombre'
                  : isDark
                  ? 'الوضع الفاتح'
                  : 'الوضع الداكن'
              }
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Announcement banner inside app */}
        {settings.announcement && activeView !== 'admin' && (
          <div className="no-print border-b border-blue-200 bg-blue-50/70 px-4 py-2 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200 sm:px-6">
            <strong className="font-semibold">{isFr ? 'Note : ' : 'تنويه: '}</strong>
            {settings.announcement}
          </div>
        )}

        <main className="flex-1 pb-24 lg:pb-0">
          {activeView === 'codes' && (
            <div className="grid min-h-[calc(100dvh-4rem)] xl:grid-cols-12">
              <div className="flex min-w-0 flex-col p-4 sm:p-6 xl:col-span-7">
                <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {isFr ? 'Guide des codes erreur CVC' : 'دليل أكواد أعطال التكييف'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {isFr
                        ? 'Recherchez par code ou par marque pour accéder aux causes, mesures et étapes de dépannage.'
                        : 'ابحث بالكود أو الماركة للوصول إلى الأسباب والقياسات المرجعية وخطوات الإصلاح.'}
                    </p>
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {isFr
                      ? `${filteredCodes.length} sur ${allErrorCodes.length} codes`
                      : `عرض ${filteredCodes.length} من أصل ${allErrorCodes.length} كود`}
                  </div>
                </div>

                <div className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1724]">
                  <div className="grid gap-3 sm:grid-cols-12">
                    <div className="relative sm:col-span-7">
                      <Search
                        className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
                          isFr ? 'left-3' : 'right-3'
                        }`}
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                          isFr
                            ? 'Code (CH05, E1, U4) ou description...'
                            : 'ابحث بالكود (CH05, E1, U4) أو وصف العطل...'
                        }
                        className={`h-10 w-full rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900 ${
                          isFr ? 'pl-9 pr-3' : 'pr-9 pl-3'
                        }`}
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <select
                        value={brandFilter}
                        onChange={(e) => {
                          setBrandFilter(e.target.value);
                          setSeriesFilter('all');
                        }}
                        aria-label={isFr ? 'Filtrer par marque' : 'تصفية حسب الماركة'}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        <option value="all">
                          {isFr
                            ? `Toutes les marques (${allBrands.length})`
                            : `جميع الماركات (${allBrands.length})`}
                        </option>
                        {allBrands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {isFr ? getBrandDisplayName(b, lang) : `${b.nameAr} — ${b.nameEn}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {availableSeries.length > 0 && (
                        <select
                          value={seriesFilter}
                          onChange={(e) => setSeriesFilter(e.target.value)}
                          aria-label={isFr ? 'Filtrer par série' : 'تصفية حسب السلسلة'}
                          className="h-8 rounded-md border border-[#0b63ce]/30 bg-[#eff6ff]/70 px-2.5 text-xs font-medium text-[#0b63ce] dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300"
                        >
                          <option value="all">
                            {isFr ? 'Toutes les séries' : 'كل السلاسل'}
                          </option>
                          {availableSeries.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}

                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value as 'all' | FaultCategory)}
                        aria-label={isFr ? 'Filtrer par catégorie' : 'تصفية حسب التصنيف'}
                        className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <option value="all">{isFr ? 'Toutes catégories' : 'كل التصنيفات'}</option>
                        {CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {getCategoryLabel(cat, lang)}
                          </option>
                        ))}
                      </select>

                      <select
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value as 'all' | SeverityLevel)}
                        aria-label={isFr ? 'Filtrer par gravité' : 'تصفية حسب درجة الخطورة'}
                        className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <option value="all">{isFr ? 'Toute gravité' : 'كل الدرجات'}</option>
                        <option value="critical">{getSeverityLabel('critical', lang)}</option>
                        <option value="warning">{getSeverityLabel('warning', lang)}</option>
                        <option value="info">{getSeverityLabel('info', lang)}</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setOnlyBookmarks((v) => !v)}
                        className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-xs font-medium transition-colors ${
                          onlyBookmarks
                            ? 'border-[#0b63ce]/40 bg-[#eff6ff] text-[#0b63ce] dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={onlyBookmarks ? 'currentColor' : 'none'}
                        />
                        {isFr ? `Favoris (${bookmarks.length})` : `المحفوظة (${bookmarks.length})`}
                      </button>
                    </div>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex h-8 items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        {isFr ? 'Effacer' : 'مسح الفلاتر'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1724]">
                  {filteredCodes.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {onlyBookmarks
                          ? isFr
                            ? 'Aucun code enregistré en favori.'
                            : 'لم تقم بحفظ أي كود عطل بعد.'
                          : isFr
                          ? 'Aucun code ne correspond à votre recherche.'
                          : 'لا توجد أكواد مطابقة لخيارات البحث الحالية.'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {isFr
                          ? 'Effacez les filtres ou recherchez directement un code comme E1 ou CH05.'
                          : 'جرّب مسح الفلاتر أو البحث برقم الكود فقط مثل E1 أو CH05.'}
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#0b63ce] px-4 text-xs font-semibold text-white hover:bg-[#094fa6]"
                        >
                          {isFr ? 'Afficher tous les codes' : 'عرض جميع الأكواد'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Mobile Card List */}
                      <div className="divide-y divide-slate-200 md:hidden dark:divide-slate-800">
                        {filteredCodes.map((raw) => {
                          const item = getLocalizedErrorCode(raw, lang);
                          const brand = brandMap[raw.brandId];
                          const category = CATEGORY_MAP[raw.category];
                          const severity = SEVERITY_META[raw.severity];
                          const isSelected = activeDesktopCode?.id === raw.id;
                          const isSaved = bookmarks.includes(raw.id);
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
                              className={`flex items-start gap-3 px-3.5 py-3.5 transition-colors active:bg-slate-100 dark:active:bg-slate-800/60 ${
                                isSelected
                                  ? 'bg-[#eff6ff]/80 dark:bg-[#0b63ce]/15'
                                  : 'bg-white dark:bg-[#0f1724]'
                              }`}
                            >
                              <div className="flex min-w-[3.75rem] shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 dark:border-slate-700 dark:bg-slate-900">
                                <span
                                  className={`code-ltr text-sm font-extrabold leading-none ${
                                    isSelected
                                      ? 'text-[#0b63ce] dark:text-blue-400'
                                      : 'text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  {raw.code}
                                </span>
                                <span
                                  className={`mt-1.5 h-1.5 w-6 rounded-full ${
                                    raw.severity === 'critical'
                                      ? 'bg-red-500'
                                      : raw.severity === 'warning'
                                      ? 'bg-amber-500'
                                      : 'bg-[#0b63ce]'
                                  }`}
                                  aria-hidden="true"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                                    {item.title}
                                  </h3>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleBookmark(raw.id);
                                    }}
                                    aria-label={
                                      isSaved
                                        ? isFr
                                          ? 'Retirer des favoris'
                                          : 'إزالة من المحفوظات'
                                        : isFr
                                        ? 'Ajouter aux favoris'
                                        : 'حفظ الكود'
                                    }
                                    className={`-mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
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

                                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="font-medium text-slate-700 dark:text-slate-300">
                                    {getBrandDisplayName(brand, lang, raw.brandId)}
                                  </span>
                                  {raw.series && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                        {raw.series}
                                      </span>
                                    </>
                                  )}
                                  <span aria-hidden="true">·</span>
                                  <span>{getCategoryLabel(category, lang, raw.category)}</span>
                                </div>

                                <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                                  <span className={`font-semibold ${severity.textClass}`}>
                                    {getSeverityLabel(raw.severity, lang)}
                                  </span>
                                  {raw.isCustom && (
                                    <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                      · {isFr ? 'Personnalisé' : 'مخصص'}
                                    </span>
                                  )}
                                </div>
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
                              <th className="px-4 py-3 font-semibold">{isFr ? 'Code' : 'الكود'}</th>
                              <th className="px-4 py-3 font-semibold">
                                {isFr ? 'Panne & marque' : 'العطل والماركة'}
                              </th>
                              <th className="hidden px-4 py-3 font-semibold sm:table-cell">
                                {isFr ? 'Gravité' : 'الخطورة'}
                              </th>
                              <th className="px-4 py-3 text-end font-semibold">
                                {isFr ? 'Favori' : 'حفظ'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {filteredCodes.map((raw) => {
                              const item = getLocalizedErrorCode(raw, lang);
                              const brand = brandMap[raw.brandId];
                              const category = CATEGORY_MAP[raw.category];
                              const severity = SEVERITY_META[raw.severity];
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
                                      <span aria-hidden="true">·</span>
                                      <span>{getCategoryLabel(category, lang, raw.category)}</span>
                                      {raw.isCustom && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="font-medium text-[#0b63ce] dark:text-blue-400">
                                            {isFr ? 'Code personnalisé' : 'كود مخصص'}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td className="hidden whitespace-nowrap px-4 py-3 align-top text-xs font-semibold sm:table-cell">
                                    <span className={severity.textClass}>
                                      {getSeverityLabel(raw.severity, lang)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-end align-top">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleBookmark(raw.id);
                                      }}
                                      aria-label={
                                        isSaved
                                          ? isFr
                                            ? 'Retirer des favoris'
                                            : 'إزالة من المحفوظات'
                                          : isFr
                                          ? 'Ajouter aux favoris'
                                          : 'حفظ الكود'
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
              />
            </div>
          )}

          {activeView === 'wizard' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <SymptomWizard
                errorCodes={allErrorCodes}
                brandMap={brandMap}
                onSelectCode={handleSelectCodeFromOtherView}
              />
            </div>
          )}

          {activeView === 'tools' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <TechTools />
            </div>
          )}

          {activeView === 'log' && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <ServiceLog
                entries={serviceLogs}
                brands={allBrands}
                brandMap={brandMap}
                onAdd={addServiceLog}
                onUpdateStatus={updateServiceLogStatus}
                onDelete={deleteServiceLog}
                draftPrefill={logPrefill}
                onClearPrefill={() => setLogPrefill(null)}
              />
            </div>
          )}

          {activeView === 'admin' && isAdmin && (
            <div className="mx-auto max-w-6xl p-4 sm:p-6">
              <AdminPanel
                currentAdminUid={profile.uid}
                users={adminUsers}
                settings={settings}
                brands={allBrands}
                brandMap={brandMap}
                customCodes={customCodes}
                allServiceLogs={serviceLogs}
                onUpdateUserStatus={handleUpdateUserStatus}
                onUpdateUserRole={handleUpdateUserRole}
                onUpdateUserNote={handleUpdateUserNote}
                onDeleteUser={handleDeleteUser}
                onSaveSettings={handleSaveSettings}
                onSaveBrand={handleSaveBrand}
                onDeleteCustomBrand={handleDeleteCustomBrand}
                onAddCustomCode={handleAddCustomCode}
                onDeleteCustomCode={handleDeleteCustomCode}
                onDeleteLog={deleteServiceLog}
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
        aria-label={isFr ? 'Navigation mobile' : 'التنقل السريع على الهاتف'}
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 shadow-[0_-1px_12px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-slate-800 dark:bg-[#0f1724]/95 dark:shadow-none lg:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          {[
            { id: 'codes' as AppView, label: isFr ? 'Codes' : 'الأكواد', icon: Search },
            { id: 'diagram' as AppView, label: isFr ? 'Schéma' : 'المخطط', icon: Layers },
            { id: 'wizard' as AppView, label: isFr ? 'Diag.' : 'التشخيص', icon: Stethoscope },
            { id: 'tools' as AppView, label: isFr ? 'Outils' : 'الأدوات', icon: SlidersHorizontal },
            isAdmin
              ? { id: 'admin' as AppView, label: isFr ? 'Admin' : 'الإدارة', icon: Shield }
              : { id: 'log' as AppView, label: isFr ? 'Journal' : 'السجل', icon: ClipboardList },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#0b63ce] dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-[#0b63ce] dark:bg-blue-400"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.3 : 1.7} />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
