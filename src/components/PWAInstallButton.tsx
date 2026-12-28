import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../contexts/LanguageContext';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const { isFr } = useLanguage();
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
        aria-label={isFr ? 'Installer l’application' : 'تثبيت التطبيق على الهاتف'}
        title={isFr ? 'Installer l’application' : 'تثبيت التطبيق على الهاتف'}
      >
        {isInstallable ? (
          <Download className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
        ) : (
          <Smartphone className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
        )}
        <span className={compact ? 'hidden sm:inline' : ''}>
          {isFr ? 'Installer' : 'تثبيت التطبيق'}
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
                {isFr
                  ? isIOS
                    ? 'Installer sur iPhone / iPad'
                    : 'Installer sur Android'
                  : isIOS
                  ? 'تثبيت التطبيق على iPhone / iPad'
                  : 'تثبيت التطبيق على أندرويد'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label={isFr ? 'Fermer' : 'إغلاق'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol
                className={`mt-3 list-decimal space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 ${
                  isFr ? 'pl-5' : 'pr-5'
                }`}
              >
                {isFr ? (
                  <>
                    <li>Appuyez sur le bouton <strong>Partager</strong> en bas de Safari.</li>
                    <li>Sélectionnez <strong>Sur l’écran d’accueil</strong>.</li>
                    <li>Appuyez sur <strong>Ajouter</strong> pour créer l’icône de l’application.</li>
                  </>
                ) : (
                  <>
                    <li>اضغط على زر <strong>المشاركة (Share)</strong> أسفل متصفح Safari.</li>
                    <li>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
                    <li>اضغط <strong>إضافة</strong> وسيظهر التطبيق كأيقونة مستقلة.</li>
                  </>
                )}
              </ol>
            ) : (
              <ol
                className={`mt-3 list-decimal space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 ${
                  isFr ? 'pl-5' : 'pr-5'
                }`}
              >
                {isFr ? (
                  <>
                    <li>Ouvrez le menu Chrome via les trois points <strong>(⋮)</strong> en haut.</li>
                    <li>Sélectionnez <strong>« Installer l’application »</strong> ou <strong>« Ajouter à l’écran d’accueil »</strong>.</li>
                    <li>Confirmez <strong>Installer</strong> pour l’utiliser plein écran et hors ligne.</li>
                  </>
                ) : (
                  <>
                    <li>افتح القائمة في متصفح Chrome عبر النقاط الثلاث <strong>(⋮)</strong> بالأعلى.</li>
                    <li>اختر <strong>«تثبيت التطبيق»</strong> أو <strong>«الإضافة إلى الشاشة الرئيسية»</strong>.</li>
                    <li>اضغط <strong>تثبيت</strong> ليعمل التطبيق بملء الشاشة ويدعم العمل دون إنترنت.</li>
                  </>
                )}
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 h-10 w-full rounded-lg bg-[#0b63ce] text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              {isFr ? 'Compris' : 'فهمت'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
