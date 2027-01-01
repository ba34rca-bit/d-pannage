import type {
  AcComponentId,
  ErrorCode,
  FaultCategory,
  SeverityLevel,
} from '../types';

export interface KiowaTextPack {
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
}

type RawKiowaEntry = {
  code: string;
  ar: string;
  fr: string;
  en: string;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  partAr: string;
  partFr: string;
  partEn: string;
};

const SAFETY_AR =
  'افصل التيار الكهربائي الرئيسي وانتظر تفريغ مكثفات لوحة الإنفرتر قبل فحص أو لمس المكونات الداخلية.';
const SAFETY_FR =
  'Couper l’alimentation principale et attendre la décharge des condensateurs Inverter avant toute intervention interne.';
const SAFETY_EN =
  'Disconnect main power and wait for Inverter capacitors to discharge before inspecting internal components.';

/**
 * Exact 13 error codes from KIOWA Split Inverter manual (model 24-KW12-INV-T3, p. 30, ref XL-J0101-111017(A)).
 * The source manual contains no LED blink indicators and no step-by-step checklists,
 * so ledBlink, causes, checkSteps, and measurements are intentionally omitted.
 */
const RAW_KIOWA_ENTRIES: RawKiowaEntry[] = [
  {
    code: 'E1',
    ar: 'خطأ في مستشعر درجة حرارة الغرفة الداخلية',
    fr: 'Erreur sonde de température ambiante intérieure',
    en: 'Indoor room temperature sensor error',
    category: 'sensors',
    severity: 'warning',
    componentId: 'room_sensor',
    partAr: 'حساس درجة حرارة الغرفة الداخلية',
    partFr: 'Sonde de température ambiante intérieure',
    partEn: 'Indoor room temperature sensor',
  },
  {
    code: 'E2',
    ar: 'خطأ في مستشعر درجة حرارة أنبوب الوحدة الداخلية',
    fr: 'Erreur sonde de température tube unité intérieure',
    en: 'Indoor unit pipe temperature sensor error',
    category: 'sensors',
    severity: 'warning',
    componentId: 'evap_sensor',
    partAr: 'حساس أنبوب الوحدة الداخلية',
    partFr: 'Sonde tube unité intérieure',
    partEn: 'Indoor pipe temperature sensor',
  },
  {
    code: 'E3',
    ar: 'خطأ في مستشعر درجة حرارة أنبوب الوحدة الخارجية',
    fr: 'Erreur sonde de température tube unité extérieure',
    en: 'Outdoor unit pipe temperature sensor error',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    partAr: 'حساس أنبوب الوحدة الخارجية',
    partFr: 'Sonde tube unité extérieure',
    partEn: 'Outdoor pipe temperature sensor',
  },
  {
    code: 'E4',
    ar: 'تسرب أو خلل في نظام المبرد',
    fr: 'Fuite ou anomalie du circuit réfrigérant',
    en: 'Refrigerant system leakage or malfunction',
    category: 'refrigerant',
    severity: 'critical',
    componentId: 'refrigerant_pipes',
    partAr: 'نظام المبرد (R410A)',
    partFr: 'Circuit réfrigérant (R410A)',
    partEn: 'Refrigerant system (R410A)',
  },
  {
    code: 'E6',
    ar: 'خلل في محرك مروحة الوحدة الداخلية',
    fr: 'Défaut moteur ventilateur unité intérieure',
    en: 'Indoor unit fan motor malfunction',
    category: 'fan',
    severity: 'warning',
    componentId: 'indoor_fan',
    partAr: 'محرك مروحة الوحدة الداخلية',
    partFr: 'Moteur ventilateur unité intérieure',
    partEn: 'Indoor unit fan motor',
  },
  {
    code: 'E7',
    ar: 'خطأ في مستشعر درجة حرارة البيئة الخارجية',
    fr: 'Erreur sonde de température ambiante extérieure',
    en: 'Outdoor ambient temperature sensor error',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    partAr: 'حساس درجة حرارة البيئة الخارجية',
    partFr: 'Sonde ambiante extérieure',
    partEn: 'Outdoor ambient temperature sensor',
  },
  {
    code: 'E0',
    ar: 'خطأ في الاتصال بين الوحدة الداخلية والخارجية',
    fr: 'Erreur de communication entre unités intérieure et extérieure',
    en: 'Communication error between indoor and outdoor units',
    category: 'communication',
    severity: 'critical',
    componentId: 'comm_cable',
    partAr: 'كابل / دائرة الاتصال',
    partFr: 'Câble / circuit de communication',
    partEn: 'Communication line / circuit',
  },
  {
    code: 'E8',
    ar: 'خطأ في مستشعر درجة حرارة التفريغ الخارجي',
    fr: 'Erreur sonde de température de refoulement extérieure',
    en: 'Outdoor discharge temperature sensor error',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    partAr: 'حساس درجة حرارة التفريغ الخارجي',
    partFr: 'Sonde refoulement extérieure',
    partEn: 'Outdoor discharge temperature sensor',
  },
  {
    code: 'E9',
    ar: 'خطأ في وحدة IPM الخارجية',
    fr: 'Erreur module IPM extérieur',
    en: 'Outdoor IPM module error',
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'وحدة IPM الخارجية',
    partFr: 'Module IPM extérieur',
    partEn: 'Outdoor IPM module',
  },
  {
    code: 'EA',
    ar: 'خطأ في اكتشاف التيار الخارجي',
    fr: 'Erreur de détection de courant extérieur',
    en: 'Outdoor current detection error',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'دائرة اكتشاف التيار الخارجي',
    partFr: 'Circuit de détection de courant extérieur',
    partEn: 'Outdoor current detection circuit',
  },
  {
    code: 'EE',
    ar: 'خطأ EEPROM في لوحة الدوائر المطبوعة الخارجية',
    fr: 'Erreur EEPROM sur la carte PCB extérieure',
    en: 'Outdoor PCB EEPROM error',
    category: 'pcb',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'ذاكرة EEPROM / لوحة PCB الخارجية',
    partFr: 'EEPROM / carte PCB extérieure',
    partEn: 'Outdoor PCB EEPROM',
  },
  {
    code: 'EF',
    ar: 'خطأ في محرك مروحة الهواء الخارجي',
    fr: 'Erreur moteur ventilateur extérieur',
    en: 'Outdoor air fan motor error',
    category: 'fan',
    severity: 'warning',
    componentId: 'outdoor_fan',
    partAr: 'محرك مروحة الهواء الخارجي',
    partFr: 'Moteur ventilateur extérieur',
    partEn: 'Outdoor fan motor',
  },
  {
    code: 'EH',
    ar: 'خطأ في مستشعر درجة حرارة السحب الخارجي',
    fr: 'Erreur sonde de température d’aspiration extérieure',
    en: 'Outdoor suction temperature sensor error',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    partAr: 'حساس درجة حرارة السحب الخارجي',
    partFr: 'Sonde aspiration extérieure',
    partEn: 'Outdoor suction temperature sensor',
  },
];

