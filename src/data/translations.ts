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

export const BRAND_NAMES_EN: Record<string, { name: string; origin: string }> = {
  lg: { name: 'LG', origin: 'South Korea' },
  samsung: { name: 'Samsung', origin: 'South Korea' },
  daikin: { name: 'Daikin', origin: 'Japan' },
  carrier: { name: 'Carrier', origin: 'USA' },
  midea: { name: 'Midea', origin: 'China' },
  gree: { name: 'Gree', origin: 'China' },
  mitsubishi: { name: 'Mitsubishi Electric', origin: 'Japan' },
  toshiba: { name: 'Toshiba', origin: 'Japan' },
  panasonic: { name: 'Panasonic', origin: 'Japan' },
  sharp: { name: 'Sharp / Tornado', origin: 'Japan / Egypt' },
  fresh: { name: 'Fresh', origin: 'Egypt' },
  unionaire: { name: 'Unionaire', origin: 'Egypt' },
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

export const CATEGORY_EN: Record<FaultCategory, { label: string; shortDesc: string }> = {
  sensors: { label: 'Sensors', shortDesc: 'Room, evaporator, condenser, discharge' },
  communication: { label: 'Communication', shortDesc: 'Signal link between indoor and outdoor units' },
  refrigerant: { label: 'Refrigerant', shortDesc: 'Low charge, leak, 4-way valve' },
  compressor: { label: 'Compressor', shortDesc: 'Overcurrent, overheating, IPM module' },
  fan: { label: 'Fans & Motors', shortDesc: 'Indoor blower and outdoor condenser fan' },
  electrical: { label: 'Electrical', shortDesc: 'Over/under voltage, phase error' },
  pcb: { label: 'Control Board (PCB)', shortDesc: 'PCB, EEPROM memory and relays' },
  drain: { label: 'Drain & Condensate', shortDesc: 'Float switch, drain pump, blockage' },
};

export const SEVERITY_FR: Record<SeverityLevel, string> = {
  critical: 'Critique',
  warning: 'Modéré',
  info: 'Entretien',
};

export const SEVERITY_EN: Record<SeverityLevel, string> = {
  critical: 'Critical',
  warning: 'Warning',
  info: 'Maintenance',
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

export const COMPONENT_EN: Record<AcComponentId, { label: string; description: string }> = {
  indoor_pcb: {
    label: 'Indoor Control Board (PCB)',
    description: 'Reads sensors, sends run commands and controls indoor fan speed.',
  },
  room_sensor: {
    label: 'Room Temp Sensor (NTC)',
    description: 'Measures return air temperature to cycle the compressor and regulate room comfort.',
  },
  evap_sensor: {
    label: 'Evaporator Coil Sensor',
    description: 'Protects the indoor coil from freezing and manages fan start in heating mode.',
  },
  indoor_fan: {
    label: 'Indoor Blower Motor',
    description: 'Circulates air across the evaporator coil; includes speed feedback (Hall/FG).',
  },
  drain_system: {
    label: 'Drain Pan & Float Switch',
    description: 'Removes condensate water and stops the unit if overflow is detected.',
  },
  comm_cable: {
    label: 'Communication & Power Cable',
    description: 'Carries serial signal (S/Signal) between indoor and outdoor control boards.',
  },
  refrigerant_pipes: {
    label: 'Refrigerant Lines & Piping',
    description: 'Suction, liquid lines and expansion device; leaks or restrictions disrupt pressure.',
  },
  outdoor_pcb: {
    label: 'Outdoor Inverter Board',
    description: 'Houses the IPM power module, rectifier bridge and DC bus capacitors.',
  },
  compressor: {
    label: 'Compressor',
    description: 'Heart of the refrigeration cycle; raises refrigerant pressure and temperature.',
  },
  outdoor_fan: {
    label: 'Outdoor Condenser Fan Motor',
    description: 'Rejects heat from the condenser coil to keep discharge pressure within safe limits.',
  },
  cond_sensor: {
    label: 'Condenser & Discharge Sensors',
    description: 'Monitor condenser coil and compressor discharge line temperatures.',
  },
  four_way_valve: {
    label: '4-Way Reversing Valve',
    description: 'Reverses refrigerant flow between cooling and heating modes.',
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

export const REFRIGERANT_EN: Record<
  'r410a' | 'r32' | 'r22' | 'r134a',
  { safetyClass: string; safetyNote: string; glide: string; oilType: string }
> = {
  r410a: {
    safetyClass: 'A1 (Non-flammable)',
    safetyNote: 'Charge in liquid phase only (inverted cylinder) and strictly by exact weight.',
    glide: 'Near zero (< 0.2 °C)',
    oilType: 'POE (Synthetic Ester)',
  },
  r32: {
    safetyClass: 'A2L (Mildly flammable)',
    safetyNote: 'Ensure continuous ventilation and keep away from open flames or sparks. Charge vapor or liquid.',
    glide: 'Zero (pure refrigerant)',
    oilType: 'POE / PVE',
  },
  r22: {
    safetyClass: 'A1 (Non-flammable)',
    safetyNote: 'Charge gradually in vapor phase on the suction side while monitoring current draw.',
    glide: 'Zero (pure refrigerant)',
    oilType: 'Mineral oil',
  },
  r134a: {
    safetyClass: 'A1 (Non-flammable)',
    safetyNote: 'Common in refrigeration, automotive AC and some chillers; requires thorough evacuation.',
    glide: 'Zero (pure refrigerant)',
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

export const NTC_PRESETS_EN: Record<number, string> = {
  5: '5 kΩ @ 25 °C (LG coil sensor / selected models)',
  10: '10 kΩ @ 25 °C (Standard: Samsung / Carrier / Midea / Sharp)',
  15: '15 kΩ @ 25 °C (Gree / Panasonic)',
  20: '20 kΩ @ 25 °C (Selected Daikin / Panasonic sensors)',
  50: '50 kΩ @ 25 °C (Discharge / condenser sensors)',
  200: '200 kΩ @ 25 °C (LG Inverter discharge sensor)',
};

export function getBrandDisplayName(brand: Brand | undefined, lang: AppLanguage, fallback = ''): string {
  if (!brand) return fallback;
  if (lang === 'fr') return BRAND_NAMES_FR[brand.id]?.name ?? brand.nameEn;
  if (lang === 'en') return BRAND_NAMES_EN[brand.id]?.name ?? brand.nameEn;
  return brand.nameAr;
}

export function getCategoryLabel(cat: CategoryMeta | undefined, lang: AppLanguage, fallback = ''): string {
  if (!cat) return fallback;
  if (lang === 'fr') return CATEGORY_FR[cat.id]?.label ?? cat.labelAr;
  if (lang === 'en') return CATEGORY_EN[cat.id]?.label ?? cat.labelAr;
  return cat.labelAr;
}

export function getSeverityLabel(severity: SeverityLevel, lang: AppLanguage): string {
  if (lang === 'fr') return SEVERITY_FR[severity];
  if (lang === 'en') return SEVERITY_EN[severity];
  return severity === 'critical' ? 'حرِج' : severity === 'warning' ? 'متوسط' : 'فحص وصيانة';
}

export function getComponentLabel(comp: ComponentMeta, lang: AppLanguage): string {
  if (lang === 'fr') return COMPONENT_FR[comp.id]?.label ?? comp.labelAr;
  if (lang === 'en') return COMPONENT_EN[comp.id]?.label ?? comp.labelAr;
  return comp.labelAr;
}

export function getComponentDesc(comp: ComponentMeta, lang: AppLanguage): string {
  if (lang === 'fr') return COMPONENT_FR[comp.id]?.description ?? comp.description;
  if (lang === 'en') return COMPONENT_EN[comp.id]?.description ?? comp.description;
  return comp.description;
}

export function mapAuthErrorLocalized(err: unknown, lang: AppLanguage): string {
  const code = (err as { code?: string })?.code ?? '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  if (lang === 'en') {
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'This sign-in method is not enabled. Please continue with Google.';
      case 'auth/email-already-in-use':
        return 'This email address is already registered. Try signing in.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email address or password.';
      case 'auth/weak-password':
        return 'Password is too weak (minimum 6 characters).';
      case 'auth/invalid-email':
        return 'Invalid email address format.';
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return 'Sign-in window was closed before completing. Please try again.';
      case 'auth/popup-blocked':
        return 'Your browser blocked the Google sign-in popup. Allow pop-ups or open in Chrome / Safari.';
      case 'auth/unauthorized-domain':
        return `This domain (${hostname}) is not yet authorized in Firebase Authentication → Authorized domains.`;
      case 'auth/operation-not-supported-in-this-environment':
      case 'auth/web-storage-unsupported':
        return 'This in-app browser does not support Google sign-in. Tap (⋮) and choose “Open in Chrome / Safari”.';
      case 'auth/network-request-failed':
        return 'Could not reach the sign-in server. Check your internet connection and try again.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      default:
        return code
          ? `Could not complete sign-in (${code}).`
          : 'Could not complete the operation. Please try again.';
    }
  }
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

export const UNIT_TYPE_EN: Record<string, string> = {
  'سبليت': 'Split',
  'إنفرتر': 'Inverter',
  'كاسيت': 'Cassette',
  'كونسيلد': 'Ducted',
  'مركزي': 'Central',
  'ديجيتال': 'Digital',
  'فري ستاند': 'Floor Standing',
  'بلازما كلاستر': 'Plasmacluster',
  'VRF': 'VRF',
  'VRV': 'VRV',
  'DVM': 'DVM',
};

export function translateUnitType(type: string, lang: AppLanguage): string {
  if (lang === 'ar') return type;
  if (lang === 'en') return UNIT_TYPE_EN[type] ?? type;
  return UNIT_TYPE_FR[type] ?? type;
}
