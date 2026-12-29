import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export type AppLanguage = 'ar' | 'fr' | 'en';

interface LanguageContextValue {
  lang: AppLanguage;
  isAr: boolean;
  isFr: boolean;
  isEn: boolean;
  dir: 'rtl' | 'ltr';
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (ar: string, fr: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ar',
  isAr: true,
  isFr: false,
  isEn: false,
  dir: 'rtl',
  setLang: () => {},
  toggleLang: () => {},
  t: (ar) => ar,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorage<AppLanguage>('tashkhees:lang', 'ar');
  const safeLang: AppLanguage = lang === 'fr' ? 'fr' : lang === 'en' ? 'en' : 'ar';
  const dir: 'rtl' | 'ltr' = safeLang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = safeLang;
    document.documentElement.dir = dir;
    document.title =
      safeLang === 'fr'
        ? 'Tashkhees — Diagnostic Climatisation'
        : safeLang === 'en'
        ? 'Tashkhees — AC Error Codes & Diagnostics'
        : 'تشخيص — مرجع أعطال التكييف';
  }, [safeLang, dir]);

  const toggleLang = () =>
    setLang(safeLang === 'ar' ? 'fr' : safeLang === 'fr' ? 'en' : 'ar');

  const t = (ar: string, fr: string, en: string) =>
    safeLang === 'fr' ? fr : safeLang === 'en' ? en : ar;

  return (
    <LanguageContext.Provider
      value={{
        lang: safeLang,
        isAr: safeLang === 'ar',
        isFr: safeLang === 'fr',
        isEn: safeLang === 'en',
        dir,
        setLang,
        toggleLang,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
