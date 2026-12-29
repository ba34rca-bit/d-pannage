import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../contexts/LanguageContext';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed bottom-20 left-4 right-4 z-40 mx-auto flex max-w-sm items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-lg dark:border-amber-800 dark:bg-amber-950/95 dark:text-amber-200 lg:bottom-4 lg:right-auto lg:left-4"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        {t(
          'وضع عدم الاتصال — الدليل والأدوات متاحة من الذاكرة',
          'Mode hors ligne — le guide et les outils restent disponibles',
          'Offline mode — guide and tools remain available'
        )}
      </span>
    </div>
  );
}
