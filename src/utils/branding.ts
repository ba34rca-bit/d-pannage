import type { PublicSettings } from '../types';
import type { AppLanguage } from '../contexts/LanguageContext';

export const DEFAULT_APP_TAGLINE = 'ProAirSolutions';
export const DEFAULT_WEBSITE_HOST = 'www.frigoriste34.net';
export const DEFAULT_ANDROID_APK_URL =
  'https://github.com/ba34rca-bit/d-pannage/releases/download/v1.0/AC.CODES.ERREURS.apk';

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

export function normalizeSeriesKey(seriesName: string): string {
  return seriesName.trim().toLowerCase().slice(0, 60);
}

/** Accent- and case-insensitive key for duplicate detection and safe series matching. */
export function foldSeriesKey(seriesName: string): string {
  return seriesName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Unify legacy/renamed series aliases for built-in brands so duplicate series cards cannot appear.
 * For Géant, always maps 'Géant Artico'/'Geant Artico'/'artico' -> 'Artico'
 * and 'Géant Frostine'/'Geant Frostine'/'frostine' -> 'Frostine'.
 */
export function normalizeBuiltInSeries(brandId: string, seriesName: string): string {
  const clean = seriesName.trim();
  if (!clean) return '';
  if (brandId === 'geant') {
    const folded = foldSeriesKey(clean);
    if (folded === 'artico' || folded === 'geant artico' || folded === 'geant-artico') {
      return 'Artico';
    }
    if (folded === 'frostine' || folded === 'geant frostine' || folded === 'geant-frostine') {
      return 'Frostine';
    }
    if (folded === 'era plus' || folded === 'geant era plus' || folded === 'geant-era-plus') {
      return 'ERA PLUS';
    }
  }
  return clean;
}

export function sanitizeSeriesLogos(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (Object.keys(out).length >= 30) break;
    const normKey = normalizeSeriesKey(key);
    if (!normKey || typeof value !== 'string') continue;
    const trimmed = value.trim().slice(0, 1000);
    if (trimmed && isSafeMediaUrl(trimmed)) {
      out[normKey] = trimmed;
    }
  }
  return out;
}

export function getSafeBrandLogoUrl(brand: { logoUrl?: string } | undefined | null): string | null {
  const url = brand?.logoUrl?.trim();
  return isSafeMediaUrl(url) ? url! : null;
}

export function getSafeSeriesLogoUrl(
  brand: { seriesLogos?: Record<string, string> } | undefined | null,
  seriesName: string | undefined | null
): string | null {
  if (!brand?.seriesLogos || !seriesName) return null;
  const key = normalizeSeriesKey(seriesName);
  const direct = brand.seriesLogos[key] ?? brand.seriesLogos[seriesName.trim()];
  return isSafeMediaUrl(direct) ? direct.trim() : null;
}

export function sanitizeModelList(raw: unknown, maxItems = 40): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (out.length >= maxItems) break;
    if (typeof item !== 'string') continue;
    const clean = item.trim().slice(0, 80);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

export function sanitizeSeriesModels(raw: unknown): Record<string, string[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (Object.keys(out).length >= 30) break;
    const normKey = normalizeSeriesKey(key);
    if (!normKey) continue;
    const list = sanitizeModelList(value, 40);
    if (list.length > 0) {
      out[normKey] = list;
    }
  }
  return out;
}

export function getSeriesModels(
  brand: { seriesModels?: Record<string, string[]> } | undefined | null,
  seriesName: string | undefined | null
): string[] {
  if (!brand?.seriesModels || !seriesName) return [];
  const key = normalizeSeriesKey(seriesName);
  return sanitizeModelList(brand.seriesModels[key] ?? brand.seriesModels[seriesName.trim()] ?? []);
}

export function cToF(tempC: number): number {
  return tempC * 1.8 + 32;
}

export function formatTemp(tempC: number, unit: 'C' | 'F', decimals = 0): string {
  if (unit === 'F') return `${cToF(tempC).toFixed(decimals)} °F`;
  return `${tempC.toFixed(decimals)} °C`;
}
