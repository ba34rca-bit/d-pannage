import type {
  AcComponentId,
  ErrorCode,
  FaultCategory,
  SeverityLevel,
} from '../types';

export interface IrisArmoireOnOffTextPack {
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
}

type RawIrisArmoireOnOffEntry = {
  code: string;
  partNo: number;
  en: string;
  fr: string;
  ar: string;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  partAr: string;
  partFr: string;
  partEn: string;
};

const SAFETY_AR = 'افصل التيار الكهربائي الرئيسي قبل فحص أو لمس المكونات الداخلية.';
const SAFETY_FR = 'Couper l’alimentation principale avant toute vérification ou intervention interne.';
const SAFETY_EN = 'Disconnect main power before inspecting or servicing internal components.';

/**
 * Exact 22 error codes checked (√) under Floor Standing -> ON/OFF in the source chart.
 * The source chart contains no LED blink indicators and no step-by-step checklists,
 * so ledBlink, causes, checkSteps, and measurements are intentionally omitted.
 */
const RAW_IRIS_ARMOIRE_ONOFF_ENTRIES: RawIrisArmoireOnOffEntry[] = [
  {
    code: 'E0',
    partNo: 1,
    en: 'IDU overcurrent protection',
    fr: 'Protection surintensité unité intérieure (IDU)',
    ar: 'حماية زيادة تيار الوحدة الداخلية (IDU)',
    category: 'electrical',
    severity: 'critical',
    componentId: 'indoor_pcb',
    partAr: 'الوحدة الداخلية (IDU)',
    partFr: 'Unité intérieure (IDU)',
    partEn: 'IDU',
  },
  {
    code: 'E1',
    partNo: 2,
    en: 'IDU room sensor error',
    fr: 'Erreur sonde ambiante unité intérieure (IDU)',
    ar: 'خطأ حساس الغرفة بالوحدة الداخلية (IDU)',
    category: 'sensors',
    severity: 'warning',
    componentId: 'room_sensor',
    partAr: 'حساس الغرفة (IDU)',
    partFr: 'Sonde ambiante IDU',
    partEn: 'IDU room sensor',
  },
  {
    code: 'E2',
    partNo: 3,
    en: 'ODU condenser sensor error',
    fr: 'Erreur sonde condenseur unité extérieure (ODU)',
    ar: 'خطأ حساس المكثف بالوحدة الخارجية (ODU)',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    partAr: 'حساس المكثف (ODU)',
    partFr: 'Sonde condenseur ODU',
    partEn: 'ODU condenser sensor',
  },
  {
    code: 'E3',
    partNo: 4,
    en: 'IDU evaporator sensor error',
    fr: 'Erreur sonde évaporateur unité intérieure (IDU)',
    ar: 'خطأ حساس المبخر بالوحدة الداخلية (IDU)',
    category: 'sensors',
    severity: 'warning',
    componentId: 'evap_sensor',
    partAr: 'حساس المبخر (IDU)',
    partFr: 'Sonde évaporateur IDU',
    partEn: 'IDU evaporator sensor',
  },
  {
    code: 'E4',
    partNo: 6,
    en: 'Sliding door error of floor standing',
    fr: 'Erreur porte coulissante armoire (Floor Standing)',
    ar: 'خطأ الباب المنزلق للمكيف الدولابي (Floor Standing)',
    category: 'fan',
    severity: 'warning',
    componentId: 'indoor_pcb',
    partAr: 'آلية الباب المنزلق (Armoire)',
    partFr: 'Porte coulissante (Armoire)',
    partEn: 'Sliding door (Floor Standing)',
  },
  {
    code: 'E8',
    partNo: 9,
    en: 'Communication fault between display board and PCB board',
    fr: 'Défaut de communication entre carte afficheur et carte PCB',
    ar: 'عطل اتصال بين لوحة الشاشة ولوحة التحكم (PCB)',
    category: 'communication',
    severity: 'critical',
    componentId: 'indoor_pcb',
    partAr: 'لوحة الشاشة / لوحة التحكم (PCB)',
    partFr: 'Carte afficheur / carte PCB',
    partEn: 'Display board / PCB board',
  },
  {
    code: 'Eb',
    partNo: 10,
    en: 'IDU PCB EE error',
    fr: 'Erreur EEPROM carte PCB unité intérieure (IDU)',
    ar: 'خطأ EEPROM للوحة التحكم بالوحدة الداخلية (IDU)',
    category: 'pcb',
    severity: 'critical',
    componentId: 'indoor_pcb',
    partAr: 'لوحة التحكم الداخلية (IDU PCB)',
    partFr: 'Carte PCB intérieure (IDU)',
    partEn: 'IDU PCB',
  },
  {
    code: 'F1',
    partNo: 12,
    en: 'ODU Module protection error',
    fr: 'Erreur protection module unité extérieure (ODU)',
    ar: 'خطأ حماية موديول الوحدة الخارجية (ODU)',
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'موديول الوحدة الخارجية (ODU)',
    partFr: 'Module ODU',
    partEn: 'ODU module',
  },
  {
    code: 'F2',
    partNo: 13,
    en: 'ODU PFC Protection Error',
    fr: 'Erreur protection PFC unité extérieure (ODU)',
    ar: 'خطأ حماية PFC بالوحدة الخارجية (ODU)',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'دائرة PFC الخارجية (ODU)',
    partFr: 'Protection PFC ODU',
    partEn: 'ODU PFC',
  },
  {
    code: 'Fb',
    partNo: 22,
    en: 'IDU DC motor error(Floor Standing)',
    fr: 'Erreur moteur DC unité intérieure (Floor Standing)',
    ar: 'خطأ محرك DC بالوحدة الداخلية (Floor Standing)',
    category: 'fan',
    severity: 'warning',
    componentId: 'indoor_fan',
    partAr: 'محرك DC الداخلي (IDU)',
    partFr: 'Moteur DC IDU',
    partEn: 'IDU DC motor',
  },
  {
    code: 'P2',
    partNo: 24,
    en: 'High-pressure switch protection',
    fr: 'Protection pressostat haute pression',
    ar: 'حماية مفتاح الضغط العالي',
    category: 'refrigerant',
    severity: 'critical',
    componentId: 'refrigerant_pipes',
    partAr: 'مفتاح الضغط العالي (HPS)',
    partFr: 'Pressostat haute pression',
    partEn: 'High-pressure switch',
  },
  {
    code: 'P3',
    partNo: 25,
    en: 'Lack of refrigerant Protection',
    fr: 'Protection manque de réfrigérant',
    ar: 'حماية نقص غاز التبريد',
    category: 'refrigerant',
    severity: 'critical',
    componentId: 'refrigerant_pipes',
    partAr: 'دائرة غاز التبريد',
    partFr: 'Circuit réfrigérant',
    partEn: 'Refrigerant circuit',
  },
  {
    code: 'L0',
    partNo: 31,
    en: 'Dc overvoltage error',
    fr: 'Erreur surtension DC',
    ar: 'خطأ ارتفاع الجهد المستمر (DC)',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'دائرة الجهد المستمر (DC)',
    partFr: 'Circuit tension DC',
    partEn: 'DC voltage circuit',
  },
  {
    code: 'L1',
    partNo: 32,
    en: 'Compressor Phase current overcurrent protection',
    fr: 'Protection surintensité courant de phase compresseur',
    ar: 'حماية زيادة تيار طور الضاغط',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    partAr: 'الضاغط / دائرة التيار',
    partFr: 'Compresseur / courant de phase',
    partEn: 'Compressor phase current',
  },
  {
    code: 'L2',
    partNo: 33,
    en: 'Compressor Lost step protection',
    fr: 'Protection perte de pas (synchronisme) compresseur',
    ar: 'حماية فقدان الخطوة (التزامن) للضاغط',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    partAr: 'الضاغط / لوحة القيادة',
    partFr: 'Compresseur / commande',
    partEn: 'Compressor',
  },
  {
    code: 'L3',
    partNo: 34,
    en: 'Compressoe phase error',
    fr: 'Erreur de phase compresseur',
    ar: 'خطأ طور الضاغط',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    partAr: 'الضاغط / أطوار التغذية',
    partFr: 'Compresseur / phases',
    partEn: 'Compressor phase',
  },
  {
    code: 'L4',
    partNo: 35,
    en: 'Compressor drive module IPM fault',
    fr: 'Défaut module de commande IPM compresseur',
    ar: 'عطل موديول قيادة الضاغط (IPM)',
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'موديول IPM للضاغط',
    partFr: 'Module IPM compresseur',
    partEn: 'Compressor drive module IPM',
  },
  {
    code: 'L5',
    partNo: 36,
    en: 'PFC overcurrent hardware protection',
    fr: 'Protection matérielle surintensité PFC',
    ar: 'حماية العتاد (Hardware) من زيادة تيار PFC',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'دائرة PFC (Hardware)',
    partFr: 'PFC (protection matérielle)',
    partEn: 'PFC hardware protection',
  },
  {
    code: 'L6',
    partNo: 37,
    en: 'PFC overcurrent software protection',
    fr: 'Protection logicielle surintensité PFC',
    ar: 'حماية البرمجيات (Software) من زيادة تيار PFC',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'دائرة PFC (Software)',
    partFr: 'PFC (protection logicielle)',
    partEn: 'PFC software protection',
  },
  {
    code: 'L7',
    partNo: 38,
    en: 'Current detection AD abnormal protection',
    fr: 'Protection anomalie conversion AD détection courant',
    ar: 'حماية خلل كشف التيار (AD)',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'دائرة كشف التيار AD',
    partFr: 'Détection courant AD',
    partEn: 'Current detection AD circuit',
  },
  {
    code: 'L8',
    partNo: 39,
    en: 'shunt resistance imbalance fault',
    fr: 'Défaut déséquilibre résistance shunt',
    ar: 'عطل عدم توازن مقاومة الشنت (Shunt)',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    partAr: 'مقاومة الشنت (Shunt)',
    partFr: 'Résistance shunt',
    partEn: 'Shunt resistance',
  },
  {
    code: 'L9',
    partNo: 40,
    en: 'IPM temperature sensor error',
    fr: 'Erreur sonde de température IPM',
    ar: 'خطأ حساس حرارة موديول IPM',
    category: 'sensors',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    partAr: 'حساس حرارة IPM',
    partFr: 'Sonde température IPM',
    partEn: 'IPM temperature sensor',
  },
];