export const KIOWA_INVERTER_CODES: ErrorCode[] = RAW_KIOWA_ENTRIES.map((entry) => ({
  id: `kiowa-inv-${entry.code.toLowerCase()}`,
  code: entry.code,
  brandId: 'kiowa',
  systemType: 'split',
  series: 'Inverter',
  model: '24-KW12-INV-T3',
  category: entry.category,
  severity: entry.severity,
  componentId: entry.componentId,
  title: entry.ar,
  summary: entry.ar,
  causes: [],
  checkSteps: [],
  safetyNote: SAFETY_AR,
  commonPart: entry.partAr,
  measurements: [],
  unitTypes: ['Climatiseur Split Inverter (R410A)'],
}));

export const KIOWA_INVERTER_FR: Record<string, KiowaTextPack> = Object.fromEntries(
  RAW_KIOWA_ENTRIES.map((entry) => [
    `kiowa-inv-${entry.code.toLowerCase()}`,
    {
      title: entry.fr,
      summary: entry.fr,
      causes: [],
      checkSteps: [],
      safetyNote: SAFETY_FR,
      commonPart: entry.partFr,
    },
  ])
);

export const KIOWA_INVERTER_EN: Record<string, KiowaTextPack> = Object.fromEntries(
  RAW_KIOWA_ENTRIES.map((entry) => [
    `kiowa-inv-${entry.code.toLowerCase()}`,
    {
      title: entry.en,
      summary: entry.en,
      causes: [],
      checkSteps: [],
      safetyNote: SAFETY_EN,
      commonPart: entry.partEn,
    },
  ])
);
