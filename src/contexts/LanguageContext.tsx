import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export type AppLanguage = 'ar' | 'fr';

interface LanguageContextValue {
  lang: AppLanguage;
  isFr: boolean;
  dir: 'rtl' | 'ltr';
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ar',
  isFr: false,
  dir: 'rtl',
  setLang: () => {},
  toggleLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorage<AppLanguage>('tashkhees:lang', 'ar');
  const safeLang: AppLanguage = lang === 'fr' ? 'fr' : 'ar';
  const dir: 'rtl' | 'ltr' = safeLang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = safeLang;
    document.documentElement.dir = dir;
    document.title =
      safeLang === 'fr'
        ? 'Tashkhees — Diagnostic Climatisation'
        : 'تشخيص — مرجع أعطال التكييف';
  }, [safeLang, dir]);

  const toggleLang = () => setLang(safeLang === 'ar' ? 'fr' : 'ar');

  return (
    <LanguageContext.Provider
      value={{
        lang: safeLang,
        isFr: safeLang === 'fr',
        dir,
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
