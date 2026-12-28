import type { AppLanguage } from '../contexts/LanguageContext';
import type { AcComponentId, Brand, CategoryMeta, ComponentMeta, FaultCategory, SeverityLevel } from '../types';

export const BRAND_NAMES_FR: Record<string, { name: string; origin: string }> = {
  lg: { name: 'LG', origin: 'Corée du Sud' },
  samsung: { name: 'Samsung', origin: 'Corée du Sud' },
  daikin: { name: 'Daikin', origin: 'Japon' },
  carrier: { name: 'Carrier', origin: 'États-Unis' },
  midea: { name: 'Midea', origin: 'Chine' },
  gree: { name: 'Gree', origin: 'Chine' },
  mitsubishi: { name: 'Mitsubishi Electric', origin: 'Japon' },
  toshiba: { name: 'Toshiba', origin: 'Japon' },
  panasonic: { name: 'Panasonic', origin: 'Japon' },
  sharp: { name: 'Sharp / Tornado', origin: 'Japon / Égypte' },
  fresh: { name: 'Fresh', origin: 'Égypte' },
  unionaire: { name: 'Unionaire', origin: 'Égypte' },
};

export const CATEGORY_FR: Record<FaultCategory, { label: string; shortDesc: string }> = {
  sensors: { label: 'Sondes & capteurs', shortDesc: 'Ambiance, évaporateur, condenseur, refoulement' },
  communication: { label: 'Communication', shortDesc: 'Liaison signal entre unités intérieure et extérieure' },
  refrigerant: { label: 'Réfrigérant & froid', shortDesc: 'Manque de gaz, fuite, vanne 4 voies' },
  compressor: { label: 'Compresseur & protection', shortDesc: 'Surintensité, surchauffe, module IPM' },
  fan: { label: 'Ventilateurs & moteurs', shortDesc: 'Moteur soufflant intérieur et ventilateur extérieur' },
  electrical: { label: 'Électricité & tension', shortDesc: 'Surtension, sous-tension, inversion de phase' },
  pcb: { label: 'Carte électronique', shortDesc: 'PCB, mémoire EEPROM et relais' },
  drain: { label: 'Évacuation condensats', shortDesc: 'Flotteur, pompe de relevage, bouchon' },
};

export const SEVERITY_FR: Record<SeverityLevel, string> = {
  critical: 'Critique',
  warning: 'Modéré',
  info: 'Entretien / Contrôle',
};

export const COMPONENT_FR: Record<AcComponentId, { label: string; description: string }> = {
  indoor_pcb: {
    label: 'Carte intérieure (PCB)',
    description: 'Lit les sondes, envoie les commandes de marche et régule la vitesse du ventilateur.',
  },
  room_sensor: {
    label: 'Sonde d’ambiance (NTC)',
    description: 'Mesure la température de l’air repris pour réguler l’arrêt et le démarrage du compresseur.',
  },
  evap_sensor: {
    label: 'Sonde batterie évaporateur',
    description: 'Protège l’évaporateur contre le givrage et contrôle le ventilateur en mode chauffage.',
  },
  indoor_fan: {
    label: 'Moteur ventilateur intérieur',
    description: 'Propulse l’air à travers l’évaporateur ; équipé d’un capteur de vitesse (Hall/FG).',
  },
  drain_system: {
    label: 'Bac à condensats & flotteur',
    description: 'Évacue l’eau de condensation et arrête l’unité en cas de débordement.',
  },
  comm_cable: {
    label: 'Câble de communication & alim.',
    description: 'Transmet le signal série (S/Signal) entre les cartes intérieure et extérieure.',
  },
  refrigerant_pipes: {
    label: 'Circuit frigorifique & liaisons',
    description: 'Tubes d’aspiration, de liquide et détendeur ; toute fuite ou obstruction perturbe la pression.',
  },
  outdoor_pcb: {
    label: 'Carte Inverter extérieure',
    description: 'Intègre le module IPM, le pont redresseur et les condensateurs du compresseur variable.',
  },
  compressor: {
    label: 'Compresseur',
    description: 'Cœur du cycle frigorifique ; élève la pression et la température du gaz réfrigérant.',
  },
  outdoor_fan: {
    label: 'Moteur ventilateur condenseur',
    description: 'Évacue la chaleur du condenseur extérieur afin de maintenir une haute pression sûre.',
  },
  cond_sensor: {
    label: 'Sondes condenseur & refoulement',
    description: 'Surveillent la température du condenseur et celle de la ligne de refoulement.',
  },
  four_way_valve: {
    label: 'Vanne d’inversion (4 voies)',
    description: 'Inverse le flux de réfrigérant entre les modes refroidissement et chauffage.',
  },
};

