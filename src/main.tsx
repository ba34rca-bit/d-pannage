import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { LanguageProvider } from './contexts/LanguageContext.tsx';
import './index.css';

// Recover automatically once if a stale cached chunk fails to load on mobile after an update
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'tashkhees:preload-reload';
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

// Clear the one-time reload marker once the page loads successfully
try {
  sessionStorage.removeItem('tashkhees:preload-reload');
} catch {
  // Ignore storage restrictions in private mode
}

// Register service worker only in production so dev previews never serve stale assets
if (import.meta.env.PROD) {
  try {
    registerSW({
      immediate: true,
      onRegisterError(err) {
        console.warn('Service worker registration skipped:', err);
      },
    });
  } catch (err) {
    console.warn('Service worker unavailable:', err);
  }
} else if ('serviceWorker' in navigator) {
  // Proactively clean up any previously installed dev service worker causing stale caches on phones
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const reg of registrations) {
        void reg.unregister();
      }
    })
    .catch(() => {
      // Ignore
    });
}

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </LanguageProvider>
);