export const IRIS_ARMOIRE_ONOFF_CODES: ErrorCode[] = RAW_IRIS_ARMOIRE_ONOFF_ENTRIES.map(
  (entry) => ({
    id: `iris-arm-onoff-${entry.code.toLowerCase()}`,
    code: entry.code,
    brandId: 'iris',
    systemType: 'split',
    series: 'Armoire ON/OFF',
    model: 'Floor Standing ON/OFF',
    category: entry.category,
    severity: entry.severity,
    componentId: entry.componentId,
    title: entry.ar,
    summary: `${entry.ar} — ${entry.en}`,
    causes: [],
    checkSteps: [],
    safetyNote: SAFETY_AR,
    commonPart: entry.partAr,
    measurements: [],
    unitTypes: ['Armoire (Floor Standing) ON/OFF'],
  })
);

export const IRIS_ARMOIRE_ONOFF_FR: Record<string, IrisArmoireOnOffTextPack> =
  Object.fromEntries(
    RAW_IRIS_ARMOIRE_ONOFF_ENTRIES.map((entry) => [
      `iris-arm-onoff-${entry.code.toLowerCase()}`,
      {
        title: entry.fr,
        summary: `${entry.fr} — ${entry.en}`,
        causes: [],
        checkSteps: [],
        safetyNote: SAFETY_FR,
        commonPart: entry.partFr,
      },
    ])
  );

export const IRIS_ARMOIRE_ONOFF_EN: Record<string, IrisArmoireOnOffTextPack> =
  Object.fromEntries(
    RAW_IRIS_ARMOIRE_ONOFF_ENTRIES.map((entry) => [
      `iris-arm-onoff-${entry.code.toLowerCase()}`,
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
