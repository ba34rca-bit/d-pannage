import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../contexts/LanguageContext';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const { dir, t } = useLanguage();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (!isInstallable && !isIOS && !isAndroid) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors ${
          compact
            ? 'h-9 w-9 border border-[#0b63ce]/30 bg-[#eff6ff] text-xs text-[#0b63ce] hover:bg-[#dbeafe] dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300 sm:w-auto sm:px-2.5'
            : 'h-10 w-full bg-[#0b63ce] px-3.5 text-xs text-white hover:bg-[#094fa6]'
        }`}
        aria-label={t('تثبيت التطبيق على الهاتف', 'Installer l’application', 'Install app')}
        title={t('تثبيت التطبيق على الهاتف', 'Installer l’application', 'Install app')}
      >
        {isInstallable ? (
          <Download className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
        ) : (
          <Smartphone className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
        )}
        <span className={compact ? 'hidden sm:inline' : ''}>
          {t('تثبيت التطبيق', 'Installer', 'Install')}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#0f1724]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {isIOS
                  ? t('تثبيت على iPhone / iPad', 'Installer sur iPhone / iPad', 'Install on iPhone / iPad')
                  : t('تثبيت على أندرويد', 'Installer sur Android', 'Install on Android')}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label={t('إغلاق', 'Fermer', 'Close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol
              className={`mt-3 list-decimal space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 ${
                dir === 'ltr' ? 'pl-5' : 'pr-5'
              }`}
            >
              {isIOS ? (
                <>
                  <li>{t('اضغط على زر المشاركة (Share) أسفل Safari.', 'Appuyez sur le bouton Partager en bas de Safari.', 'Tap the Share button in Safari.')}</li>
                  <li>{t('اختر «إضافة إلى الشاشة الرئيسية».', 'Sélectionnez « Sur l’écran d’accueil ».', 'Select "Add to Home Screen".')}</li>
                  <li>{t('اضغط إضافة.', 'Appuyez sur Ajouter.', 'Tap Add.')}</li>
                </>
              ) : (
                <>
                  <li>{t('افتح قائمة Chrome عبر النقاط الثلاث (⋮).', 'Ouvrez le menu Chrome (⋮).', 'Open the Chrome menu (⋮).')}</li>
                  <li>{t('اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».', 'Sélectionnez « Installer l’application ».', 'Select "Install app" or "Add to Home Screen".')}</li>
                  <li>{t('أكد التثبيت ليعمل بملء الشاشة ودون إنترنت.', 'Confirmez pour utiliser hors ligne.', 'Confirm to use full-screen and offline.')}</li>
                </>
              )}
            </ol>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 h-10 w-full rounded-lg bg-[#0b63ce] text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              {t('فهمت', 'Compris', 'Got it')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