export const REFRIGERANT_FR: Record<
  'r410a' | 'r32' | 'r22' | 'r134a',
  { safetyClass: string; safetyNote: string; glide: string; oilType: string }
> = {
  r410a: {
    safetyClass: 'A1 (Ininflammable)',
    safetyNote: 'Charger uniquement en phase liquide (bouteille inversée) et au poids exact.',
    glide: 'Quasi nul (< 0,2 °C)',
    oilType: 'POE (Ester synthétique)',
  },
  r32: {
    safetyClass: 'A2L (Légèrement inflammable)',
    safetyNote: 'Assurer une ventilation continue et éloigner toute flamme ou étincelle. Charge gazeuse ou liquide.',
    glide: 'Zéro (gaz pur)',
    oilType: 'POE / PVE',
  },
  r22: {
    safetyClass: 'A1 (Ininflammable)',
    safetyNote: 'Charger progressivement en phase gazeuse sur l’aspiration en contrôlant l’ampérage.',
    glide: 'Zéro (gaz pur)',
    oilType: 'Minérale',
  },
  r134a: {
    safetyClass: 'A1 (Ininflammable)',
    safetyNote: 'Courant sur réfrigérateurs, climatiseurs auto et certains chillers ; exige un tirage au vide précis.',
    glide: 'Zéro (gaz pur)',
    oilType: 'POE / PAG',
  },
};

export const NTC_PRESETS_FR: Record<number, string> = {
  5: '5 kΩ @ 25 °C (Sonde batterie LG / certains modèles)',
  10: '10 kΩ @ 25 °C (Standard : Samsung / Carrier / Midea / Sharp)',
  15: '15 kΩ @ 25 °C (Gree / Panasonic)',
  20: '20 kΩ @ 25 °C (Certaines sondes Daikin / Panasonic)',
  50: '50 kΩ @ 25 °C (Sondes refoulement / condenseur)',
  200: '200 kΩ @ 25 °C (Sonde refoulement LG Inverter)',
};

export function getBrandDisplayName(brand: Brand | undefined, lang: AppLanguage, fallback = ''): string {
  if (!brand) return fallback;
  return lang === 'fr' ? BRAND_NAMES_FR[brand.id]?.name ?? brand.nameEn : brand.nameAr;
}

export function getCategoryLabel(cat: CategoryMeta | undefined, lang: AppLanguage, fallback = ''): string {
  if (!cat) return fallback;
  return lang === 'fr' ? CATEGORY_FR[cat.id]?.label ?? cat.labelAr : cat.labelAr;
}

export function getSeverityLabel(severity: SeverityLevel, lang: AppLanguage): string {
  if (lang === 'fr') return SEVERITY_FR[severity];
  return severity === 'critical' ? 'حرِج' : severity === 'warning' ? 'متوسط' : 'فحص وصيانة';
}

export function getComponentLabel(comp: ComponentMeta, lang: AppLanguage): string {
  return lang === 'fr' ? COMPONENT_FR[comp.id]?.label ?? comp.labelAr : comp.labelAr;
}

export function getComponentDesc(comp: ComponentMeta, lang: AppLanguage): string {
  return lang === 'fr' ? COMPONENT_FR[comp.id]?.description ?? comp.description : comp.description;
}

