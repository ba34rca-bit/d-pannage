import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || '',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const isFr = typeof document !== 'undefined' && document.documentElement.lang === 'fr';
      return (
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#f4f6f9] p-4 dark:bg-[#0b111a]">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-[#0f1724]">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
            <h1 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100">
              {isFr ? 'Une erreur inattendue est survenue' : 'حدث خطأ غير متوقع'}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Impossible de terminer l’opération. Veuillez recharger la page.'
                : 'تعذر إكمال العملية المطلوبة. يمكنك إعادة تحميل الصفحة والمحاولة مجدداً.'}
            </p>
            <button
              type="button"
              onClick={async () => {
                try {
                  if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map((r) => r.unregister()));
                  }
                  if ('caches' in window) {
                    const keys = await caches.keys();
                    await Promise.all(keys.map((k) => caches.delete(k)));
                  }
                } catch {
                  // Ignore cleanup failures
                }
                window.location.reload();
              }}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b63ce] px-5 text-xs font-semibold text-white hover:bg-[#094fa6]"
            >
              <RotateCcw className="h-4 w-4" />
              {isFr ? 'Recharger l’application' : 'إعادة تحميل التطبيق'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
