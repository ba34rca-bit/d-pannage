import { useState } from 'react';
import {
  ChevronDown,
  Clock,
  Globe,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import type { PublicSettings, UserProfile } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';
import { LanguageSwitcher } from './LanguageSwitcher';

const CUTAWAY_IMAGE = '/src/assets/images/ac_system_cutaway_1798479192846.jpg';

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
  const { isFr } = useLanguage();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setLocalError(
        isFr
          ? 'Veuillez saisir votre adresse e-mail et votre mot de passe.'
          : 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
      );
      return;
    }

    if (emailTab === 'register') {
      const cleanName = username.trim();
      if (cleanName.length < 2) {
        setLocalError(
          isFr
            ? 'Veuillez saisir un nom complet (au moins 2 caractères).'
            : 'يرجى إدخال اسم المستخدم (حرفين على الأقل).'
        );
        return;
      }
      if (password.length < 6) {
        setLocalError(
          isFr
            ? 'Le mot de passe doit contenir au moins 6 caractères.'
            : 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setLocalError(
          isFr ? 'Les mots de passe ne correspondent pas.' : 'كلمتا المرور غير متطابقتين.'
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
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0b63ce] text-sm font-bold text-white">
                {isFr ? 'T' : 'ت'}
              </span>
              <div className="leading-tight">
                <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isFr ? 'Tashkhees' : 'تشخيص'}
                </div>
                <div className="code-ltr text-[11px] font-semibold text-[#0b63ce] dark:text-blue-400">
                  ProAirSolutions
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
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
              ? isFr
                ? 'Votre demande est en cours de validation'
                : 'طلب عضويتك قيد المراجعة'
              : isSuspended
              ? isFr
                ? 'Ce compte est temporairement suspendu'
                : 'هذا الحساب موقوف مؤقتاً'
              : isFr
              ? 'Plateforme en cours de mise à jour'
              : 'المنصة قيد التحديث حالياً'}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isPending
              ? isFr
                ? 'Votre inscription a bien été enregistrée. L’accès au guide des pannes et aux outils sera ouvert dès validation de votre compte.'
                : 'تم استلام طلب تسجيلك بنجاح. سيُفتح لك الدخول إلى دليل الأعطال والأدوات فور اعتماد حسابك.'
              : isSuspended
              ? isFr
                ? 'L’accès à ce compte a été désactivé. Contactez votre responsable d’équipe pour obtenir de l’aide.'
                : 'تم إيقاف صلاحية الدخول لهذا الحساب. يرجى التواصل مع مشرف الفريق للمساعدة.'
              : isFr
              ? 'Nous mettons à jour les données de la plateforme. Merci de réessayer dans un instant.'
              : 'نعمل حالياً على تحديث بيانات المنصة. يرجى المحاولة مرة أخرى بعد قليل.'}
          </p>

          {profile && (
            <dl className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70 text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">{isFr ? 'Nom' : 'الاسم'}</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">
                  {profile.username}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">
                  {isFr ? 'E-mail' : 'البريد الإلكتروني'}
                </dt>
                <dd className="code-ltr font-medium text-slate-800 dark:text-slate-200">
                  {profile.email}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">{isFr ? 'Statut' : 'الحالة'}</dt>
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
                    ? isFr
                      ? 'En attente d’activation'
                      : 'بانتظار التفعيل'
                    : isSuspended
                    ? isFr
                      ? 'Suspendu'
                      : 'موقوف'
                    : isFr
                    ? 'Maintenance'
                    : 'تحديث مؤقت'}
                </dd>
              </div>
            </dl>
          )}

          {isPending && profile && (
            <form onSubmit={handleSavePendingName} className="mt-4 flex items-end gap-2">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isFr ? 'Modifier le nom affiché' : 'تعديل الاسم الظاهر في الطلب'}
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
                {nameSaved ? (isFr ? 'Enregistré' : 'تم الحفظ') : isFr ? 'Enregistrer' : 'حفظ'}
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
              {isFr ? 'Actualiser le statut' : 'تحديث الحالة'}
            </button>

            <button
              type="button"
              onClick={onLogout}
              disabled={isBusy}
              className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              {isFr ? 'Déconnexion' : 'خروج'}
            </button>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="code-ltr font-semibold text-slate-700 dark:text-slate-300">
              ProAirSolutions
            </span>
            <a
              href="https://www.frigoriste34.net"
              target="_blank"
              rel="noopener noreferrer"
              className="code-ltr inline-flex items-center gap-1 font-medium text-[#0b63ce] hover:underline dark:text-blue-400"
            >
              <Globe className="h-3.5 w-3.5" />
              www.frigoriste34.net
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
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0b63ce] text-sm font-bold text-white shadow-sm">
              {isFr ? 'T' : 'ت'}
            </span>
            <div className="min-w-0 leading-tight">
              <div className="truncate whitespace-nowrap text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {isFr ? 'Tashkhees' : 'تشخيص'}
              </div>
              <div className="code-ltr truncate text-[11px] font-semibold text-[#0b63ce] dark:text-blue-400">
                ProAirSolutions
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
              src={CUTAWAY_IMAGE}
              alt={isFr ? 'Climatiseur split inverter' : 'نظام تكييف سبليت إنفرتر'}
              className="h-full w-full object-cover opacity-80"
              fallbackTitle={isFr ? 'Diagnostic climatisation' : 'مرجع أعطال التكييف'}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 text-white">
              <div className="min-w-0">
                <div className="code-ltr text-[11px] font-semibold text-blue-300">
                  ProAirSolutions
                </div>
                <div className="truncate text-sm font-bold">
                  {isFr ? 'Guide terrain CVC & Inverter' : 'المرجع الميداني لفنيي التكييف'}
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                {isFr ? 'Hors ligne' : 'دون إنترنت'}
              </span>
            </div>
          </div>

          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            {isFr
              ? 'Référence de diagnostic pour techniciens CVC'
              : 'مرجع فنيي التكييف لتشخيص الأعطال'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {isFr
              ? 'Connectez-vous pour accéder au guide des codes erreur, au schéma interactif et aux outils de mesure terrain.'
              : 'سجّل دخولك للوصول إلى دليل أكواد الأعطال، مخطط الفحص التفاعلي، وأدوات القياس الميدانية.'}
          </p>

          {settings.announcement && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
              <strong className="font-semibold">{isFr ? 'Note : ' : 'تنويه: '}</strong>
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
                    {isFr ? 'Conseil mobile : ' : 'تنبيه لمستخدمي الهاتف: '}
                  </strong>
                  {isFr
                    ? 'Vous utilisez un navigateur intégré (WhatsApp/Facebook…). Pour éviter une page blanche lors de la connexion Google, appuyez sur le menu (⋮) puis « Ouvrir dans Chrome / Safari ».'
                    : 'أنت تفتح التطبيق داخل متصفح داخلي (مثل واتساب أو فيسبوك). لتجنب الصفحة البيضاء عند الدخول بحساب Google، اضغط على القائمة (⋮) ثم اختر «فتح في المتصفح Chrome / Safari».'}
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
                ? isFr
                  ? 'Connexion en cours...'
                  : 'جاري تسجيل الدخول...'
                : isFr
                ? 'Continuer avec Google'
                : 'المتابعة بحساب Google'}
            </button>

            <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
              {isFr
                ? 'Les nouveaux comptes sont activés après vérification.'
                : 'العضويات الجديدة تُفعَّل بعد مراجعة الطلب.'}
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
                  {isFr
                    ? 'Se connecter ou s’inscrire par e-mail'
                    : 'الدخول أو التسجيل بالبريد الإلكتروني'}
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
                      {isFr ? 'Connexion' : 'تسجيل الدخول'}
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
                      {isFr ? 'Nouveau compte' : 'حساب جديد'}
                    </button>
                  </div>

                  {emailTab === 'register' && !settings.allowRegistration ? (
                    <p className="py-5 text-center text-xs text-slate-600 dark:text-slate-400">
                      {isFr
                        ? 'Les nouvelles inscriptions sont temporairement fermées.'
                        : 'التسجيل الجديد مغلق مؤقتاً في الوقت الحالي.'}
                    </p>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                      {emailTab === 'register' && (
                        <div>
                          <label
                            htmlFor="auth-username"
                            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {isFr ? 'Nom complet' : 'الاسم الكامل'}
                          </label>
                          <input
                            id="auth-username"
                            type="text"
                            required
                            maxLength={60}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder={isFr ? 'Ex. Karim Benali' : 'مثال: أحمد محمد'}
                            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="auth-email"
                          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {isFr ? 'Adresse e-mail' : 'البريد الإلكتروني'}
                        </label>
                        <input
                          id="auth-email"
                          type="email"
                          required
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className={`code-ltr h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
                            isFr ? 'text-left' : 'text-right'
                          }`}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="auth-password"
                          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {isFr ? 'Mot de passe' : 'كلمة المرور'}
                        </label>
                        <input
                          id="auth-password"
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={isFr ? '6 caractères minimum' : '6 أحرف على الأقل'}
                          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>

                      {emailTab === 'register' && (
                        <div>
                          <label
                            htmlFor="auth-password-confirm"
                            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {isFr ? 'Confirmer le mot de passe' : 'تأكيد كلمة المرور'}
                          </label>
                          <input
                            id="auth-password-confirm"
                            type="password"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder={isFr ? 'Répétez le mot de passe' : 'أعد كتابة كلمة المرور'}
                            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-[#0b63ce] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isBusy}
                        className="flex h-10 w-full items-center justify-center rounded-lg bg-[#0b63ce] text-sm font-semibold text-white transition-colors hover:bg-[#094fa6] disabled:opacity-60"
                      >
                        {isBusy
                          ? isFr
                            ? 'Traitement...'
                            : 'جاري المعالجة...'
                          : emailTab === 'login'
                          ? isFr
                            ? 'Se connecter'
                            : 'دخول'
                          : isFr
                          ? 'Envoyer la demande'
                          : 'إرسال طلب التسجيل'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quiet footer */}
        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="code-ltr font-semibold text-slate-700 dark:text-slate-200">
              ProAirSolutions
            </span>
            <span aria-hidden="true">·</span>
            <span>{isFr ? 'Mobile & ordinateur' : 'يعمل على الهاتف والحاسوب'}</span>
          </div>
          <a
            href="https://www.frigoriste34.net"
            target="_blank"
            rel="noopener noreferrer"
            className="code-ltr inline-flex items-center gap-1.5 font-semibold text-[#0b63ce] transition-colors hover:text-[#094fa6] hover:underline dark:text-blue-400 dark:hover:text-blue-300"
          >
            <Globe className="h-3.5 w-3.5" />
            www.frigoriste34.net
          </a>
        </footer>
      </div>

      {/* Product Visual Column */}
      <div className="relative hidden overflow-hidden bg-slate-900 lg:col-span-6 lg:block">
        <SafeImage
          src={CUTAWAY_IMAGE}
          alt={isFr ? 'Climatiseur split inverter' : 'نظام تكييف سبليت إنفرتر'}
          className="h-full w-full object-cover opacity-85"
          fallbackTitle={isFr ? 'Diagnostic climatisation' : 'مرجع أعطال التكييف'}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <h2 className="text-balance text-2xl font-bold leading-snug">
            {isFr
              ? 'Tout ce qu’il faut sur le chantier, dans une seule application'
              : 'كل ما تحتاجه في موقع الصيانة داخل تطبيق واحد'}
          </h2>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-300">
            {isFr
              ? 'Accès rapide aux codes erreur avec check-list de contrôle, tables NTC et pressions P-T des fluides, plus un journal personnel d’interventions.'
              : 'وصول سريع لمعاني أكواد الأعطال مع خطوات الفحص المرقمة، وجداول مقاومة الحساسات NTC وضغوط الفريون، وسجل شخصي لتوثيق أعمال الصيانة.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/15 pt-4 text-xs text-slate-200 tabular-nums">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{isFr ? '12 marques majeures' : '12 ماركة عالمية'}</span>
              <span aria-hidden="true">·</span>
              <span>{isFr ? 'Schéma interactif' : 'مخطط أعطال تفاعلي'}</span>
              <span aria-hidden="true">·</span>
              <span>{isFr ? 'Mode hors ligne' : 'يعمل دون إنترنت'}</span>
            </div>
            <a
              href="https://www.frigoriste34.net"
              target="_blank"
              rel="noopener noreferrer"
              className="code-ltr inline-flex items-center gap-1.5 font-semibold text-white hover:underline"
            >
              <Globe className="h-3.5 w-3.5" />
              www.frigoriste34.net
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
