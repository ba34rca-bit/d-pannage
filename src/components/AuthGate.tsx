import { useState } from 'react';
import {
  ChevronDown,
  Clock,
  Download,
  Globe,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import type { PublicSettings, UserProfile } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import {
  DEFAULT_ANDROID_APK_URL,
  formatWebsiteLabel,
  getAppDisplayName,
  getAppTagline,
  getLogoInitial,
  getSafeHeroImageUrl,
  getSafeLogoUrl,
  normalizeWebsiteHref,
} from '../utils/branding';

const DEFAULT_CUTAWAY_IMAGE = '/src/assets/images/ac_system_cutaway_1798479192846.jpg';

interface AuthGateProps {
  mode: 'auth' | 'pending' | 'suspended' | 'maintenance';
  profile?: UserProfile | null;
  settings: PublicSettings;
  authError: string | null;
  isBusy: boolean;
  onLoginEmail: (email: string, password: string) => Promise<void>;
  onRegisterEmail: (username: string, email: string, password: string) => Promise<void>;
  onLoginGoogle: () => Promise<void>;
  onLogout: () => Promise<void>;
  onRefreshStatus: () => Promise<void>;
  onUpdateUsername: (newUsername: string) => Promise<void>;
  onClearError: () => void;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.72.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

export function AuthGate({
  mode,
  profile,
  settings,
  authError,
  isBusy,
  onLoginEmail,
  onRegisterEmail,
  onLoginGoogle,
  onLogout,
  onRefreshStatus,
  onUpdateUsername,
  onClearError,
}: AuthGateProps) {
  const { lang, isAr, t } = useLanguage();
  const { isInstalled } = usePWAInstall();
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailTab, setEmailTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pendingName, setPendingName] = useState(profile?.username ?? '');
  const [nameSaved, setNameSaved] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError || authError;

  const appName = getAppDisplayName(settings, lang);
  const appTagline = getAppTagline(settings);
  const logoInitial = getLogoInitial(settings, lang);
  const logoUrl = getSafeLogoUrl(settings);
  const heroImage = getSafeHeroImageUrl(settings, DEFAULT_CUTAWAY_IMAGE);
  const websiteHref = normalizeWebsiteHref(settings.websiteUrl);
  const websiteLabel = formatWebsiteLabel(settings.websiteUrl);

  const BrandLogo = ({ size = 'md' }: { size?: 'sm' | 'md' }) => {
    const dims = size === 'sm' ? 'h-8 w-8 rounded-md text-sm' : 'h-9 w-9 rounded-xl text-sm shadow-sm';
    if (logoUrl) {
      return (
        <img
          src={logoUrl}
          alt={appName}
          className={`${dims} shrink-0 border border-slate-200 bg-white object-cover dark:border-slate-700`}
        />
      );
    }
    return (
      <span
        className={`flex ${dims} shrink-0 items-center justify-center bg-[#0b63ce] font-bold text-white`}
      >
        {logoInitial}
      </span>
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setLocalError(
        t(
          'يرجى إدخال البريد الإلكتروني وكلمة المرور.',
          'Veuillez saisir votre adresse e-mail et votre mot de passe.',
          'Please enter your email address and password.'
        )
      );
      return;
    }

    if (emailTab === 'register') {
      const cleanName = username.trim();
      if (cleanName.length < 2) {
        setLocalError(
          t(
            'يرجى إدخال اسم المستخدم (حرفين على الأقل).',
            'Veuillez saisir un nom complet (au moins 2 caractères).',
            'Please enter your full name (at least 2 characters).'
          )
        );
        return;
      }
      if (password.length < 6) {
        setLocalError(
          t(
            'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
            'Le mot de passe doit contenir au moins 6 caractères.',
            'Password must be at least 6 characters.'
          )
        );
        return;
      }
      if (password !== confirmPassword) {
        setLocalError(
          t(
            'كلمتا المرور غير متطابقتين.',
            'Les mots de passe ne correspondent pas.',
            'Passwords do not match.'
          )
        );
        return;
      }
      await onRegisterEmail(cleanName, cleanEmail, password);
    } else {
      await onLoginEmail(cleanEmail, password);
    }
  };

  const handleSavePendingName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pendingName.trim();
    if (trimmed.length < 2) return;
    await onUpdateUsername(trimmed);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  // Pending / Suspended / Maintenance Gate
  if (mode === 'pending' || mode === 'suspended' || mode === 'maintenance') {
    const isPending = mode === 'pending';
    const isSuspended = mode === 'suspended';

    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f4f6f9] p-4 dark:bg-[#0b111a]">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f1724] sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <BrandLogo size="sm" />
              <div className="min-w-0 leading-tight">
                <div className="truncate text-base font-bold text-slate-900 dark:text-slate-100">
                  {appName}
                </div>
                <div className="code-ltr truncate text-[11px] font-semibold text-[#0b63ce] dark:text-blue-400">
                  {appTagline}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <LanguageSwitcher compact />
              <PWAInstallButton compact />
            </div>
          </div>

          <div
            className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border ${
              isPending
                ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-400'
                : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400'
            }`}
          >
            {isPending ? <Clock className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
          </div>

          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isPending
              ? t(
                  'طلب عضويتك قيد المراجعة',
                  'Votre demande est en cours de validation',
                  'Your request is pending approval'
                )
              : isSuspended
              ? t(
                  'هذا الحساب موقوف مؤقتاً',
                  'Ce compte est temporairement suspendu',
                  'This account is temporarily suspended'
                )
              : t(
                  'المنصة قيد التحديث حالياً',
                  'Plateforme en cours de mise à jour',
                  'Platform under maintenance'
                )}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isPending
              ? t(
                  'تم استلام طلب تسجيلك بنجاح. سيُفتح لك الدخول إلى دليل الأعطال والأدوات فور اعتماد حسابك.',
                  'Votre inscription a bien été enregistrée. L’accès au guide des pannes et aux outils sera ouvert dès validation de votre compte.',
                  'Your registration has been received. Access to the error codes guide and field tools will unlock once your account is approved.'
                )
              : isSuspended
              ? t(
                  'تم إيقاف صلاحية الدخول لهذا الحساب. يرجى التواصل مع مشرف الفريق للمساعدة.',
                  'L’accès à ce compte a été désactivé. Contactez votre responsable d’équipe pour obtenir de l’aide.',
                  'Access for this account has been disabled. Please contact your team administrator for help.'
                )
              : t(
                  'نعمل حالياً على تحديث بيانات المنصة. يرجى المحاولة مرة أخرى بعد قليل.',
                  'Nous mettons à jour les données de la plateforme. Merci de réessayer dans un instant.',
                  'We are currently updating the platform data. Please try again shortly.'
                )}
          </p>

          {profile && (
            <dl className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70 text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">
                  {t('الاسم', 'Nom', 'Name')}
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">
                  {profile.username}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">
                  {t('البريد الإلكتروني', 'E-mail', 'Email')}
                </dt>
                <dd className="code-ltr font-medium text-slate-800 dark:text-slate-200">
                  {profile.email}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">
                  {t('الحالة', 'Statut', 'Status')}
                </dt>
                <dd
                  className={`font-bold ${
                    isPending
                      ? 'text-amber-700 dark:text-amber-400'
                      : isSuspended
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-blue-700 dark:text-blue-400'
                  }`}
                >
                  {isPending
                    ? t('بانتظار التفعيل', 'En attente d’activation', 'Pending approval')
                    : isSuspended
                    ? t('موقوف', 'Suspendu', 'Suspended')
                    : t('تحديث مؤقت', 'Maintenance', 'Maintenance')}
                </dd>
              </div>
            </dl>
          )}

          {isPending && profile && (
            <form onSubmit={handleSavePendingName} className="mt-4 flex items-end gap-2">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t(
                    'تعديل الاسم الظاهر في الطلب',
                    'Modifier le nom affiché',
                    'Update display name'
                  )}
                </label>
                <input
                  type="text"
                  minLength={2}
                  maxLength={60}
                  value={pendingName || profile.username}
                  onChange={(e) => setPendingName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                disabled={isBusy}
                className="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {nameSaved
                  ? t('تم الحفظ', 'Enregistré', 'Saved')
                  : t('حفظ', 'Enregistrer', 'Save')}
              </button>
            </form>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRefreshStatus}
              disabled={isBusy}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0b63ce] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#094fa6] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isBusy ? 'animate-spin' : ''}`} />
              {t('تحديث الحالة', 'Actualiser le statut', 'Refresh status')}
            </button>

            <button
              type="button"
              onClick={onLogout}
              disabled={isBusy}
              className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              {t('خروج', 'Déconnexion', 'Sign out')}
            </button>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="code-ltr font-semibold text-slate-700 dark:text-slate-300">
              {appTagline}
            </span>
            <a
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="code-ltr inline-flex items-center gap-1 font-medium text-[#0b63ce] hover:underline dark:text-blue-400"
            >
              <Globe className="h-3.5 w-3.5" />
              {websiteLabel}
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Clean Technician-Facing Entry Screen
  return (
    <div className="grid min-h-[100dvh] bg-[#f4f6f9] dark:bg-[#0b111a] lg:grid-cols-12">
      {/* Entry Column */}
      <div className="flex flex-col justify-between px-4 py-5 pb-safe sm:px-10 sm:py-8 lg:col-span-6 lg:px-14 lg:py-10">
        {/* Minimal top bar */}
        <header className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandLogo />
            <div className="min-w-0 leading-tight">
              <div className="truncate whitespace-nowrap text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {appName}
              </div>
              <div className="code-ltr truncate text-[11px] font-semibold text-[#0b63ce] dark:text-blue-400">
                {appTagline}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher compact />
            <PWAInstallButton compact />
          </div>
        </header>

        {/* Centered Sign-In Block */}
        <div className="mx-auto my-auto w-full max-w-md py-6 sm:py-10">
          {/* Mobile-only compact visual hero */}
          <div className="relative mb-5 h-32 overflow-hidden rounded-2xl bg-slate-900 shadow-sm lg:hidden">
            <SafeImage
              src={heroImage}
              alt={t('نظام تكييف سبليت إنفرتر', 'Climatiseur split inverter', 'Inverter split AC unit')}
              className="h-full w-full object-cover opacity-80"
              fallbackTitle={t('مرجع أعطال التكييف', 'Diagnostic climatisation', 'AC diagnostics')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 text-white">
              <div className="min-w-0">
                <div className="code-ltr text-[11px] font-semibold text-blue-300">
                  {appTagline}
                </div>
                <div className="truncate text-sm font-bold">
                  {t(
                    'المرجع الميداني لفنيي التكييف',
                    'Guide terrain AC & Inverter',
                    'Field guide for AC technicians'
                  )}
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                {t('دون إنترنت', 'Hors ligne', 'Offline')}
              </span>
            </div>
          </div>

          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            {t(
              'مرجع فنيي التكييف لتشخيص الأعطال',
              'Référence de diagnostic pour techniciens AC',
              'Diagnostic reference for AC technicians'
            )}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t(
              'سجّل دخولك للوصول إلى دليل أكواد الأعطال، مخطط الفحص التفاعلي، وأدوات القياس الميدانية.',
              'Connectez-vous pour accéder au guide des codes erreur, au schéma interactif et aux outils de mesure terrain.',
              'Sign in to access the error codes guide, interactive diagram, and field measurement tools.'
            )}
          </p>

          {settings.announcement && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
              <strong className="font-semibold">{t('تنويه: ', 'Note : ', 'Note: ')}</strong>
              {settings.announcement}
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f1724] sm:mt-7 sm:p-6">
            {typeof navigator !== 'undefined' &&
              /FBAN|FBAV|Instagram|WhatsApp|Telegram|Line|Snapchat|MicroMessenger|wv\)/i.test(
                navigator.userAgent || ''
              ) && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <strong className="font-bold">
                    {t('تنبيه لمستخدمي الهاتف: ', 'Conseil mobile : ', 'Mobile tip: ')}
                  </strong>
                  {t(
                    'أنت تفتح التطبيق داخل متصفح داخلي (مثل واتساب أو فيسبوك). لتجنب الصفحة البيضاء عند الدخول بحساب Google، اضغط على القائمة (⋮) ثم اختر «فتح في المتصفح Chrome / Safari».',
                    'Vous utilisez un navigateur intégré (WhatsApp/Facebook…). Pour éviter une page blanche lors de la connexion Google, appuyez sur le menu (⋮) puis « Ouvrir dans Chrome / Safari ».',
                    'You are using an in-app browser (WhatsApp/Facebook…). To avoid a blank screen during Google sign-in, tap the menu (⋮) and choose “Open in Chrome / Safari”.'
                  )}
                </div>
              )}

            {displayedError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                {displayedError}
              </div>
            )}

            {/* Primary Google Sign-In */}
            <button
              type="button"
              onClick={onLoginGoogle}
              disabled={isBusy}
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <GoogleMark />
              {isBusy
                ? t('جاري تسجيل الدخول...', 'Connexion en cours...', 'Signing in...')
                : t('المتابعة بحساب Google', 'Continuer avec Google', 'Continue with Google')}
            </button>

            <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
              {t(
                'العضويات الجديدة تُفعَّل بعد مراجعة الطلب.',
                'Les nouveaux comptes sont activés après vérification.',
                'New accounts are activated after administrator review.'
              )}
            </p>

            {/* Secondary collapsible Email/Password option */}
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setShowEmailForm((prev) => !prev);
                  setLocalError(null);
                  onClearError();
                }}
                className="flex min-h-9 w-full items-center justify-between text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" />
                  {t(
                    'الدخول أو التسجيل بالبريد الإلكتروني',
                    'Se connecter ou s’inscrire par e-mail',
                    'Sign in or register with email'
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    showEmailForm ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showEmailForm && (
                <div className="mt-4">
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        setEmailTab('login');
                        setLocalError(null);
                        onClearError();
                      }}
                      className={`h-8 whitespace-nowrap rounded-md text-xs font-semibold transition-colors ${
                        emailTab === 'login'
                          ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {t('تسجيل الدخول', 'Connexion', 'Sign in')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailTab('register');
                        setLocalError(null);
                        onClearError();
                      }}
                      className={`h-8 whitespace-nowrap rounded-md text-xs font-semibold transition-colors ${
                        emailTab === 'register'
                          ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {t('حساب جديد', 'Nouveau compte', 'New account')}
                    </button>
                  </div>

                  {emailTab === 'register' && !settings.allowRegistration ? (
                    <p className="py-5 text-center text-xs text-slate-600 dark:text-slate-400">
                      {t(
                        'التسجيل الجديد مغلق مؤقتاً في الوقت الحالي.',
                        'Les nouvelles inscriptions sont temporairement fermées.',
                        'New registrations are temporarily closed.'
                      )}
                    </p>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                      {emailTab === 'register' && (
                        <div>
                          <label
                            htmlFor="auth-username"
                            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {t('الاسم الكامل', 'Nom complet', 'Full name')}
                          </label>
                          <input
                            id="auth-username"
                            type="text"
                            required
                            maxLength={60}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder={t(
                              'مثال: أحمد محمد',
                              'Ex. Karim Benali',
                              'e.g. Karim Benali'
                            )}
                            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                          />
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="auth-email"
                          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {t('البريد الإلكتروني', 'Adresse e-mail', 'Email address')}
                        </label>
                        <input
                          id="auth-email"
                          type="email"
                          required
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900 ${
                            isAr ? 'text-right' : 'text-left'
                          }`}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="auth-password"
                          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {t('كلمة المرور', 'Mot de passe', 'Password')}
                        </label>
                        <input
                          id="auth-password"
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t(
                            '6 أحرف على الأقل',
                            '6 caractères minimum',
                            'At least 6 characters'
                          )}
                          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                        />
                      </div>

                      {emailTab === 'register' && (
                        <div>
                          <label
                            htmlFor="auth-password-confirm"
                            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {t(
                              'تأكيد كلمة المرور',
                              'Confirmer le mot de passe',
                              'Confirm password'
                            )}
                          </label>
                          <input
                            id="auth-password-confirm"
                            type="password"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder={t(
                              'أعد كتابة كلمة المرور',
                              'Répétez le mot de passe',
                              'Repeat your password'
                            )}
                            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                          />
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isBusy}
                        className="flex h-10 w-full items-center justify-center rounded-lg bg-[#0b63ce] text-sm font-semibold text-white transition-colors hover:bg-[#094fa6] disabled:opacity-60"
                      >
                        {isBusy
                          ? t('جاري المعالجة...', 'Traitement...', 'Processing...')
                          : emailTab === 'login'
                          ? t('دخول', 'Se connecter', 'Sign in')
                          : t('إرسال طلب التسجيل', 'Envoyer la demande', 'Submit request')}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
          {!isInstalled && (
            <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <a
                href={DEFAULT_ANDROID_APK_URL}
                rel="noopener noreferrer"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 text-xs font-bold text-emerald-800 transition-colors hover:border-emerald-300 hover:bg-emerald-100/70 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  {t(
                    'تحميل تطبيق أندرويد (APK)',
                    'Télécharger l’application Android (APK)',
                    'Download Android App (APK)'
                  )}
                </span>
              </a>
            </div>
          )}
        </div>

        {/* Quiet footer */}
        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="code-ltr font-semibold text-slate-700 dark:text-slate-200">
              {appTagline}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('يعمل على الهاتف والحاسوب', 'Mobile & ordinateur', 'Mobile & desktop')}</span>
          </div>
          <a
            href={websiteHref}
            target="_blank"
            rel="noopener noreferrer"
            className="code-ltr inline-flex items-center gap-1.5 font-semibold text-[#0b63ce] transition-colors hover:text-[#094fa6] hover:underline dark:text-blue-400 dark:hover:text-blue-300"
          >
            <Globe className="h-3.5 w-3.5" />
            {websiteLabel}
          </a>
        </footer>
      </div>

      {/* Product Visual Column */}
      <div className="relative hidden overflow-hidden bg-slate-900 lg:col-span-6 lg:block">
        <SafeImage
          src={heroImage}
          alt={t('نظام تكييف سبليت إنفرتر', 'Climatiseur split inverter', 'Inverter split AC unit')}
          className="h-full w-full object-cover opacity-85"
          fallbackTitle={t('مرجع أعطال التكييف', 'Diagnostic climatisation', 'AC diagnostics')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <h2 className="text-balance text-2xl font-bold leading-snug">
            {t(
              'كل ما تحتاجه في موقع الصيانة داخل تطبيق واحد',
              'Tout ce qu’il faut sur le chantier, dans une seule application',
              'Everything you need on-site in one clean app'
            )}
          </h2>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-300">
            {t(
              'وصول سريع لمعاني أكواد الأعطال مع خطوات الفحص المرقمة، وجداول مقاومة الحساسات NTC وضغوط الفريون بـ bar، وسجل موثّق لأعمال الصيانة.',
              'Accès rapide aux codes erreur avec check-list de contrôle, tables NTC et pressions P-T en bar, plus un journal d’interventions.',
              'Fast lookup for error codes with numbered checklists, NTC resistance tables, refrigerant P-T charts in bar, and service logs.'
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/15 pt-4 text-xs text-slate-200 tabular-nums">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{t('12 ماركة عالمية', '12 marques majeures', '12 major brands')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('مخطط أعطال تفاعلي', 'Schéma interactif', 'Interactive diagram')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('يعمل دون إنترنت', 'Mode hors ligne', 'Offline ready')}</span>
            </div>
            <a
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="code-ltr inline-flex items-center gap-1.5 font-semibold text-white hover:underline"
            >
              <Globe className="h-3.5 w-3.5" />
              {websiteLabel}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
