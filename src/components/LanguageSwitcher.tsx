import { useLanguage, type AppLanguage } from '../contexts/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

const LANGUAGES: Array<{ id: AppLanguage; label: string }> = [
  { id: 'ar', label: 'AR' },
  { id: 'fr', label: 'FR' },
  { id: 'en', label: 'EN' },
];

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t('تغيير اللغة', 'Changer la langue', 'Change language')}
      className={`inline-flex shrink-0 items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800 ${
        compact ? 'h-9' : 'h-10'
      }`}
    >
      {LANGUAGES.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => setLang(item.id)}
          aria-pressed={lang === item.id}
          className={`code-ltr h-full whitespace-nowrap rounded-md px-2 text-xs font-semibold transition-colors ${
            lang === item.id
              ? 'bg-white text-[#0b63ce] shadow-sm dark:bg-[#0f1724] dark:text-blue-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
