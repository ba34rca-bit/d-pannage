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
  lang: 'fr',
  isAr: false,
  isFr: true,
  isEn: false,
  dir: 'ltr',
  setLang: () => {},
  toggleLang: () => {},
  t: (_ar, fr) => fr,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorage<AppLanguage>('tashkhees:lang:v2', 'fr');
  const safeLang: AppLanguage = lang === 'ar' ? 'ar' : lang === 'en' ? 'en' : 'fr';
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
    setLang(safeLang === 'fr' ? 'ar' : safeLang === 'ar' ? 'en' : 'fr');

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
