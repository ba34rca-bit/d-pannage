import {
  Search,
  Layers,
  Stethoscope,
  SlidersHorizontal,
  ClipboardList,
  MessageSquare,
  X,
  Bookmark,
  Shield,
  LogOut,
  Globe,
} from 'lucide-react';
import type { AppView, PublicSettings, UserProfile } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import {
  formatWebsiteLabel,
  getAppDisplayName,
  getAppTagline,
  getLogoInitial,
  getSafeLogoUrl,
  normalizeWebsiteHref,
} from '../utils/branding';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  totalCodes: number;
  totalBrands: number;
  bookmarkCount: number;
  logCount: number;
  chatCount?: number;
  pendingUsersCount: number;
  profile: UserProfile;
  settings?: PublicSettings;
  onOpenBookmarks: () => void;
  onLogout: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  isOpenMobile,
  onCloseMobile,
  totalCodes,
  totalBrands,
  bookmarkCount,
  logCount,
  chatCount = 0,
  pendingUsersCount,
  profile,
  settings,
  onOpenBookmarks,
  onLogout,
}: SidebarProps) {
  const { lang, dir, t } = useLanguage();
  const isAdmin = profile.role === 'admin';
  const appName = getAppDisplayName(settings, lang);
  const tagline = getAppTagline(settings);
  const logoUrl = getSafeLogoUrl(settings);
  const logoInitial = getLogoInitial(settings, lang);
  const websiteHref = normalizeWebsiteHref(settings?.websiteUrl);
  const websiteLabel = formatWebsiteLabel(settings?.websiteUrl);

  const navItems: Array<{
    id: AppView;
    label: string;
    desc: string;
    icon: typeof Search;
    adminOnly?: boolean;
  }> = [
    {
      id: 'codes',
      label: t('دليل الأكواد', 'Guide des codes', 'Error Codes'),
      desc: t('بحث شامل حسب الماركة', 'Recherche par marque', 'Browse by brand'),
      icon: Search,
    },
    {
      id: 'diagram',
      label: t('مخطط الأعطال', 'Schéma interactif', 'Fault Diagram'),
      desc: t('تصفية عبر مكونات الجهاز', 'Filtrer par composant', 'Filter by component'),
      icon: Layers,
    },
    {
      id: 'wizard',
      label: t('المُشخِّص التفاعلي', 'Diagnostic guidé', 'Symptom Guide'),
      desc: t('تشخيص حسب العَرَض', 'Arbre par symptôme', 'Troubleshoot by symptom'),
      icon: Stethoscope,
    },
    {
      id: 'chat',
      label: t('دردشة الفنيين', 'Discussion', 'Tech Chat'),
      desc: t('تبادل الأفكار والحلول', 'Idées et entraide', 'Share ideas & tips'),
      icon: MessageSquare,
    },
    {
      id: 'tools',
      label: t('أدوات الفني', 'Outils technicien', 'Tech Tools'),
      desc: t('حساسات · فريون · سعة', 'NTC · Gaz · BTU', 'NTC · Gas · BTU'),
      icon: SlidersHorizontal,
    },
    {
      id: 'log',
      label: t('سجل الصيانة', 'Journal', 'Service Log'),
      desc: t('أعمال وتقارير محفوظة', 'Interventions & export', 'Logs & export'),
      icon: ClipboardList,
    },
    {
      id: 'admin',
      label: t('لوحة الإدارة', 'Administration', 'Admin Panel'),
      desc: t('التحكم الكامل والإعدادات', 'Comptes & paramètres', 'Users & settings'),
      icon: Shield,
      adminOnly: true,
    },
  ];

  const handleSelect = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 z-50 flex w-64 flex-col bg-white transition-transform duration-200 ease-out dark:bg-[#0f1724] lg:static lg:z-auto lg:w-[252px] lg:shrink-0 lg:translate-x-0 ${
          dir === 'ltr'
            ? `left-0 border-r border-slate-200 dark:border-slate-800 ${
                isOpenMobile ? 'translate-x-0' : '-translate-x-full'
              }`
            : `right-0 border-l border-slate-200 dark:border-slate-800 ${
                isOpenMobile ? 'translate-x-0' : 'translate-x-full'
              }`
        }`}
        aria-label={t('القائمة الرئيسية', 'Menu principal', 'Main menu')}
      >
        {/* Brand header with customizable Logo Image */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={appName}
                className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-cover dark:border-slate-700"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0b63ce] text-sm font-bold text-white">
                {logoInitial}
              </span>
            )}
            <div className="min-w-0 leading-tight">
              <div className="truncate whitespace-nowrap text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {appName}
              </div>
              <div className="code-ltr truncate text-[11px] font-semibold text-[#0b63ce] dark:text-blue-400">
                {tagline}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
            aria-label={t('إغلاق القائمة', 'Fermer le menu', 'Close menu')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {navItems
              .filter((item) => !item.adminOnly || isAdmin)
              .map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#eff6ff] text-[#0b63ce] dark:bg-[#0b63ce]/15 dark:text-blue-400'
                        : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive
                          ? 'text-[#0b63ce] dark:text-blue-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                      strokeWidth={isActive ? 2.1 : 1.8}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate whitespace-nowrap text-sm font-semibold">
                          {item.label}
                        </span>
                        {item.id === 'chat' && chatCount > 0 && (
                          <span className="code-ltr text-xs text-slate-500 dark:text-slate-400">
                            {chatCount}
                          </span>
                        )}
                        {item.id === 'log' && logCount > 0 && (
                          <span className="code-ltr text-xs text-slate-500 dark:text-slate-400">
                            {logCount}
                          </span>
                        )}
                        {item.id === 'admin' && pendingUsersCount > 0 && (
                          <span className="code-ltr text-xs font-bold text-amber-700 dark:text-amber-400">
                            {pendingUsersCount}
                          </span>
                        )}
                      </div>
                      <p
                        className={`truncate text-xs ${
                          isActive
                            ? 'text-[#0b63ce]/80 dark:text-blue-300/75'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onOpenBookmarks();
                onCloseMobile();
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap font-medium">
                <Bookmark className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                {t('الأكواد المحفوظة', 'Codes favoris', 'Saved codes')}
              </span>
              <span className="code-ltr text-xs text-slate-500 dark:text-slate-400">
                {bookmarkCount}
              </span>
            </button>
          </div>
        </nav>

        {/* Active Account & Website */}
        <div className="border-t border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                {profile.username}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {profile.role === 'admin'
                  ? t('مدير النظام', 'Administrateur', 'Administrator')
                  : t('فني معتمد', 'Technicien agréé', 'Technician')}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title={t('تسجيل الخروج', 'Déconnexion', 'Sign out')}
              aria-label={t('تسجيل الخروج', 'Déconnexion', 'Sign out')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-400 tabular-nums dark:border-slate-800/70 dark:text-slate-500">
            <span>{t(`${totalBrands} ماركة`, `${totalBrands} marques`, `${totalBrands} brands`)}</span>
            <span aria-hidden="true">·</span>
            <span>{t(`${totalCodes} كود`, `${totalCodes} codes`, `${totalCodes} codes`)}</span>
          </div>
          <a
            href={websiteHref}
            target="_blank"
            rel="noopener noreferrer"
            className="code-ltr mt-2 flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#0b63ce] transition-colors hover:border-[#0b63ce]/40 hover:bg-[#eff6ff] dark:border-slate-800 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-blue-950/40"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{websiteLabel}</span>
          </a>
        </div>
      </aside>
    </>
  );
}
