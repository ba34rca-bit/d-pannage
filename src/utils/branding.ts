import type { PublicSettings } from '../types';
import type { AppLanguage } from '../contexts/LanguageContext';

export const DEFAULT_APP_TAGLINE = 'ProAirSolutions';
export const DEFAULT_WEBSITE_HOST = 'www.frigoriste34.net';

export const PRESET_BANNER_IMAGES: Array<{ id: string; url: string; labelAr: string; labelFr: string; labelEn: string }> = [
  {
    id: 'default-ac',
    url: '/src/assets/images/ac_system_cutaway_1798479192846.jpg',
    labelAr: 'مخطط مكيف سبليت',
    labelFr: 'Schéma climatiseur split',
    labelEn: 'Split AC cutaway',
  },
  {
    id: 'default-tools',
    url: '/src/assets/images/hvac_diagnostic_tools_1798479193258.jpg',
    labelAr: 'أدوات الفحص والقياس',
    labelFr: 'Outils de diagnostic',
    labelEn: 'Diagnostic tools',
  },
];

export function isSafeMediaUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeWebsiteHref(raw: string | undefined | null): string {
  const val = (raw ?? '').trim() || DEFAULT_WEBSITE_HOST;
  if (/^https?:\/\//i.test(val)) return val;
  return `https://${val}`;
}

export function formatWebsiteLabel(raw: string | undefined | null): string {
  const val = (raw ?? '').trim() || DEFAULT_WEBSITE_HOST;
  return val.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

export function getAppDisplayName(settings: PublicSettings | undefined, lang: AppLanguage): string {
  const custom = settings?.appName?.trim();
  if (custom) return custom;
  return lang === 'ar' ? 'تشخيص' : 'Tashkhees';
}

export function getAppTagline(settings: PublicSettings | undefined): string {
  return settings?.tagline?.trim() || DEFAULT_APP_TAGLINE;
}

export function getLogoInitial(settings: PublicSettings | undefined, lang: AppLanguage): string {
  const name = getAppDisplayName(settings, lang).trim();
  return name.slice(0, 1).toUpperCase() || (lang === 'ar' ? 'ت' : 'T');
}

export function getSafeLogoUrl(settings: PublicSettings | undefined): string | null {
  const url = settings?.logoUrl?.trim();
  return isSafeMediaUrl(url) ? url! : null;
}

export function getSafeHeroImageUrl(settings: PublicSettings | undefined, fallback: string): string {
  const url = settings?.heroImageUrl?.trim();
  return isSafeMediaUrl(url) ? url! : fallback;
}

export function cToF(tempC: number): number {
  return tempC * 1.8 + 32;
}

export function formatTemp(tempC: number, unit: 'C' | 'F', decimals = 0): string {
  if (unit === 'F') return `${cToF(tempC).toFixed(decimals)} °F`;
  return `${tempC.toFixed(decimals)} °C`;
}