export function mapAuthErrorLocalized(err: unknown, lang: AppLanguage): string {
  const code = (err as { code?: string })?.code ?? '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  if (lang === 'fr') {
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Cette méthode de connexion n’est pas activée. Veuillez continuer avec Google.';
      case 'auth/email-already-in-use':
        return 'Cette adresse e-mail est déjà utilisée. Essayez de vous connecter.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Adresse e-mail ou mot de passe incorrect.';
      case 'auth/weak-password':
        return 'Mot de passe trop faible (minimum 6 caractères).';
      case 'auth/invalid-email':
        return 'Format d’adresse e-mail invalide.';
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return 'La fenêtre de connexion a été fermée avant la fin. Veuillez réessayer.';
      case 'auth/popup-blocked':
        return 'Le navigateur a bloqué la fenêtre de connexion Google. Autorisez les pop-ups ou ouvrez le site dans Chrome/Safari.';
      case 'auth/unauthorized-domain':
        return `Ce domaine (${hostname}) n’est pas encore autorisé pour la connexion Firebase. Ajoutez-le dans Firebase Authentication → Authorized domains.`;
      case 'auth/operation-not-supported-in-this-environment':
      case 'auth/web-storage-unsupported':
        return 'Ce navigateur intégré ne prend pas en charge la connexion Google. Appuyez sur le menu (⋮) puis choisissez « Ouvrir dans Chrome / Safari ».';
      case 'auth/network-request-failed':
        return 'Échec de connexion au serveur d’authentification. Vérifiez votre réseau (Wi-Fi / 4G) puis réessayez.';
      case 'auth/too-many-requests':
        return 'Trop de tentatives. Veuillez patienter avant de réessayer.';
      default:
        return code
          ? `Impossible de terminer la connexion (${code}).`
          : 'Impossible de terminer l’opération. Veuillez réessayer.';
    }
  }
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'طريقة الدخول هذه غير مفعلة حالياً. يرجى المتابعة بحساب Google.';
    case 'auth/email-already-in-use':
      return 'هذا البريد الإلكتروني مسجل مسبقاً. جرّب تسجيل الدخول.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة؛ يرجى اختيار 6 أحرف على الأقل.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'تم إغلاق نافذة تسجيل الدخول قبل الإكمال. يرجى المحاولة مجدداً.';
    case 'auth/popup-blocked':
      return 'حظر متصفح الهاتف نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة أو افتح الرابط في Chrome أو Safari.';
    case 'auth/unauthorized-domain':
      return `هذا النطاق (${hostname}) غير مضاف بعد في قائمة النطاقات المصرح بها في Firebase Authentication (Authorized domains).`;
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/web-storage-unsupported':
      return 'المتصفح الداخلي داخل هذا التطبيق لا يدعم تسجيل الدخول بحساب Google. اضغط على القائمة (⋮) واختر «فتح في المتصفح Chrome / Safari».';
    case 'auth/network-request-failed':
      return 'تعذر الوصول إلى خادم تسجيل الدخول. تحقق من الإنترنت (Wi-Fi أو 4G) وأعد المحاولة.';
    case 'auth/too-many-requests':
      return 'محاولات كثيرة متتالية. انتظر قليلاً ثم أعد المحاولة.';
    default:
      return code
        ? `تعذر إتمام تسجيل الدخول (${code}).`
        : 'تعذر إتمام العملية. يرجى إعادة المحاولة.';
  }
}

export const UNIT_TYPE_FR: Record<string, string> = {
  'سبليت': 'Split',
  'إنفرتر': 'Inverter',
  'كاسيت': 'Cassette',
  'كونسيلد': 'Gainable',
  'مركزي': 'Central',
  'ديجيتال': 'Digital',
  'فري ستاند': 'Armoire',
  'بلازما كلاستر': 'Plasmacluster',
  'VRF': 'VRF',
  'VRV': 'VRV',
  'DVM': 'DVM',
};

export function translateUnitType(type: string, lang: AppLanguage): string {
  if (lang === 'ar') return type;
  return UNIT_TYPE_FR[type] ?? type;
}
