import type { AcComponentId, ErrorCode, FaultCategory, MeasurementCheck } from '../types';

export interface DualCodeRow {
  classicCode: string;
  extendedCode: string;
  classicOpBlinks: number;
  classicTimer: 'OFF' | 'ON' | 'FLASH';
  extOpBlinks: number;
  extTimer: 'OFF' | 'FLASH';
  solutionPage: string;
  descFr: string;
  descAr: string;
  descEn: string;
}

export const MIDEA_CONDOR_DUAL_CODE_TABLE: DualCodeRow[] = [
  {
    classicCode: 'E0',
    extendedCode: 'EH 00',
    classicOpBlinks: 1,
    classicTimer: 'OFF',
    extOpBlinks: 1,
    extTimer: 'OFF',
    solutionPage: 'TS19',
    descFr: 'Erreur paramètre EEPROM unité intérieure',
    descAr: 'خطأ في ذاكرة EEPROM للوحدة الداخلية',
    descEn: 'Indoor unit EEPROM parameter error',
  },
  {
    classicCode: 'E1',
    extendedCode: 'EL 01',
    classicOpBlinks: 2,
    classicTimer: 'OFF',
    extOpBlinks: 2,
    extTimer: 'OFF',
    solutionPage: 'TS20',
    descFr: 'Erreur de communication unité intérieure / extérieure',
    descAr: 'خطأ اتصال بين الوحدة الداخلية والخارجية',
    descEn: 'Indoor / outdoor unit communication error',
  },
  {
    classicCode: 'E2',
    extendedCode: 'EH 02',
    classicOpBlinks: 3,
    classicTimer: 'OFF',
    extOpBlinks: 3,
    extTimer: 'OFF',
    solutionPage: 'TS22',
    descFr: 'Erreur détection passage par zéro (moteur AC)',
    descAr: 'خطأ كشف إشارة العبور الصفري (محرك مروحة AC فقط)',
    descEn: 'Zero-crossing signal detection error (AC fan models)',
  },
  {
    classicCode: 'E3',
    extendedCode: 'EH 03',
    classicOpBlinks: 4,
    classicTimer: 'OFF',
    extOpBlinks: 4,
    extTimer: 'OFF',
    solutionPage: 'TS23',
    descFr: 'Vitesse ventilateur intérieur hors plage normale',
    descAr: 'سرعة مروحة الوحدة الداخلية خارج النطاق الطبيعي',
    descEn: 'Indoor fan speed out of normal range',
  },
  {
    classicCode: 'E4',
    extendedCode: 'EH 60',
    classicOpBlinks: 5,
    classicTimer: 'OFF',
    extOpBlinks: 6,
    extTimer: 'OFF',
    solutionPage: 'TS26',
    descFr: 'Sonde de température ambiante T1 coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس حرارة الغرفة T1',
    descEn: 'Indoor room temp sensor T1 open or short circuit',
  },
  {
    classicCode: 'E5',
    extendedCode: 'EH 61',
    classicOpBlinks: 6,
    classicTimer: 'OFF',
    extOpBlinks: 6,
    extTimer: 'OFF',
    solutionPage: 'TS26',
    descFr: 'Sonde d’évaporateur T2 coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس ملف المبخر T2',
    descEn: 'Evaporator coil temp sensor T2 open or short circuit',
  },
  {
    classicCode: 'E6/Eb (E7)',
    extendedCode: 'EH 0b',
    classicOpBlinks: 9,
    classicTimer: 'OFF',
    extOpBlinks: 9,
    extTimer: 'OFF',
    solutionPage: 'TS27',
    descFr: 'Erreur de communication carte intérieure / afficheur (câble 4 fils)',
    descAr: 'خطأ اتصال بين اللوحة الداخلية ولوحة العرض (كابل 4 أسلاك)',
    descEn: 'Indoor PCB / display board communication error (4-core cable)',
  },
  {
    classicCode: 'EC',
    extendedCode: 'EL 0C',
    classicOpBlinks: 7,
    classicTimer: 'OFF',
    extOpBlinks: 8,
    extTimer: 'OFF',
    solutionPage: 'TS28',
    descFr: 'Détection de fuite de fluide frigorigène',
    descAr: 'اكتشاف تسريب في غاز التبريد',
    descEn: 'Refrigerant leak detected',
  },
  {
    classicCode: 'F0',
    extendedCode: 'PC 08',
    classicOpBlinks: 1,
    classicTimer: 'ON',
    extOpBlinks: 1,
    extTimer: 'FLASH',
    solutionPage: 'TS29',
    descFr: 'Protection contre la surcharge de courant',
    descAr: 'حماية ضد زيادة حمل التيار',
    descEn: 'Current overload protection',
  },
  {
    classicCode: 'F1',
    extendedCode: 'EC 53',
    classicOpBlinks: 2,
    classicTimer: 'ON',
    extOpBlinks: 5,
    extTimer: 'OFF',
    solutionPage: 'TS26',
    descFr: 'Sonde extérieure ambiante T4 coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس حرارة الجو الخارجي T4',
    descEn: 'Outdoor ambient temp sensor T4 open or short circuit',
  },
  {
    classicCode: 'F2',
    extendedCode: 'EC 52',
    classicOpBlinks: 3,
    classicTimer: 'ON',
    extOpBlinks: 5,
    extTimer: 'OFF',
    solutionPage: 'TS26',
    descFr: 'Sonde de condenseur T3 coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس ملف المكثف T3',
    descEn: 'Condenser coil temp sensor T3 open or short circuit',
  },
  {
    classicCode: 'F3',
    extendedCode: 'EC 54',
    classicOpBlinks: 4,
    classicTimer: 'ON',
    extOpBlinks: 5,
    extTimer: 'OFF',
    solutionPage: 'TS26',
    descFr: 'Sonde de refoulement compresseur T5 / TP coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس طرد الضاغط T5 / TP',
    descEn: 'Compressor discharge temp sensor T5 / TP open or short circuit',
  },
  {
    classicCode: '—',
    extendedCode: 'EC 56',
    classicOpBlinks: 0,
    classicTimer: 'OFF',
    extOpBlinks: 5,
    extTimer: 'OFF',
    solutionPage: 'TS26',
    descFr: 'Sonde sortie évaporateur T2B coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس مخرج المبخر T2B',
    descEn: 'Outlet of evaporator temp sensor T2B open or short circuit',
  },
  {
    classicCode: 'F4',
    extendedCode: 'EC 51',
    classicOpBlinks: 5,
    classicTimer: 'ON',
    extOpBlinks: 5,
    extTimer: 'OFF',
    solutionPage: 'TS19',
    descFr: 'Erreur paramètre EEPROM unité extérieure',
    descAr: 'خطأ في ذاكرة EEPROM للوحدة الخارجية',
    descEn: 'Outdoor unit EEPROM parameter error',
  },
  {
    classicCode: 'F5',
    extendedCode: 'EC 07',
    classicOpBlinks: 6,
    classicTimer: 'ON',
    extOpBlinks: 12,
    extTimer: 'OFF',
    solutionPage: 'TS23',
    descFr: 'Vitesse ventilateur extérieur hors plage (moteur DC uniquement)',
    descAr: 'سرعة مروحة الوحدة الخارجية خارج النطاق (محرك DC فقط)',
    descEn: 'Outdoor fan speed out of normal range (DC fan motor only)',
  },
  {
    classicCode: 'P0',
    extendedCode: 'PC 00',
    classicOpBlinks: 1,
    classicTimer: 'FLASH',
    extOpBlinks: 7,
    extTimer: 'FLASH',
    solutionPage: 'TS30',
    descFr: 'Défaut IPM ou protection surintensité IGBT',
    descAr: 'عطل وحدة IPM أو حماية زيادة تيار IGBT',
    descEn: 'IPM malfunction or IGBT over-strong current protection',
  },
  {
    classicCode: 'P1',
    extendedCode: 'PC 01',
    classicOpBlinks: 2,
    classicTimer: 'FLASH',
    extOpBlinks: 2,
    extTimer: 'FLASH',
    solutionPage: 'TS31',
    descFr: 'Tension DC entre P et N hors plage',
    descAr: 'جهد DC بين P وN خارج النطاق',
    descEn: 'DC voltage between P&N out of range',
  },
  {
    classicCode: 'P2',
    extendedCode: 'PC 02',
    classicOpBlinks: 3,
    classicTimer: 'FLASH',
    extOpBlinks: 3,
    extTimer: 'FLASH',
    solutionPage: 'TS32',
    descFr: 'Protection haute température sommet compresseur ou dissipateur IPM',
    descAr: 'حماية ارتفاع حرارة رأس الضاغط أو مشتت IPM',
    descEn: 'High temperature protection of compressor top or IPM heat sink',
  },
  {
    classicCode: 'P4',
    extendedCode: 'PC 04',
    classicOpBlinks: 5,
    classicTimer: 'FLASH',
    extOpBlinks: 5,
    extTimer: 'FLASH',
    solutionPage: 'TS34',
    descFr: 'Erreur de commande du compresseur Inverter (PC40–PC49)',
    descAr: 'خطأ في قيادة/تحكم ضاغط الإنفرتر (PC40–PC49)',
    descEn: 'Inverter compressor drive error (PC40–PC49)',
  },
  {
    classicCode: 'P6',
    extendedCode: 'PC 03',
    classicOpBlinks: 7,
    classicTimer: 'FLASH',
    extOpBlinks: 7,
    extTimer: 'FLASH',
    solutionPage: 'TS35',
    descFr: 'Protection basse pression (selon modèles)',
    descAr: 'حماية الضغط المنخفض (لبعض الموديلات)',
    descEn: 'Low pressure protection (for some models)',
  },
  {
    classicCode: 'p7',
    extendedCode: 'FH 0P',
    classicOpBlinks: 0,
    classicTimer: 'OFF',
    extOpBlinks: 0,
    extTimer: 'OFF',
    solutionPage: '—',
    descFr: 'Mode AP actif mais aucun kit Wi-Fi installé',
    descAr: 'وضع AP مفعل ولكن لا يوجد موديل Wi-Fi مركب',
    descEn: 'AP mode is active but there is no WIFI kit installed',
  },
];

export interface Outdoor18kLedRow {
  no: number;
  green: 'ON' | 'OFF' | 'FLASH';
  red: 'ON' | 'OFF' | 'FLASH' | 'LIGHT';
  problemFr: string;
  problemAr: string;
  problemEn: string;
  solution: string;
}

export const MIDEA_CONDOR_OUTDOOR_18K_LED_TABLE: Outdoor18kLedRow[] = [
  {
    no: 1,
    green: 'ON',
    red: 'OFF',
    problemFr: 'Veille normale (Standby)',
    problemAr: 'وضع الاستعداد الطبيعي',
    problemEn: 'Standby normally',
    solution: '-',
  },
  {
    no: 2,
    green: 'OFF',
    red: 'ON',
    problemFr: 'Fonctionnement normal',
    problemAr: 'تشغيل طبيعي',
    problemEn: 'Operate normally',
    solution: '-',
  },
  {
    no: 3,
    green: 'ON',
    red: 'FLASH',
    problemFr: 'Erreur paramètre EEPROM puce commande compresseur',
    problemAr: 'خطأ ذاكرة EEPROM في شريحة قيادة الضاغط',
    problemEn: 'Compressor driven chip EEPROM parameter error',
    solution: 'TS19',
  },
  {
    no: 4,
    green: 'FLASH',
    red: 'OFF',
    problemFr: 'Défaut IPM ou protection surintensité IGBT',
    problemAr: 'عطل IPM أو حماية زيادة تيار IGBT',
    problemEn: 'IPM malfunction or IGBT over-strong current protection',
    solution: 'TS30',
  },
  {
    no: 5,
    green: 'ON',
    red: 'ON',
    problemFr: 'Protection surtension ou sous-tension',
    problemAr: 'حماية ارتفاع أو انخفاض الجهد',
    problemEn: 'Over voltage or too low voltage protection',
    solution: 'TS31',
  },
  {
    no: 6,
    green: 'OFF',
    red: 'FLASH',
    problemFr: 'Erreur de commande du compresseur Inverter',
    problemAr: 'خطأ في قيادة ضاغط الإنفرتر',
    problemEn: 'Inverter compressor drive error',
    solution: 'TS34',
  },
  {
    no: 7,
    green: 'FLASH',
    red: 'LIGHT',
    problemFr: 'Erreur de commande du compresseur Inverter',
    problemAr: 'خطأ في قيادة ضاغط الإنفرتر',
    problemEn: 'Inverter compressor drive error',
    solution: 'TS34',
  },
  {
    no: 8,
    green: 'FLASH',
    red: 'FLASH',
    problemFr: 'Erreur communication puce principale ext. / puce compresseur',
    problemAr: 'خطأ اتصال بين الشريحة الرئيسية الخارجية وشريحة قيادة الضاغط',
    problemEn: 'Communication error between outdoor main chip and compressor driven chip',
    solution: 'TS19',
  },
];

export interface DcFanPinRow {
  pin: string;
  colorFr: string;
  colorAr: string;
  colorEn: string;
  signal: string;
  v220: string;
  v115: string;
}

export const MIDEA_CONDOR_DC_FAN_PINOUT: DcFanPinRow[] = [
  { pin: '1', colorFr: 'Rouge', colorAr: 'أحمر', colorEn: 'Red', signal: 'Vs / Vm', v220: '280V – 380V', v115: '140V – 190V' },
  { pin: '2', colorFr: '—', colorAr: '—', colorEn: '—', signal: '—', v220: '—', v115: '—' },
  { pin: '3', colorFr: 'Noir', colorAr: 'أسود', colorEn: 'Black', signal: 'GND', v220: '0V', v115: '0V' },
  { pin: '4', colorFr: 'Blanc', colorAr: 'أبيض', colorEn: 'White', signal: 'Vcc', v220: '14 – 17.5V', v115: '14 – 17.5V' },
  { pin: '5', colorFr: 'Jaune', colorAr: 'أصفر', colorEn: 'Yellow', signal: 'Vsp', v220: '0 – 5.6V', v115: '0 – 5.6V' },
  { pin: '6', colorFr: 'Bleu', colorAr: 'أزرق', colorEn: 'Blue', signal: 'FG', v220: '14 – 17.5V', v115: '14 – 17.5V' },
];

export interface InfoInquiryRow {
  code: string;
  fr: string;
  ar: string;
  en: string;
  range: string;
}

export const MIDEA_CONDOR_INFO_INQUIRY: InfoInquiryRow[] = [
  { code: 'T1', fr: 'Température ambiante intérieure', ar: 'حرارة الغرفة الداخلية', en: 'Room temperature', range: '-25 à 70 °C' },
  { code: 'T2', fr: 'Température batterie intérieure (évaporateur)', ar: 'حرارة ملف المبخر الداخلي', en: 'Indoor coil temperature', range: '-25 à 70 °C' },
  { code: 'T3', fr: 'Température batterie extérieure (condenseur)', ar: 'حرارة ملف المكثف الخارجي', en: 'Outdoor coil temperature', range: '-25 à 70 °C' },
  { code: 'T4', fr: 'Température ambiante extérieure', ar: 'حرارة الهواء الخارجي', en: 'Outdoor ambient temperature', range: '-25 à 70 °C' },
  { code: 'Tb', fr: 'Température sortie évaporateur', ar: 'حرارة مخرج ملف المبخر', en: 'Outlet temp of indoor coil', range: '-25 à 70 °C' },
  { code: 'TP', fr: 'Température refoulement compresseur', ar: 'حرارة طرد الضاغط', en: 'Discharge temperature', range: '-20 à 130 °C' },
  { code: 'TH', fr: 'Température aspiration', ar: 'حرارة السحب', en: 'Suction temperature', range: '-25 à 70 °C' },
  { code: 'FT', fr: 'Fréquence cible compresseur', ar: 'التردد المستهدف للضاغط', en: 'Targeted frequency', range: '0 – 159 Hz' },
  { code: 'Fr', fr: 'Fréquence réelle compresseur', ar: 'التردد الفعلي للضاغط', en: 'Actual frequency', range: '0 – 159 Hz' },
  { code: 'IF', fr: 'Vitesse ventilateur intérieur', ar: 'سرعة المروحة الداخلية', en: 'Indoor fan speed', range: '0, 1–4 / 14–FF (×10 RPM)' },
  { code: 'OF', fr: 'Vitesse ventilateur extérieur', ar: 'سرعة المروحة الخارجية', en: 'Outdoor fan speed', range: '14–FF hex (×10 RPM)' },
  { code: 'LA', fr: 'Ouverture détendeur électronique EXV', ar: 'فتحة صمام التمدد EXV', en: 'EXV opening angle/steps', range: '0–FF hex (×2)' },
  { code: 'CT', fr: 'Temps continu de marche compresseur', ar: 'مدة تشغيل الضاغط المستمرة', en: 'Compressor continuous run time', range: '0–255 min' },
  { code: 'ST', fr: 'Cause d’arrêt compresseur', ar: 'سبب توقف الضاغط', en: 'Causes of compressor stop', range: '0–99' },
];

// ===================== New reference tables from Part IV Inverter Troubleshooting =====================

export interface NoCodeProtectionRow {
  no: number;
  fr: string;
  ar: string;
  en: string;
  thresholds: string;
}

export const MIDEA_CONDOR_NO_CODE_PROTECTIONS: NoCodeProtectionRow[] = [
  {
    no: 1,
    fr: 'Protection haute température de refoulement',
    ar: 'حماية ارتفاع حرارة الطرد',
    en: 'High discharge temperature protection',
    thresholds: 'OFF 115 °C / ON 90 °C',
  },
  {
    no: 2,
    fr: 'Protection basse temp. batterie intérieure (Froid)',
    ar: 'حماية انخفاض حرارة ملف المبخر (تبريد)',
    en: 'Low indoor coil temp. protection (Cooling)',
    thresholds: 'OFF 0 °C / ON 5 °C',
  },
  {
    no: 3,
    fr: 'Protection haute temp. batterie extérieure (Froid)',
    ar: 'حماية ارتفاع حرارة ملف المكثف (تبريد)',
    en: 'High outdoor coil temp. protection (Cooling)',
    thresholds: 'OFF 60 °C / ON 52 °C',
  },
  {
    no: 4,
    fr: 'Protection haute temp. batterie intérieure (Chaud)',
    ar: 'حماية ارتفاع حرارة ملف المبخر (تدفئة)',
    en: 'High indoor coil temp. protection (Heating)',
    thresholds: 'OFF 60 °C / ON 52 °C',
  },
  {
    no: 5,
    fr: 'Protection EC',
    ar: 'حماية EC',
    en: 'EC protection',
    thresholds: '—',
  },
];

export interface DisplayCodeRow {
  code: string;
  fr: string;
  ar: string;
  en: string;
}

export const MIDEA_CONDOR_DISPLAY_CODES: DisplayCodeRow[] = [
  { code: 'ON', fr: '3 s : TIMER ON ou FRESH / SWING / TURBO / SILENCE activé', ar: '3 ثوانٍ: تفعيل المؤقت أو FRESH / SWING / TURBO / SILENCE', en: '3s: TIMER ON or FRESH / SWING / TURBO / SILENCE turned on' },
  { code: 'OF', fr: '3 s : TIMER OFF ou FRESH / SWING / TURBO / SILENCE désactivé', ar: '3 ثوانٍ: إيقاف المؤقت أو FRESH / SWING / TURBO / SILENCE', en: '3s: TIMER OFF or FRESH / SWING / TURBO / SILENCE turned off' },
  { code: 'cF', fr: 'Fonction anti-air froid activée', ar: 'تفعيل ميزة منع الهواء البارد', en: 'Anti-cold air feature turned on' },
  { code: 'dF', fr: 'Dégivrage en cours', ar: 'وضع إذابة الصقيع', en: 'Defrosting' },
  { code: 'SC', fr: 'Auto-nettoyage en cours', ar: 'وضع التنظيف الذاتي', en: 'Self-cleaning' },
  { code: 'FP', fr: 'Protection hors-gel activée', ar: 'تفعيل حماية منع التجمد', en: 'Freeze protection turned on' },
];

export interface SensorRtCurveRow {
  tempC: number;
  t1to4Kohm: string;
  t5Kohm: string;
}

/** Approximate readings directly from the R-T graph on pages 30 & 34 (T1-T4 = 10 kΩ @ 25 °C; T5/TP discharge curve). */
export const MIDEA_CONDOR_SENSOR_RT_CURVE: SensorRtCurveRow[] = [
  { tempC: 0, t1to4Kohm: '≈ 35', t5Kohm: '≈ 181' },
  { tempC: 5, t1to4Kohm: '≈ 27', t5Kohm: '≈ 142' },
  { tempC: 10, t1to4Kohm: '≈ 20.5', t5Kohm: '≈ 112' },
  { tempC: 15, t1to4Kohm: '≈ 16', t5Kohm: '≈ 88' },
  { tempC: 20, t1to4Kohm: '≈ 12.5', t5Kohm: '≈ 70' },
  { tempC: 25, t1to4Kohm: '10', t5Kohm: '≈ 56' },
  { tempC: 30, t1to4Kohm: '≈ 8', t5Kohm: '≈ 45' },
  { tempC: 35, t1to4Kohm: '≈ 6.5', t5Kohm: '≈ 36' },
  { tempC: 40, t1to4Kohm: '≈ 5.2', t5Kohm: '≈ 30' },
  { tempC: 45, t1to4Kohm: '≈ 4.3', t5Kohm: '≈ 24' },
  { tempC: 50, t1to4Kohm: '≈ 3.5', t5Kohm: '≈ 20' },
];

export interface AcFanWindingRow {
  model: string;
  blackRed: string;
  whiteBlack: string;
}

export const MIDEA_CONDOR_AC_FAN_WINDINGS: AcFanWindingRow[] = [
  { model: 'YKFG-20-4-5-11', blackRed: '400 Ω ±8% (20 °C)', whiteBlack: '383 Ω ±8% (20 °C)' },
  { model: 'YKFG-28-4-3-7', blackRed: '414 Ω ±8% (20 °C)', whiteBlack: '231 Ω ±8% (20 °C)' },
  { model: 'YKFG-45-4-22', blackRed: '172 Ω ±8% (20 °C)', whiteBlack: '138 Ω ±8% (20 °C)' },
];

export interface OutdoorDcFanFeedbackRow {
  pin: string;
  colorFr: string;
  colorAr: string;
  colorEn: string;
  signal: string;
  note: string;
}

export const MIDEA_CONDOR_OUTDOOR_DC_FAN_FEEDBACK: OutdoorDcFanFeedbackRow[] = [
  { pin: '1', colorFr: 'Orange', colorAr: 'برتقالي', colorEn: 'Orange', signal: 'Hu', note: 'Pin 1–5 (+) pulse' },
  { pin: '2', colorFr: 'Gris', colorAr: 'رمادي', colorEn: 'Grey', signal: 'Hv', note: 'Pin 2–5 (+) pulse' },
  { pin: '3', colorFr: 'Blanc', colorAr: 'أبيض', colorEn: 'White', signal: 'Hw', note: 'Pin 3–5 (+) pulse' },
  { pin: '4', colorFr: 'Rose', colorAr: 'وردي', colorEn: 'Pink', signal: 'Vcc', note: '5 V DC (standby)' },
  { pin: '5', colorFr: 'Noir', colorAr: 'أسود', colorEn: 'Black', signal: 'GND', note: '0 V' },
];

export interface IpmDiodeRow {
  redLead: string;
  blackLead: string;
  normalValue: string;
}

export const MIDEA_CONDOR_IPM_DIODE_TABLE: IpmDiodeRow[] = [
  { redLead: 'P', blackLead: 'U / V / W', normalValue: 'Open-circuit' },
  { redLead: 'U / V / W', blackLead: 'P', normalValue: '300 – 500' },
  { redLead: 'N', blackLead: 'U / V / W', normalValue: '300 – 500' },
  { redLead: 'U / V / W', blackLead: 'N', normalValue: 'Open-circuit' },
];

export interface CompWindingRow {
  model: string;
  resistance20C: string;
}

export const MIDEA_CONDOR_COMP_WINDING_TABLE: CompWindingRow[] = [
  { model: 'ASN98D22UEZ', resistance20C: '1.57 Ω' },
  { model: 'DA130M1C-31FZ', resistance20C: '1.77 Ω' },
  { model: 'DA200S2C-10MT', resistance20C: '0.57 Ω' },
  { model: 'ATM115D1UFZ', resistance20C: '1.89 Ω' },
  { model: 'DA108X1C-23EZ', resistance20C: '1.10 Ω' },
  { model: 'DA130S1C-20FZ', resistance20C: '0.95 Ω' },
  { model: 'DA150S1C-20FZ', resistance20C: '0.95 Ω' },
  { model: 'DA250S2C-30MT', resistance20C: '0.55 Ω' },
];

export interface Pc40SubcodeRow {
  code: string;
  meaningFr: string;
  meaningAr: string;
  meaningEn: string;
  suggestionFr: string;
  suggestionAr: string;
  suggestionEn: string;
}

export const MIDEA_CONDOR_PC40_SUBCODES: Pc40SubcodeRow[] = [
  {
    code: 'PC 40',
    meaningFr: 'Erreur communication puce principale / puce pilote',
    meaningAr: 'خطأ اتصال بين المعالج الرئيسي وشريحة القيادة',
    meaningEn: 'Communication error between main control chip and drive chip',
    suggestionFr: 'Remplacer la carte IPM (si présente), puis la carte principale.',
    suggestionAr: 'استبدل لوحة IPM (إن وُجدت)، ثم اللوحة الرئيسية.',
    suggestionEn: 'Change IPM PCB if present, then change main PCB.',
  },
  {
    code: 'PC 41',
    meaningFr: 'Erreur circuit mesure courant compresseur',
    meaningAr: 'خطأ في دائرة قياس تيار الضاغط',
    meaningEn: 'Error of current sampling circuit of compressor',
    suggestionFr: 'Remplacer la carte IPM (si présente), puis la carte principale.',
    suggestionAr: 'استبدل لوحة IPM (إن وُجدت)، ثم اللوحة الرئيسية.',
    suggestionEn: 'Change IPM PCB if present, then change main PCB.',
  },
  {
    code: 'PC 43',
    meaningFr: 'Protection perte de phase',
    meaningAr: 'حماية فقدان طور (Lack phase)',
    meaningEn: 'Lack phase protection',
    suggestionFr: '1) Câble PCB–compresseur (UVW). 2) Carte IPM / principale. 3) Compresseur / UE.',
    suggestionAr: '1) افحص كابل UVW بين اللوحة والضاغط. 2) استبدل IPM / الرئيسية. 3) استبدل الضاغط / الخارجية.',
    suggestionEn: '1) Check PCB–compressor wire. 2) Change IPM / main PCB. 3) Change compressor / ODU.',
  },
  {
    code: 'PC 44',
    meaningFr: 'Protection vitesse nulle (Zero speed)',
    meaningAr: 'حماية السرعة الصفرية للضاغط',
    meaningEn: 'Zero speed protection',
    suggestionFr: 'Compresseur bloqué / démagnétisé ou incompatible → remplacer compresseur / UE.',
    suggestionAr: 'ضاغط منحصِر / فاقد للمغناطيسية أو غير متوافق ← استبدل الضاغط أو الوحدة الخارجية.',
    suggestionEn: 'Change the compressor or outdoor unit.',
  },
  {
    code: 'PC 45',
    meaningFr: 'Coupure d’alimentation soudaine',
    meaningAr: 'فقدان مفاجئ للتغذية الكهربائية',
    meaningEn: 'Suddenly power lost',
    suggestionFr: 'Contrôler le serrage et la continuité des câbles d’alimentation.',
    suggestionAr: 'تحقق من إحكام وتوصيل أسلاك التغذية الكهربائية.',
    suggestionEn: 'Check the power connection wires.',
  },
  {
    code: 'PC 42',
    meaningFr: 'Échec de démarrage du compresseur',
    meaningAr: 'فشل بدء تشغيل الضاغط',
    meaningEn: 'Compressor start failure',
    suggestionFr: '1) Ventilation ext. 2) Vannes ouvertes. 3) Câbles. 4) Pression / fuite / surcharge. 5) Carte IPM / principale. 6) Compresseur.',
    suggestionAr: '1) التهوية الخارجية. 2) فتح الصمامات. 3) الأسلاك. 4) الضغط والتسريب/الزيادة. 5) لوحة IPM / الرئيسية. 6) الضاغط.',
    suggestionEn: '1) Outdoor airflow. 2) Valves open. 3) Wires. 4) Pressure (no leak/overcharge). 5) IPM / main PCB. 6) Compressor.',
  },
  {
    code: 'PC 46',
    meaningFr: 'Vitesse compresseur hors de contrôle',
    meaningAr: 'سرعة الضاغط خارج السيطرة',
    meaningEn: 'Compressor speed out of control',
    suggestionFr: 'Mêmes contrôles que PC 42 (ventilation, vannes, câbles, pression, carte, compresseur).',
    suggestionAr: 'نفس خطوات PC 42 (التهوية، الصمامات، الأسلاك، الضغط، اللوحة، الضاغط).',
    suggestionEn: 'Same service order as PC 42.',
  },
  {
    code: 'PC 49',
    meaningFr: 'Surintensité du compresseur',
    meaningAr: 'زيادة تيار الضاغط',
    meaningEn: 'Over current of compressor',
    suggestionFr: 'Mêmes contrôles que PC 42 (ventilation, vannes, câbles, pression, carte, compresseur).',
    suggestionAr: 'نفس خطوات PC 42 (التهوية، الصمامات، الأسلاك، الضغط، اللوحة، الضاغط).',
    suggestionEn: 'Same service order as PC 42.',
  },
];

export interface StStopCodeRow {
  code: number;
  en: string;
  fr: string;
  ar: string;
}

export const MIDEA_CONDOR_ST_STOP_CODES: StStopCodeRow[] = [
  { code: 1, en: 'Frequency limit caused by current', fr: 'Limite fréquence par courant', ar: 'تحديد التردد بسبب التيار' },
  { code: 2, en: 'Frequency limit caused by T2 in cooling', fr: 'Limite fréquence par T2 (froid)', ar: 'تحديد التردد بسبب T2 في التبريد' },
  { code: 3, en: 'Frequency limit caused by T2 in heating', fr: 'Limite fréquence par T2 (chaud)', ar: 'تحديد التردد بسبب T2 في التدفئة' },
  { code: 4, en: 'Set temperature reached', fr: 'Température de consigne atteinte', ar: 'الوصول لدرجة الحرارة المضبوطة' },
  { code: 5, en: 'Frequency limit caused by T4', fr: 'Limite fréquence par T4', ar: 'تحديد التردد بسبب T4' },
  { code: 6, en: 'Defrosting', fr: 'Dégivrage', ar: 'إذابة الصقيع' },
  { code: 7, en: 'Mode switching', fr: 'Changement de mode', ar: 'تبديل الوضع' },
  { code: 9, en: 'High discharge temperature protection', fr: 'Protection haute temp. refoulement', ar: 'حماية ارتفاع حرارة الطرد' },
  { code: 10, en: 'High evaporator coil temp. T2 protection', fr: 'Protection haute temp. évaporateur T2', ar: 'حماية ارتفاع حرارة المبخر T2' },
  { code: 11, en: 'Evaporator low temp. T2 protection', fr: 'Protection basse temp. évaporateur T2', ar: 'حماية انخفاض حرارة المبخر T2' },
  { code: 12, en: 'Condenser high temp. T3 protection', fr: 'Protection haute temp. condenseur T3', ar: 'حماية ارتفاع حرارة المكثف T3' },
  { code: 13, en: 'Low indoor room temp. protection (dry)', fr: 'Protection basse temp. pièce (déshum.)', ar: 'حماية انخفاض حرارة الغرفة (تجفيف)' },
  { code: 14, en: 'Low ambient temperature protection', fr: 'Protection basse temp. ambiante', ar: 'حماية انخفاض الحرارة المحيطة' },
  { code: 15, en: 'Refrigerant leakage detection (EC)', fr: 'Détection fuite réfrigérant (EC)', ar: 'كشف تسريب الفريون (EC)' },
  { code: 16, en: 'IDU / ODU communication error (E1)', fr: 'Erreur communication UI / UE (E1)', ar: 'خطأ اتصال داخلية/خارجية (E1)' },
  { code: 17, en: 'Outdoor main / drive chip comm. error (P40)', fr: 'Comm. puce principale / pilote (P40)', ar: 'خطأ اتصال المعالج / شريحة القيادة (P40)' },
  { code: 18, en: 'AC power input voltage protection', fr: 'Protection tension secteur AC', ar: 'حماية جهد دخل التيار المتردد AC' },
  { code: 19, en: 'Top temp. protection of compressor (P2)', fr: 'Haute temp. sommet compresseur (P2)', ar: 'حماية حرارة رأس الضاغط (P2)' },
  { code: 20, en: 'Outdoor EEPROM malfunction (F4)', fr: 'Défaut EEPROM extérieure (F4)', ar: 'عطل ذاكرة EEPROM الخارجية (F4)' },
  { code: 21, en: 'Indoor fan speed malfunction (E3)', fr: 'Défaut vitesse ventilateur int. (E3)', ar: 'عطل سرعة المروحة الداخلية (E3)' },
  { code: 22, en: 'Temp. sensor open/short (E4/E5/F1/F2/F3)', fr: 'Sonde coupée / court-circuit (E4/E5/F1–F3)', ar: 'قطع/قصر حساس حرارة (E4/E5/F1/F2/F3)' },
  { code: 23, en: 'Overcurrent protection (F0)', fr: 'Protection surintensité (F0)', ar: 'حماية زيادة التيار (F0)' },
  { code: 24, en: 'IPM overcurrent protection (P0)', fr: 'Protection surintensité IPM (P0)', ar: 'حماية زيادة تيار IPM (P0)' },
  { code: 25, en: 'Compressor lack of phase (P43)', fr: 'Perte de phase compresseur (P43)', ar: 'فقدان طور الضاغط (P43)' },
  { code: 26, en: 'Compressor malfunction', fr: 'Dysfonctionnement compresseur', ar: 'عطل الضاغط' },
  { code: 27, en: 'Low voltage protection of drive chip', fr: 'Sous-tension puce pilote compresseur', ar: 'حماية انخفاض جهد شريحة القيادة' },
  { code: 28, en: 'DC Fan current protection (F5)', fr: 'Protection courant ventilateur DC (F5)', ar: 'حماية تيار مروحة DC (F5)' },
  { code: 29, en: 'DC Fan lack of phase (F5)', fr: 'Perte de phase ventilateur DC (F5)', ar: 'فقدان طور مروحة DC (F5)' },
  { code: 30, en: 'DC Fan zero speed protection (F5)', fr: 'Vitesse nulle ventilateur DC (F5)', ar: 'حماية سرعة صفرية لمروحة DC (F5)' },
  { code: 31, en: 'PFC module protection', fr: 'Protection module PFC', ar: 'حماية موديول PFC' },
  { code: 32, en: 'High voltage protection of drive chip', fr: 'Surtension puce pilote compresseur', ar: 'حماية ارتفاع جهد شريحة القيادة' },
  { code: 33, en: 'Compressor zero speed malfunction (P44)', fr: 'Vitesse nulle compresseur (P44)', ar: 'عطل سرعة صفرية للضاغط (P44)' },
  { code: 34, en: 'Compressor PWM malfunction (P45)', fr: 'Défaut PWM compresseur (P45)', ar: 'عطل PWM للضاغط (P45)' },
  { code: 35, en: 'Compressor MCE malfunction (P12)', fr: 'Défaut MCE compresseur (P12)', ar: 'عطل MCE للضاغط (P12)' },
  { code: 36, en: 'Compressor overcurrent protection (P49)', fr: 'Surintensité compresseur (P49)', ar: 'زيادة تيار الضاغط (P49)' },
  { code: 37, en: 'Compressor EEPROM malfunction', fr: 'Défaut EEPROM compresseur', ar: 'عطل ذاكرة EEPROM للضاغط' },
  { code: 38, en: 'Compressor start-up malfunction (P42)', fr: 'Échec démarrage compresseur (P42)', ar: 'فشل بدء تشغيل الضاغط (P42)' },
  { code: 39, en: 'Compressor speed out of control (P46)', fr: 'Vitesse compresseur hors contrôle (P46)', ar: 'سرعة الضاغط خارج السيطرة (P46)' },
  { code: 40, en: 'Low pressure protection', fr: 'Protection basse pression', ar: 'حماية الضغط المنخفض' },
  { code: 41, en: 'High pressure protection', fr: 'Protection haute pression', ar: 'حماية الضغط العالي' },
  { code: 42, en: 'PFC module malfunction', fr: 'Défaut module PFC', ar: 'عطل موديول PFC' },
  { code: 49, en: 'Shutdown stop', fr: 'Arrêt normal (Shutdown)', ar: 'توقف إيقاف التشغيل' },
  { code: 50, en: 'Electrical disconnect', fr: 'Coupure électrique', ar: 'فصل كهربائي' },
  { code: 51, en: 'DR stop', fr: 'Arrêt DR (gestion charge)', ar: 'توقف DR' },
];

export interface DataCheckChannelRow {
  ch: number;
  code: string;
  en: string;
  fr: string;
  ar: string;
  remark: string;
}

export const MIDEA_CONDOR_DATA_CHECK_CHANNELS: DataCheckChannelRow[] = [
  { ch: 0, code: 'Err', en: 'Detailed error code (nA if no error)', fr: 'Code erreur détaillé (nA si OK)', ar: 'كود العطل التفصيلي (nA إذا لا يوجد)', remark: '—' },
  { ch: 1, code: 'T1', en: 'Room temperature', fr: 'Température ambiante', ar: 'حرارة الغرفة', remark: '°C' },
  { ch: 2, code: 'T2', en: 'Indoor coil temperature', fr: 'Température évaporateur', ar: 'حرارة ملف المبخر', remark: '°C' },
  { ch: 3, code: 'T3', en: 'Outdoor coil temperature', fr: 'Température condenseur', ar: 'حرارة ملف المكثف', remark: '°C' },
  { ch: 4, code: 'T4', en: 'Ambient temperature', fr: 'Température extérieure', ar: 'حرارة الجو الخارجي', remark: '°C' },
  { ch: 5, code: 'TP', en: 'Discharge temperature', fr: 'Température refoulement', ar: 'حرارة الطرد', remark: '°C' },
  { ch: 6, code: 'FT', en: 'Targeted frequency', fr: 'Fréquence cible', ar: 'التردد المستهدف', remark: 'Hz' },
  { ch: 7, code: 'Fr', en: 'Actual frequency', fr: 'Fréquence réelle', ar: 'التردد الفعلي', remark: 'Hz' },
  { ch: 8, code: 'dL', en: 'Running current', fr: 'Courant absorbé', ar: 'تيار التشغيل', remark: '3.2A = 3' },
  { ch: 9, code: 'Uo', en: 'Input voltage', fr: 'Tension d’entrée', ar: 'جهد الدخل', remark: '220V = 22*' },
  { ch: 12, code: 'Pr', en: 'Outdoor fan speed', fr: 'Vitesse ventilateur ext.', ar: 'سرعة المروحة الخارجية', remark: 'Actual / 8' },
  { ch: 13, code: 'Lr', en: 'EXV opening steps', fr: 'Ouverture EXV', ar: 'خطوات فتح EXV', remark: 'Actual / 8' },
  { ch: 14, code: 'Ir', en: 'Indoor fan speed', fr: 'Vitesse ventilateur int.', ar: 'سرعة المروحة الداخلية', remark: 'Actual / 8' },
  { ch: 15, code: 'Hu', en: 'Humidity (if sensor fitted)', fr: 'Humidité (si sonde)', ar: 'الرطوبة (إن وُجد حساس)', remark: '%' },
  { ch: 16, code: 'TT', en: 'Set temp. with compensation', fr: 'Consigne avec compensation', ar: 'الحرارة المضبوطة مع التعويض', remark: '°C' },
  { ch: 20, code: 'oT', en: 'Target frequency (indoor calc.)', fr: 'Fréq. cible calculée UI', ar: 'التردد المستهدف (حساب الداخلية)', remark: 'No limit' },
];

export interface ClassicLocaleEntry {
  title: string;
  summary: string;
  causes?: string[];
  checkSteps?: string[];
  safetyNote?: string;
  commonPart?: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

const SAFETY_AR = 'افصل التغذية الكهربائية تماماً قبل الفحص. انتظر تفريغ المكثفات وتأكد بالملتيميتر أن الجهد بين P وN أقل من 36V DC.';
const SAFETY_FR = 'Couper l’alimentation avant toute intervention. Mesurer la tension continue entre P et N : les condensateurs sont déchargés sous 36 V DC.';
const SAFETY_EN = 'Disconnect all power before servicing. Check DC voltage between P and N on the main PCB: safe when below 36V DC.';

interface RawClassicEntry {
  code: string;
  ext: string;
  opBlinks: number;
  timer: 'OFF' | 'ON' | 'FLASH';
  category: FaultCategory;
  componentId: AcComponentId;
  severity: 'critical' | 'warning' | 'info';
  titleAr: string;
  summaryAr: string;
  causesAr: string[];
  stepsAr: string[];
  partAr: string;
  measAr?: MeasurementCheck[];
  titleFr: string;
  summaryFr: string;
  causesFr: string[];
  stepsFr: string[];
  partFr: string;
  measFr?: MeasurementCheck[];
  titleEn: string;
  summaryEn: string;
  causesEn: string[];
  stepsEn: string[];
  partEn: string;
  measEn?: MeasurementCheck[];
}

const timerLabel = (timer: 'OFF' | 'ON' | 'FLASH', lang: 'ar' | 'fr' | 'en') => {
  if (lang === 'ar') return timer === 'OFF' ? 'منطفئة' : timer === 'ON' ? 'مضاءة' : 'تومض';
  if (lang === 'fr') return timer === 'OFF' ? 'Éteinte' : timer === 'ON' ? 'Allumée' : 'Clignote';
  return timer;
};

const formatClassicLed = (opBlinks: number, timer: 'OFF' | 'ON' | 'FLASH', lang: 'ar' | 'fr' | 'en') => {
  if (opBlinks <= 0) {
    if (lang === 'ar') return `لمبة التشغيل: — | لمبة المؤقت: ${timerLabel(timer, 'ar')}`;
    if (lang === 'fr') return `LED Marche : — | LED Timer : ${timerLabel(timer, 'fr')}`;
    return `Operation LED: — | Timer LED: ${timer}`;
  }
  if (lang === 'ar') {
    return `لمبة التشغيل: ${opBlinks} ${opBlinks === 1 ? 'ومضة' : 'ومضات'} | لمبة المؤقت: ${timerLabel(timer, 'ar')}`;
  }
  if (lang === 'fr') {
    return `LED Marche : ${opBlinks} clignotement${opBlinks > 1 ? 's' : ''} | LED Timer : ${timerLabel(timer, 'fr')}`;
  }
  return `Operation LED: ${opBlinks} blink${opBlinks > 1 ? 's' : ''} | Timer LED: ${timer}`;
};

const RAW_CLASSIC: RawClassicEntry[] = [
  {
    code: 'E0',
    ext: 'EH 00',
    opBlinks: 1,
    timer: 'OFF',
    category: 'pcb',
    componentId: 'indoor_pcb',
    severity: 'critical',
    titleAr: 'خطأ في ذاكرة EEPROM للوحدة الداخلية (يعادل EH 00)',
    summaryAr: 'المعالج الرئيسي للوحة الداخلية لا يتلقى استجابة من شريحة EEPROM. (المقابل في القائمة الحديثة: EH 00 — TS19).',
    causesAr: ['اضطراب مؤقت في التغذية أو شريحة EEPROM.', 'تلف شريحة EEPROM أو اللوحة الداخلية الرئيسية.'],
    stepsAr: ['افصل الكهرباء وأعد التشغيل بعد دقيقتين.', 'إذا استمر ظهور الكود استبدل اللوحة الرئيسية للوحدة الداخلية.'],
    partAr: 'اللوحة الداخلية الرئيسية (Indoor PCB)',
    titleFr: 'Erreur paramètre EEPROM unité intérieure (équiv. EH 00)',
    summaryFr: 'La puce principale ne reçoit aucun retour de l’EEPROM intérieure. (Équivalent moderne : EH 00 — TS19).',
    causesFr: ['Parasite ou défaut mémoire EEPROM.', 'Carte principale intérieure défectueuse.'],
    stepsFr: ['Couper le courant et redémarrer après 2 minutes.', 'Si le code persiste, remplacer la carte principale intérieure.'],
    partFr: 'Carte principale intérieure (PCB)',
    titleEn: 'Indoor unit EEPROM parameter error (equiv. EH 00)',
    summaryEn: 'Indoor PCB main chip receives no feedback from the EEPROM chip. (Modern equivalent: EH 00 — TS19).',
    causesEn: ['Transient memory glitch.', 'Defective EEPROM or indoor main PCB.'],
    stepsEn: ['Power off and restart after 2 minutes.', 'If the code remains, replace the indoor main PCB.'],
    partEn: 'Indoor main PCB',
  },
  {
    code: 'E1',
    ext: 'EL 01',
    opBlinks: 2,
    timer: 'OFF',
    category: 'communication',
    componentId: 'comm_cable',
    severity: 'critical',
    titleAr: 'خطأ اتصال بين الوحدة الداخلية والخارجية (يعادل EL 01)',
    summaryAr: 'الوحدة الداخلية لا تستقبل رداً من الخارجية لمدة 110 ثوانٍ ويتكرر ذلك 4 مرات متتالية (TS20–TS21). قِس الجهد المستمر DC على تدريج 100V بين N/L2 (أسود) وS (أحمر) أو بين 2 و3.',
    causesAr: ['خطأ في توصيل الأسلاك أو كابل تالف/مقطوع جزئياً.', 'عطل في اللوحة الداخلية أو الخارجية.', 'قصر كهربائي في أحد المكونات (صمام 4 اتجاهات، سخان، مروحة AC، صمام EXV).'],
    stepsAr: [
      'افصل الكهرباء وأعد التشغيل بعد دقيقتين وتأكد من بقاء الكود.',
      'افحص استمرارية الأسلاك (ويمكن اختبارها بكابل مؤقت لأن الخيط المتبقي قد يعطي استمرارية دون قدرة على الاتصال).',
      'قِس جهد DC (تدريج 100V) بين N/L2 وS (أو 2 و3): متأرجح ± = طبيعي | ثابت قرب 0V = داخلي أو كابل (وتأكد من وصل W مع 1(L)) | موجب فقط = خارجي.',
      'للعطل الخارجي: افحص جهد AC إلى IPM، وافصل مكونات الجهد العالي واحداً تلو الآخر، ثم 5V/12V وملف EXV.',
    ],
    partAr: 'كابل الاتصال / الرياكتور / اللوحة الخارجية أو الداخلية',
    measAr: [
      { label: 'جهد الاتصال DC (S–N / 2–3، تدريج 100V)', expectedValue: 'يتأرجح بين + و −', tool: 'ملتيميتر (DC V)' },
      { label: 'شرط التفعيل', expectedValue: '110 ثانية × 4 مرات متتالية', tool: 'النظام' },
      { label: 'مقاومة الرياكتور (مفصول عن المكثف)', expectedValue: '≈ 0 – 1 Ω', tool: 'ملتيميتر (Ω)' },
    ],
    titleFr: 'Erreur communication int. / ext. (équiv. EL 01)',
    summaryFr: 'Aucune réponse de l’unité extérieure pendant 110 s, répété 4 fois de suite (TS20–TS21). Mesurer la tension DC (calibre 100 V) entre N/L2 (noir) et S (rouge), ou 2 et 3.',
    causesFr: ['Erreur de câblage ou câble endommagé / coupé partiellement.', 'Carte intérieure ou extérieure défectueuse.', 'Composant en court-circuit (vanne 4 voies, résistance, ventilateur AC, EXV).'],
    stepsFr: [
      'Couper le courant puis redémarrer après 2 minutes.',
      'Contrôler le câblage (tester avec un câble provisoire si un brin partiel fausse la continuité).',
      'Mesurer DC (calibre 100 V) entre N/L2 et S (ou 2 et 3) : ± alterné = OK | fixe ≈ 0 V = int. / câble (vérifier pont W–1(L)) | toujours + = ext.',
      'Si extérieur : vérifier AC vers IPM, débrancher vanne 4 voies/résistance/ventilo AC un par un, vérifier 5 V/12 V et bobine EXV.',
    ],
    partFr: 'Câble communication / réactance / carte ext. ou int.',
    measFr: [
      { label: 'Tension comm. DC (S–N / 2–3, calibre 100 V)', expectedValue: 'Alterne entre + et −', tool: 'Multimètre (DC V)' },
      { label: 'Condition de déclenchement', expectedValue: '110 s × 4 fois consécutives', tool: 'Système' },
      { label: 'Résistance réactance', expectedValue: '≈ 0 – 1 Ω', tool: 'Multimètre (Ω)' },
    ],
    titleEn: 'Indoor / outdoor communication error (equiv. EL 01)',
    summaryEn: 'Indoor unit gets no feedback from outdoor unit for 110s, 4 times continuously (TS20–TS21). Measure DC voltage (100V scale) between N/L2 (black) and S (red), or 2 & 3.',
    causesEn: ['Wiring mistake or partially broken cable.', 'Faulty indoor or outdoor PCB.', 'Short-circuit component (4-way valve, heater, AC fan, EXV coil).'],
    stepsEn: [
      'Power off and restart after 2 minutes.',
      'Verify wiring continuity (try a temporary cable; a single filament can show continuity yet fail comms).',
      'Measure DC (100V scale) between N/L2 and S (or 2–3): alternating ± = normal | fixed ≈ 0V = indoor/cable (check W–1(L) bridge) | always + = outdoor.',
      'Outdoor fault: check AC to IPM, unplug high-voltage loads one by one, check 5V/12V from IPM, unplug EXV coil.',
    ],
    partEn: 'Communication cable / reactor / outdoor or indoor PCB',
    measEn: [
      { label: 'Comm. DC voltage (S–N / 2–3, 100V scale)', expectedValue: 'Alternates + and −', tool: 'Multimeter (DC V)' },
      { label: 'Trigger condition', expectedValue: '110s × 4 times continuously', tool: 'System' },
      { label: 'Reactor resistance', expectedValue: '≈ 0 – 1 Ω', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'E2',
    ext: 'EH 02',
    opBlinks: 3,
    timer: 'OFF',
    category: 'electrical',
    componentId: 'indoor_pcb',
    severity: 'warning',
    titleAr: 'خطأ كشف إشارة العبور الصفري (يعادل EH 02)',
    summaryAr: 'لا يكتشف النظام الفاصل الزمني الصحيح لإشارة Zero-Crossing (النطاق المقبول: 0.006s إلى 0.013s، القياسي 0.01s عند 50Hz). خاص بمحرك المروحة AC فقط.',
    causesAr: ['توصيل رديء لكابلات الطاقة.', 'خلل في مصدر التغذية الكهربائية.', 'تلف اللوحة الرئيسية للوحدة الداخلية.'],
    stepsAr: ['افحص جودة التغذية الكهربائية والتوصيلات على اللوحة.', 'إذا كانت التغذية والتوصيلات سليمة، استبدل اللوحة الرئيسية الداخلية.'],
    partAr: 'التوصيلات الكهربائية / اللوحة الداخلية الرئيسية',
    measAr: [{ label: 'الفاصل الزمني المقبول (Zero-Crossing)', expectedValue: '0.006 s – 0.013 s (0.01 s اسمي)', tool: 'اللوحة الداخلية' }],
    titleFr: 'Erreur détection passage par zéro (équiv. EH 02)',
    summaryFr: 'Intervalle de signal zero-crossing anormal (plage acceptée : 0,006 s à 0,013 s ; nominal 0,01 s). Moteur ventilateur AC uniquement.',
    causesFr: ['Mauvaise connexion des câbles secteur.', 'Alimentation électrique défectueuse.', 'Carte principale intérieure défectueuse.'],
    stepsFr: ['Vérifier les connexions et la tension d’alimentation.', 'Si tout est normal, remplacer la carte principale intérieure.'],
    partFr: 'Connexions / carte principale intérieure',
    measFr: [{ label: 'Intervalle accepté (Zero-Crossing)', expectedValue: '0,006 s – 0,013 s (0,01 s nominal)', tool: 'Carte int.' }],
    titleEn: 'Zero-crossing detection error (equiv. EH 02)',
    summaryEn: 'System cannot detect correct zero-crossing time interval (accepted range: 0.006s – 0.013s; nominal 0.01s). AC fan motor only.',
    causesEn: ['Bad connection of power cables.', 'Faulty power supply.', 'Defective indoor main PCB.'],
    stepsEn: ['Check power supply and wiring connections.', 'If normal, replace indoor main PCB.'],
    partEn: 'Power connections / indoor main PCB',
    measEn: [{ label: 'Accepted zero-crossing interval', expectedValue: '0.006 s – 0.013 s (0.01 s nom.)', tool: 'Indoor PCB' }],
  },
  {
    code: 'E3',
    ext: 'EH 03',
    opBlinks: 4,
    timer: 'OFF',
    category: 'fan',
    componentId: 'indoor_fan',
    severity: 'warning',
    titleAr: 'سرعة المروحة الداخلية خارج النطاق الطبيعي (يعادل EH 03)',
    summaryAr: 'عند بقاء سرعة المروحة منخفضة جداً (300 RPM) لفترة محددة يتوقف الجهاز ويعرض الخطأ (TS23–TS25).',
    causesAr: ['خطأ في توصيل أسلاك المروحة.', 'تلف ريشة/توربينة المروحة أو احتكاكها.', 'عطل محرك المروحة أو اللوحة الداخلية.'],
    stepsAr: [
      'افصل الكهرباء وأعد التشغيل بعد دقيقتين ثم أدر المروحة يدوياً للتأكد من سهولة دورانها.',
      'محرك AC: قِس مقاومة الملفات عند 20°م (YKFG-20-4-5-11: أسود–أحمر 400Ω±8% / أبيض–أسود 383Ω±8%). بعد 15 ثانية بسرعة عالية إن كان الجهد Pin1–2 أقل من 100V (220V) أو 50V (115V) استبدل اللوحة.',
      'محرك DC (شريحة داخلية 6 أطراف): قِس في الاستعداد Pin1–3 (280–380V DC) وPin4–3 (14–17.5V DC) وPin5 (0–5.6V) وPin6 (14–17.5V).',
    ],
    partAr: 'محرك المروحة الداخلية / اللوحة الداخلية',
    measAr: [
      { label: 'عتبة السرعة المنخفضة', expectedValue: '≤ 300 RPM', tool: 'تاكومتر / لوحة' },
      { label: 'Pin1 الأحمر (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'Pin4 الأبيض (Vcc) / Pin6 الأزرق (FG)', expectedValue: '14 – 17.5 V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'Pin5 الأصفر (Vsp)', expectedValue: '0 – 5.6 V DC', tool: 'ملتيميتر (DC V)' },
    ],
    titleFr: 'Vitesse ventilateur intérieur hors contrôle (équiv. EH 03)',
    summaryFr: 'Lorsque la vitesse reste trop basse (300 tr/min) un certain temps, l’unité s’arrête (TS23–TS25).',
    causesFr: ['Erreur de câblage.', 'Turbine/hélice défectueuse ou bloquée.', 'Moteur ventilateur ou carte intérieure défectueux.'],
    stepsFr: [
      'Couper le courant, redémarrer après 2 min et tourner la turbine à la main.',
      'Moteur AC : contrôler les résistances à 20 °C (ex. YKFG-20-4-5-11 : Noir–Rouge 400 Ω±8 %, Blanc–Noir 383 Ω±8 %). Après 15 s grande vitesse, < 100 V (220 V) ou < 50 V (115 V) → remplacer la carte.',
      'Moteur DC (6 broches) : en veille mesurer Pin1–3 (280–380 V), Pin4–3 / Pin6 (14–17,5 V), Pin5 (0–5,6 V).',
    ],
    partFr: 'Moteur ventilateur int. / carte intérieure',
    measFr: [
      { label: 'Seuil vitesse basse', expectedValue: '≤ 300 tr/min', tool: 'Régulation' },
      { label: 'Pin1 Rouge (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Pin4 Blanc (Vcc) / Pin6 Bleu (FG)', expectedValue: '14 – 17,5 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Pin5 Jaune (Vsp)', expectedValue: '0 – 5,6 V DC', tool: 'Multimètre (DC V)' },
    ],
    titleEn: 'Indoor fan speed out of control (equiv. EH 03)',
    summaryEn: 'When fan speed stays too low (300 RPM) for a set time, the unit stops and displays the fault (TS23–TS25).',
    causesEn: ['Wiring mistake.', 'Faulty or jammed fan wheel.', 'Defective fan motor or indoor PCB.'],
    stepsEn: [
      'Power off, restart after 2 min, and rotate fan by hand.',
      'AC motor: check winding resistance at 20°C (e.g. YKFG-20-4-5-11: Blk–Red 400Ω±8%, Wht–Blk 383Ω±8%). After 15s on high, Pin1–2 < 100V (220V) or < 50V (115V) → replace PCB.',
      'DC motor (6-pin, chip inside): in standby measure Pin1–3 (280–380V), Pin4–3 / Pin6 (14–17.5V), Pin5 (0–5.6V).',
    ],
    partEn: 'Indoor fan motor / indoor PCB',
    measEn: [
      { label: 'Low-speed trigger threshold', expectedValue: '≤ 300 RPM', tool: 'Controller' },
      { label: 'Pin1 Red (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'Multimeter (DC V)' },
      { label: 'Pin4 White (Vcc) / Pin6 Blue (FG)', expectedValue: '14 – 17.5 V DC', tool: 'Multimeter (DC V)' },
      { label: 'Pin5 Yellow (Vsp)', expectedValue: '0 – 5.6 V DC', tool: 'Multimeter (DC V)' },
    ],
  },
  {
    code: 'E4',
    ext: 'EH 60',
    opBlinks: 5,
    timer: 'OFF',
    category: 'sensors',
    componentId: 'room_sensor',
    severity: 'warning',
    titleAr: 'قطع أو قصر في حساس حرارة الغرفة T1 (يعادل EH 60)',
    summaryAr: 'يظهر العطل عندما يكون جهد عينة الحساس T1 أقل من 0.06V أو أعلى من 4.94V (TS26).',
    causesAr: ['فصل أو تلف توصيلات الحساس T1 باللوحة الداخلية.', 'تلف حساس T1.', 'تلف اللوحة الداخلية.'],
    stepsAr: ['افحص إحكام فيشة الحساس T1 باللوحة.', 'قِس مقاومة الحساس بالأوم وقارنها بالقيمة الاسمية لطراز الجهاز.', 'إن كانت غير طبيعية استبدل الحساس؛ وإن كانت طبيعية استبدل اللوحة الداخلية.'],
    partAr: 'حساس الغرفة T1 / اللوحة الداخلية',
    measAr: [{ label: 'عتبة جهد العينة (Sampling)', expectedValue: '0.06 V – 4.94 V', tool: 'ملتيميتر (DC V)' }],
    titleFr: 'Sonde ambiante T1 coupée ou court-circuit (équiv. EH 60)',
    summaryFr: 'Déclenché si la tension d’échantillonnage de T1 est < 0,06 V ou > 4,94 V (TS26).',
    causesFr: ['Connecteur ou fil T1 défectueux.', 'Sonde T1 hors tolérance.', 'Carte intérieure défectueuse.'],
    stepsFr: ['Vérifier le raccordement de la sonde T1.', 'Mesurer la résistance de la sonde à l’ohmmètre.', 'Remplacer la sonde si anormale ; sinon remplacer la carte intérieure.'],
    partFr: 'Sonde T1 / carte intérieure',
    measFr: [{ label: 'Plage tension d’échantillonnage', expectedValue: '0,06 V – 4,94 V', tool: 'Multimètre (DC V)' }],
    titleEn: 'Indoor room sensor T1 open or short (equiv. EH 60)',
    summaryEn: 'Triggered when sampling voltage is below 0.06V or above 4.94V (TS26).',
    causesEn: ['Loose T1 sensor wiring.', 'Defective T1 sensor.', 'Faulty indoor PCB.'],
    stepsEn: ['Check T1 sensor connector on the PCB.', 'Measure sensor resistance with multimeter.', 'Replace sensor if abnormal; otherwise replace indoor PCB.'],
    partEn: 'Room sensor T1 / indoor PCB',
    measEn: [{ label: 'Sampling voltage range', expectedValue: '0.06 V – 4.94 V', tool: 'Multimeter (DC V)' }],
  },
  {
    code: 'E5',
    ext: 'EH 61',
    opBlinks: 6,
    timer: 'OFF',
    category: 'sensors',
    componentId: 'evap_sensor',
    severity: 'warning',
    titleAr: 'قطع أو قصر في حساس ملف المبخر T2 (يعادل EH 61)',
    summaryAr: 'يظهر العطل عندما يكون جهد عينة الحساس T2 أقل من 0.06V أو أعلى من 4.94V (TS26).',
    causesAr: ['فصل أو تلف توصيلات الحساس T2 باللوحة الداخلية.', 'تلف حساس T2.', 'تلف اللوحة الداخلية.'],
    stepsAr: ['افحص إحكام فيشة الحساس T2 باللوحة.', 'قِس مقاومة الحساس بالأوم.', 'إن كانت غير طبيعية استبدل الحساس؛ وإن كانت طبيعية استبدل اللوحة الداخلية.'],
    partAr: 'حساس المبخر T2 / اللوحة الداخلية',
    measAr: [{ label: 'عتبة جهد العينة (Sampling)', expectedValue: '0.06 V – 4.94 V', tool: 'ملتيميتر (DC V)' }],
    titleFr: 'Sonde évaporateur T2 coupée ou court-circuit (équiv. EH 61)',
    summaryFr: 'Déclenché si la tension d’échantillonnage de T2 est < 0,06 V ou > 4,94 V (TS26).',
    causesFr: ['Connecteur ou fil T2 défectueux.', 'Sonde T2 hors tolérance.', 'Carte intérieure défectueuse.'],
    stepsFr: ['Vérifier le raccordement de la sonde T2.', 'Mesurer la résistance de la sonde.', 'Remplacer la sonde si anormale ; sinon remplacer la carte intérieure.'],
    partFr: 'Sonde T2 / carte intérieure',
    measFr: [{ label: 'Plage tension d’échantillonnage', expectedValue: '0,06 V – 4,94 V', tool: 'Multimètre (DC V)' }],
    titleEn: 'Evaporator coil sensor T2 open or short (equiv. EH 61)',
    summaryEn: 'Triggered when sampling voltage is below 0.06V or above 4.94V (TS26).',
    causesEn: ['Loose T2 sensor wiring.', 'Defective T2 sensor.', 'Faulty indoor PCB.'],
    stepsEn: ['Check T2 sensor connector on the PCB.', 'Measure sensor resistance with multimeter.', 'Replace sensor if abnormal; otherwise replace indoor PCB.'],
    partEn: 'Evaporator sensor T2 / indoor PCB',
    measEn: [{ label: 'Sampling voltage range', expectedValue: '0.06 V – 4.94 V', tool: 'Multimeter (DC V)' }],
  },
  {
    code: 'E7',
    ext: 'EH 0b',
    opBlinks: 9,
    timer: 'OFF',
    category: 'communication',
    componentId: 'indoor_pcb',
    severity: 'warning',
    titleAr: 'خطأ اتصال بين اللوحة الداخلية ولوحة العرض — E6 / Eb (يعادل EH 0b)',
    summaryAr: 'اللوحة الداخلية لا تتلقى استجابة من لوحة العرض أو العكس (يظهر أيضاً كـ E6/Eb، وينطبق فقط عندما يكون الكابل 4 أسلاك 4-core).',
    causesAr: ['ارتخاء أو تلف كابل الربط (4 أسلاك) بين اللوحة الداخلية ولوحة العرض.', 'تلف لوحة العرض أو اللوحة الداخلية الرئيسية.'],
    stepsAr: ['افصل الكهرباء وأعد التشغيل بعد دقيقتين.', 'افحص وأحكم الكابل (4-core) بين اللوحة الرئيسية ولوحة العرض.', 'إن استمر العطل استبدل اللوحة الداخلية ثم لوحة العرض إن لم يُحل.'],
    partAr: 'كابل العرض (4 أسلاك) / اللوحة الداخلية / لوحة العرض',
    titleFr: 'Erreur comm. carte int. / afficheur — E6 / Eb (équiv. EH 0b)',
    summaryFr: 'Absence de retour entre carte principale et carte afficheur (aussi affiché E6/Eb ; applicable uniquement si câble 4 fils).',
    causesFr: ['Câble 4 fils défectueux entre carte et afficheur.', 'Carte afficheur ou carte principale intérieure défectueuse.'],
    stepsFr: ['Couper le courant puis redémarrer après 2 minutes.', 'Vérifier les connecteurs et le câble 4 fils.', 'Remplacer la carte principale intérieure, puis l’afficheur si nécessaire.'],
    partFr: 'Câble afficheur (4 fils) / carte int. / afficheur',
    titleEn: 'Indoor PCB / display comm. error — E6 / Eb (equiv. EH 0b)',
    summaryEn: 'No feedback between indoor PCB and display PCB (also shown as E6/Eb; only when connection wire is 4-core).',
    causesEn: ['Faulty 4-core cable between PCB and display.', 'Faulty display PCB or indoor PCB.'],
    stepsEn: ['Power off and restart after 2 minutes.', 'Inspect and secure the 4-core cable.', 'Replace indoor main PCB; if issue persists, replace display board.'],
    partEn: '4-core display cable / indoor PCB / display board',
  },
  {
    code: 'EC',
    ext: 'EL 0C',
    opBlinks: 7,
    timer: 'OFF',
    category: 'refrigerant',
    componentId: 'refrigerant_pipes',
    severity: 'warning',
    titleAr: 'اكتشاف تسريب في غاز التبريد (يعادل EL 0C)',
    summaryAr: 'خلال أول 5 دقائق من عمل الضاغط: إذا لم يبق T2 < Tcool − 2°م لمدة 4 ثوانٍ متواصلة وتكرر ذلك 3 مرات يظهر EC ويتوقف المكيف (TS28 / Part IV).',
    causesAr: ['نقص أو تسريب في غاز التبريد.', 'انسداد في الدائرة أو التبادل الحراري.', 'عدم تثبيت حساس T2 (10kΩ عند 25°م) أو تلفه أو تلف اللوحة الداخلية.'],
    stepsAr: [
      'افصل الكهرباء وأعد التشغيل بعد دقيقتين وتأكد إن استمر الكود.',
      'ضع يدك أمام مخرج الهواء: إن خرج هواء بارد افحص مقاومة وتثبيت حساس T2 (10 kΩ عند 25°م)؛ وإن كان محكماً استبدل اللوحة الداخلية.',
      'إن لم يخرج هواء بارد ابحث عن تسريب غاز التبريد (خاصة عند الوصلات) وأصلحه ثم أعد الشحن.',
      'إن لم يوجد تسريب، افحص الدائرة والمواسير بحثاً عن انسداد وأزله.',
    ],
    partAr: 'إصلاح تسريب + شحن / حساس T2 (10 kΩ) / اللوحة الداخلية',
    measAr: [
      { label: 'شرط التفعيل (Part IV)', expectedValue: 'T2 < Tcool − 2°C لمدة 4s خلال 5 د', tool: 'اللوحة الداخلية' },
      { label: 'عدد التكرارات قبل الفصل', expectedValue: '3 مرات', tool: 'النظام' },
      { label: 'حساس T2 عند 25°م', expectedValue: '10 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    titleFr: 'Détection de fuite de fluide (équiv. EL 0C)',
    summaryFr: 'Dans les 5 min après démarrage : si T2 < Tcool − 2 °C pendant 4 s continues n’est pas atteint (répété 3 fois) → arrêt EC (Part IV).',
    causesFr: ['Fuite ou manque de fluide frigorigène.', 'Bouchage circuit ou obstruction serpentin.', 'Sonde T2 (10 kΩ @ 25 °C) mal fixée / HS ou carte intérieure HS.'],
    stepsFr: [
      'Couper le courant puis redémarrer après 2 minutes.',
      'Si de l’air frais souffle : vérifier la fixation et la valeur de T2 (10 kΩ @ 25 °C) ; si OK, remplacer la carte intérieure.',
      'Sinon : rechercher les fuites (surtout raccords), réparer et recharger.',
      'En l’absence de fuite, contrôler et déboucher le circuit.',
    ],
    partFr: 'Réparation fuite + charge / sonde T2 (10 kΩ) / carte int.',
    measFr: [
      { label: 'Condition de détection (Part IV)', expectedValue: 'T2 < Tcool − 2 °C (4 s) dans 5 min', tool: 'Régulation' },
      { label: 'Occurrences avant arrêt', expectedValue: '3 fois', tool: 'Système' },
      { label: 'Sonde T2 à 25 °C', expectedValue: '10 kΩ', tool: 'Multimètre (Ω)' },
    ],
    titleEn: 'Refrigerant leak detected (equiv. EL 0C)',
    summaryEn: 'Within 5 min of start: if T2 < Tcool − 2°C for 4 continuous seconds fails 3 times, EC displays and AC turns off (Part IV).',
    causesEn: ['Refrigerant leak / low charge.', 'System or serpentine blockage.', 'Faulty/loose T2 sensor (10kΩ @ 25°C) or indoor PCB.'],
    stepsEn: [
      'Power off and restart after 2 minutes.',
      'If cool air blows: check T2 mounting and resistance (10 kΩ @ 25°C); if secure, replace indoor PCB.',
      'If no cool air: check for leaks (especially flare joints), repair, and recharge.',
      'If no leaks found, check for system blockages and clear them.',
    ],
    partEn: 'Leak repair + recharge / T2 sensor (10kΩ) / indoor PCB',
    measEn: [
      { label: 'Detection condition (Part IV)', expectedValue: 'T2 < Tcool − 2°C (4s) within 5 min', tool: 'Controller' },
      { label: 'Triggers before trip', expectedValue: '3 times', tool: 'System' },
      { label: 'T2 sensor @ 25°C', expectedValue: '10 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'F0',
    ext: 'PC 08',
    opBlinks: 1,
    timer: 'ON',
    category: 'electrical',
    componentId: 'compressor',
    severity: 'critical',
    titleAr: 'حماية زيادة حمل التيار (يعادل PC 08)',
    summaryAr: 'رصد ارتفاع غير طبيعي في التيار الكهربائي عبر دائرة كشف التيار (TS29).',
    causesAr: ['خلل في مصدر التغذية.', 'انسداد في دائرة التبريد.', 'عطل الضاغط أو الرياكتور أو اللوحة الخارجية.'],
    stepsAr: ['افحص سلامة مصدر التغذية الكهربائية.', 'تأكد من عدم وجود انسداد في دائرة الفريون.', 'قِس مقاومة ملفات الضاغط.', 'افحص التوصيلات ومقاومة الرياكتور (≈ 0 Ω) ثم اللوحة الخارجية.'],
    partAr: 'اللوحة الخارجية / الضاغط / الرياكتور',
    titleFr: 'Protection surcharge de courant (équiv. PC 08)',
    summaryFr: 'Hausse anormale de courant détectée par le circuit de mesure (TS29).',
    causesFr: ['Alimentation secteur anormale.', 'Bouchage du circuit frigorifique.', 'Compresseur, réactance ou carte extérieure défectueux.'],
    stepsFr: ['Vérifier l’alimentation électrique.', 'Contrôler l’absence de bouchage circuit.', 'Mesurer les enroulements du compresseur.', 'Vérifier les câbles, la réactance (≈ 0 Ω) et la carte extérieure.'],
    partFr: 'Carte extérieure / compresseur / réactance',
    titleEn: 'Current overload protection (equiv. PC 08)',
    summaryEn: 'Abnormal current rise detected by current sensing circuit (TS29).',
    causesEn: ['Faulty power supply.', 'Refrigerant blockage.', 'Failed compressor, reactor, or outdoor PCB.'],
    stepsEn: ['Verify power supply stability.', 'Check system for blockages.', 'Measure compressor winding resistance.', 'Check wiring, reactor (≈ 0 Ω), and outdoor PCB.'],
    partEn: 'Outdoor PCB / compressor / reactor',
  },
  {
    code: 'F1',
    ext: 'EC 53',
    opBlinks: 2,
    timer: 'ON',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    titleAr: 'قطع أو قصر حساس الهواء الخارجي T4 (يعادل EC 53)',
    summaryAr: 'جهد عينة حساس الحرارة الخارجية T4 أقل من 0.06V أو أعلى من 4.94V (TS26). قد يكون T3/T4/TP حساساً مدمجاً في بعض الموديلات.',
    causesAr: ['فصل أو تلف سلك/فيشة الحساس T4.', 'تلف حساس T4.', 'تلف اللوحة الخارجية.'],
    stepsAr: ['افحص توصيل الحساس T4 باللوحة الخارجية.', 'قِس مقاومة الحساس بالأوم.', 'استبدل الحساس إن كان خارج النطاق، وإلا استبدل اللوحة الخارجية.'],
    partAr: 'حساس خارجي T4 / اللوحة الخارجية',
    measAr: [{ label: 'عتبة جهد العينة (Sampling)', expectedValue: '0.06 V – 4.94 V', tool: 'ملتيميتر (DC V)' }],
    titleFr: 'Sonde extérieure T4 coupée ou court-circuit (équiv. EC 53)',
    summaryFr: 'Tension d’échantillonnage de T4 < 0,06 V ou > 4,94 V (TS26). T3/T4/TP peuvent former une sonde combinée.',
    causesFr: ['Connecteur T4 débranché.', 'Sonde T4 défectueuse.', 'Carte extérieure défectueuse.'],
    stepsFr: ['Vérifier la connexion de T4 sur la carte extérieure.', 'Mesurer la résistance de la sonde.', 'Remplacer la sonde ou la carte extérieure selon la mesure.'],
    partFr: 'Sonde T4 / carte extérieure',
    measFr: [{ label: 'Plage tension d’échantillonnage', expectedValue: '0,06 V – 4,94 V', tool: 'Multimètre (DC V)' }],
    titleEn: 'Outdoor ambient sensor T4 open or short (equiv. EC 53)',
    summaryEn: 'Sampling voltage below 0.06V or above 4.94V (TS26). Some models use a combined T3/T4/TP sensor.',
    causesEn: ['Loose T4 connector.', 'Defective T4 sensor.', 'Faulty outdoor PCB.'],
    stepsEn: ['Check T4 connection on outdoor PCB.', 'Measure resistance with multimeter.', 'Replace sensor or outdoor PCB as needed.'],
    partEn: 'T4 sensor / outdoor PCB',
    measEn: [{ label: 'Sampling voltage range', expectedValue: '0.06 V – 4.94 V', tool: 'Multimeter (DC V)' }],
  },
  {
    code: 'F2',
    ext: 'EC 52',
    opBlinks: 3,
    timer: 'ON',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    titleAr: 'قطع أو قصر حساس ملف المكثف T3 (يعادل EC 52)',
    summaryAr: 'جهد عينة حساس ملف المكثف الخارجي T3 أقل من 0.06V أو أعلى من 4.94V (TS26).',
    causesAr: ['فصل أو تلف فيشة الحساس T3.', 'تلف حساس T3.', 'تلف اللوحة الخارجية.'],
    stepsAr: ['افحص توصيل الحساس T3 باللوحة الخارجية.', 'قِس مقاومة الحساس بالأوم.', 'استبدل الحساس إن كان خارج النطاق، وإلا استبدل اللوحة الخارجية.'],
    partAr: 'حساس المكثف T3 / اللوحة الخارجية',
    measAr: [{ label: 'عتبة جهد العينة (Sampling)', expectedValue: '0.06 V – 4.94 V', tool: 'ملتيميتر (DC V)' }],
    titleFr: 'Sonde condenseur T3 coupée ou court-circuit (équiv. EC 52)',
    summaryFr: 'Tension d’échantillonnage de T3 < 0,06 V ou > 4,94 V (TS26).',
    causesFr: ['Connecteur T3 débranché.', 'Sonde T3 défectueuse.', 'Carte extérieure défectueuse.'],
    stepsFr: ['Vérifier la connexion de T3 sur la carte extérieure.', 'Mesurer la résistance de la sonde.', 'Remplacer la sonde ou la carte extérieure selon la mesure.'],
    partFr: 'Sonde T3 / carte extérieure',
    measFr: [{ label: 'Plage tension d’échantillonnage', expectedValue: '0,06 V – 4,94 V', tool: 'Multimètre (DC V)' }],
    titleEn: 'Condenser coil sensor T3 open or short (equiv. EC 52)',
    summaryEn: 'Sampling voltage below 0.06V or above 4.94V (TS26).',
    causesEn: ['Loose T3 connector.', 'Defective T3 sensor.', 'Faulty outdoor PCB.'],
    stepsEn: ['Check T3 connection on outdoor PCB.', 'Measure resistance with multimeter.', 'Replace sensor or outdoor PCB as needed.'],
    partEn: 'T3 sensor / outdoor PCB',
    measEn: [{ label: 'Sampling voltage range', expectedValue: '0.06 V – 4.94 V', tool: 'Multimeter (DC V)' }],
  },
  {
    code: 'F3',
    ext: 'EC 54',
    opBlinks: 4,
    timer: 'ON',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    titleAr: 'قطع أو قصر حساس طرد الضاغط T5 / TP (يعادل EC 54)',
    summaryAr: 'جهد عينة حساس خط طرد الضاغط T5 / TP أقل من 0.06V أو أعلى من 4.94V (TS26 / Part IV).',
    causesAr: ['فصل أو تلف فيشة الحساس T5 / TP.', 'تلف حساس الطرد.', 'تلف اللوحة الخارجية.'],
    stepsAr: ['افحص توصيل الحساس T5 / TP باللوحة الخارجية.', 'قِس مقاومة الحساس بالأوم وقارنها بمنحنى T5 في الجدول المرجعي (≈56 kΩ عند 25°م).', 'استبدل الحساس إن كان خارج النطاق، وإلا استبدل اللوحة الخارجية.'],
    partAr: 'حساس طرد الضاغط T5 / TP / اللوحة الخارجية',
    measAr: [
      { label: 'عتبة جهد العينة (Sampling)', expectedValue: '0.06 V – 4.94 V', tool: 'ملتيميتر (DC V)' },
      { label: 'مقاومة T5 تقريباً عند 25°م (منحنى Part IV)', expectedValue: '≈ 56 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    titleFr: 'Sonde refoulement T5 / TP coupée ou court-circuit (équiv. EC 54)',
    summaryFr: 'Tension d’échantillonnage de T5 / TP < 0,06 V ou > 4,94 V (TS26 / Part IV).',
    causesFr: ['Connecteur T5 / TP débranché.', 'Sonde de refoulement défectueuse.', 'Carte extérieure défectueuse.'],
    stepsFr: ['Vérifier la connexion de T5 / TP sur la carte extérieure.', 'Mesurer la résistance et comparer à la courbe T5 (≈56 kΩ @ 25 °C).', 'Remplacer la sonde ou la carte extérieure selon la mesure.'],
    partFr: 'Sonde T5 / TP / carte extérieure',
    measFr: [
      { label: 'Plage tension d’échantillonnage', expectedValue: '0,06 V – 4,94 V', tool: 'Multimètre (DC V)' },
      { label: 'Résistance approx. T5 à 25 °C', expectedValue: '≈ 56 kΩ', tool: 'Multimètre (Ω)' },
    ],
    titleEn: 'Discharge temp sensor T5 / TP open or short (equiv. EC 54)',
    summaryEn: 'Sampling voltage below 0.06V or above 4.94V (TS26 / Part IV).',
    causesEn: ['Loose T5 / TP connector.', 'Defective discharge sensor.', 'Faulty outdoor PCB.'],
    stepsEn: ['Check T5 / TP connection on outdoor PCB.', 'Measure resistance against T5 curve (≈56 kΩ @ 25°C).', 'Replace sensor or outdoor PCB as needed.'],
    partEn: 'T5 / TP sensor / outdoor PCB',
    measEn: [
      { label: 'Sampling voltage range', expectedValue: '0.06 V – 4.94 V', tool: 'Multimeter (DC V)' },
      { label: 'Approx. T5 resistance @ 25°C', expectedValue: '≈ 56 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'F4',
    ext: 'EC 51',
    opBlinks: 5,
    timer: 'ON',
    category: 'pcb',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    titleAr: 'خطأ في ذاكرة EEPROM للوحدة الخارجية (يعادل EC 51)',
    summaryAr: 'المعالج الرئيسي للوحة الخارجية لا يتلقى استجابة من شريحة EEPROM (TS19). نفس الخطوات لأعطال شريحة قيادة الضاغط EEPROM.',
    causesAr: ['اضطراب مؤقت في شريحة EEPROM.', 'تلف اللوحة الخارجية الرئيسية.'],
    stepsAr: ['افصل الكهرباء وأعد التشغيل بعد دقيقتين.', 'إذا استمر ظهور الكود استبدل اللوحة الخارجية الرئيسية (أو صندوق التحكم الكامل إن كانت مدمجة).'],
    partAr: 'اللوحة الخارجية الرئيسية (Outdoor PCB)',
    titleFr: 'Erreur paramètre EEPROM unité extérieure (équiv. EC 51)',
    summaryFr: 'Absence de retour EEPROM sur la carte extérieure (TS19). Même diagnostic pour la puce de commande compresseur.',
    causesFr: ['Anomalie mémoire EEPROM.', 'Carte principale extérieure défectueuse.'],
    stepsFr: ['Couper le courant puis redémarrer après 2 minutes.', 'Si le défaut persiste, remplacer la carte extérieure (ou le boîtier complet).'],
    partFr: 'Carte principale extérieure (PCB)',
    titleEn: 'Outdoor unit EEPROM parameter error (equiv. EC 51)',
    summaryEn: 'Outdoor PCB receives no feedback from EEPROM chip (TS19).',
    causesEn: ['Transient EEPROM fault.', 'Defective outdoor main PCB.'],
    stepsEn: ['Power off and restart after 2 minutes.', 'If the code remains, replace outdoor main PCB (or complete control box).'],
    partEn: 'Outdoor main PCB',
  },
  {
    code: 'F5',
    ext: 'EC 07',
    opBlinks: 6,
    timer: 'ON',
    category: 'fan',
    componentId: 'outdoor_fan',
    severity: 'warning',
    titleAr: 'سرعة المروحة الخارجية خارج النطاق الطبيعي (يعادل EC 07)',
    summaryAr: 'توقف أو بطء (≤ 300 RPM) في مروحة الوحدة الخارجية DC (TS23–TS24 / Part IV).',
    causesAr: ['إعاقة ميكانيكية لريشة المروحة.', 'عطل في توصيل أو محرك مروحة DC.', 'تلف اللوحة الخارجية.'],
    stepsAr: [
      'أدِر ريشة المروحة يدوياً بعد فصل الكهرباء للتأكد من خلوها من عائق.',
      'افصل فيشة UVW (أصفر=U، أزرق=V، أحمر=W) وقِس المقاومات U-V وU-W وV-W (يجب أن تكون متساوية).',
      'لمحرك بفيشة فيدباك 5 أطراف: في الاستعداد Pin4 (وردي Vcc) – Pin5 (أسود GND) = 5V DC؛ ثم أدر الريشة يدوياً وتأكد من تذبذب موجب على 1-5 و2-5 و3-5.',
    ],
    partAr: 'محرك المروحة الخارجية DC / اللوحة الخارجية',
    measAr: [
      { label: 'مقاومة ملفات مروحة DC (UVW)', expectedValue: 'U-V = U-W = V-W (متساوية)', tool: 'ملتيميتر (Ω)' },
      { label: 'فيدباك Pin4 (وردي) – Pin5 (أسود)', expectedValue: '5 V DC (استعداد)', tool: 'ملتيميتر (DC V)' },
    ],
    titleFr: 'Vitesse ventilateur extérieur anormale (équiv. EC 07)',
    summaryFr: 'Vitesse du ventilateur extérieur DC trop basse (≤ 300 tr/min) ou hors plage (TS23–TS24 / Part IV).',
    causesFr: ['Blocage mécanique de l’hélice.', 'Connecteur ou moteur ventilateur DC défectueux.', 'Carte extérieure défectueuse.'],
    stepsFr: [
      'Tourner l’hélice à la main hors tension.',
      'Débrancher UVW (Jaune=U, Bleu=V, Rouge=W) : U-V, U-W et V-W doivent être égales.',
      'Connecteur retour 5 broches : veille Pin4 (Rose Vcc) – Pin5 (Noir GND) = 5 V DC ; en tournant à la main, 1-5 / 2-5 / 3-5 doivent fluctuer (+).',
    ],
    partFr: 'Moteur ventilateur ext. DC / carte extérieure',
    measFr: [
      { label: 'Résistances moteur DC (UVW)', expectedValue: 'U-V = U-W = V-W (égales)', tool: 'Multimètre (Ω)' },
      { label: 'Retour Pin4 (Rose) – Pin5 (Noir)', expectedValue: '5 V DC (veille)', tool: 'Multimètre (DC V)' },
    ],
    titleEn: 'Outdoor fan speed out of normal range (equiv. EC 07)',
    summaryEn: 'Outdoor DC fan speed too low (≤ 300 RPM) or out of range (TS23–TS24 / Part IV).',
    causesEn: ['Obstructed fan blade.', 'Loose wiring or faulty DC fan motor.', 'Faulty outdoor PCB.'],
    stepsEn: [
      'Rotate fan blade by hand with power off.',
      'Release UVW connector (Yellow=U, Blue=V, Red=W): confirm U-V, U-W, V-W resistances are equal.',
      '5-pin feedback connector: standby Pin4 (Pink Vcc) – Pin5 (Black GND) = 5V DC; spin fan by hand and confirm positive fluctuation on 1-5, 2-5, 3-5.',
    ],
    partEn: 'Outdoor DC fan motor / outdoor PCB',
    measEn: [
      { label: 'DC fan winding (UVW)', expectedValue: 'U-V = U-W = V-W (equal)', tool: 'Multimeter (Ω)' },
      { label: 'Feedback Pin4 (Pink) – Pin5 (Black)', expectedValue: '5 V DC (standby)', tool: 'Multimeter (DC V)' },
    ],
  },
  {
    code: 'P0',
    ext: 'PC 00',
    opBlinks: 1,
    timer: 'FLASH',
    category: 'electrical',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    titleAr: 'عطل وحدة IPM أو حماية زيادة تيار IGBT (يعادل PC 00)',
    summaryAr: 'إشارة جهد غير طبيعية من وحدة IPM إلى شريحة قيادة الضاغط تؤدي لإيقاف المكيف (TS30 / Part IV).',
    causesAr: ['توصيل خاطئ بين اللوحة والضاغط.', 'تلف وحدة IPM أو اللوحة الخارجية.', 'مشكلة في مروحة أو تهوية الوحدة الخارجية أو مكثف المروحة AC.', 'تلف ملفات الضاغط أو الرياكتور.'],
    stepsAr: [
      'افحص توصيلات U/V/W بين اللوحة والضاغط (أزرق=U، أحمر=V، أسود=W).',
      'بعد تفريغ المكثفات (<36V)، افحص IPM بالأوم (أعلى تدريج، P/N مع U/V/W) أو بوضع الدايود (راجع الجدول المرجعي: Open / 300–500).',
      'قِس مقاومة ملفات الضاغط (U-V = V-W = U-W متساوية عند 20°م)، ومقاومة الرياكتور (0–1 Ω)، وسعة مكثف مروحة AC.',
      'تأكد من عمل المروحة الخارجية والتهوية؛ وإن كان الضاغط سليماً استبدل اللوحة الخارجية.',
    ],
    partAr: 'لوحة IPM / اللوحة الخارجية / الضاغط / الرياكتور',
    measAr: [
      { label: 'اختبار الدايود IPM (أحمر P / أسود UVW)', expectedValue: 'Open-circuit', tool: 'ملتيميتر (ديود)' },
      { label: 'اختبار الدايود IPM (أسود P / أحمر UVW)', expectedValue: '300 – 500', tool: 'ملتيميتر (ديود)' },
      { label: 'مقاومة الرياكتور', expectedValue: '0 – 1 Ω', tool: 'ملتيميتر (Ω)' },
    ],
    titleFr: 'Défaut IPM ou surintensité IGBT (équiv. PC 00)',
    summaryFr: 'Signal de tension anormal envoyé par le module IPM vers la puce compresseur (TS30 / Part IV).',
    causesFr: ['Câblage compresseur incorrect.', 'Module IPM ou carte extérieure défectueux.', 'Ventilateur/ventilation ext. ou condensateur ventilo AC HS.', 'Compresseur ou réactance défectueux.'],
    stepsFr: [
      'Vérifier les câbles U/V/W (Bleu=U, Rouge=V, Noir=W) entre carte et compresseur.',
      'Après décharge (<36 V), tester l’IPM en ohmmètre ou mode diode (tableau de référence : Open / 300–500).',
      'Mesurer les enroulements compresseur (U-V = V-W = U-W à 20 °C), la réactance (0–1 Ω) et le condensateur ventilo AC.',
      'Vérifier le ventilateur extérieur et la ventilation ; si tout est OK, remplacer la carte extérieure.',
    ],
    partFr: 'Module IPM / carte extérieure / compresseur / réactance',
    measFr: [
      { label: 'Test diode IPM (Rouge P / Noir UVW)', expectedValue: 'Open-circuit', tool: 'Multimètre (diode)' },
      { label: 'Test diode IPM (Noir P / Rouge UVW)', expectedValue: '300 – 500', tool: 'Multimètre (diode)' },
      { label: 'Résistance réactance', expectedValue: '0 – 1 Ω', tool: 'Multimètre (Ω)' },
    ],
    titleEn: 'IPM malfunction or IGBT over-current (equiv. PC 00)',
    summaryEn: 'Abnormal voltage signal from IPM to compressor drive chip shuts down the unit (TS30 / Part IV).',
    causesEn: ['Bad PCB-to-compressor wiring.', 'Failed IPM module or outdoor PCB.', 'Outdoor fan/airflow or AC fan capacitor fault.', 'Damaged compressor or reactor.'],
    stepsEn: [
      'Check U/V/W wiring (Blue=U, Red=V, Black=W) between PCB and compressor.',
      'After capacitor discharge (<36V), test IPM resistance or diode mode (see reference table: Open / 300–500).',
      'Measure compressor windings (U-V = V-W = U-W at 20°C), reactor (0–1 Ω), and AC fan capacitor.',
      'Verify outdoor fan and airflow; if compressor is normal, replace outdoor PCB.',
    ],
    partEn: 'IPM board / outdoor PCB / compressor / reactor',
    measEn: [
      { label: 'IPM diode test (Red P / Black UVW)', expectedValue: 'Open-circuit', tool: 'Multimeter (diode)' },
      { label: 'IPM diode test (Black P / Red UVW)', expectedValue: '300 – 500', tool: 'Multimeter (diode)' },
      { label: 'Reactor resistance', expectedValue: '0 – 1 Ω', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'P1',
    ext: 'PC 01',
    opBlinks: 2,
    timer: 'FLASH',
    category: 'electrical',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    titleAr: 'حماية ارتفاع أو انخفاض الجهد الكهربائي (يعادل PC 01)',
    summaryAr: 'زيادة أو هبوط غير طبيعي في جهد ناقل DC بين P وN (TS31 / Part IV): في الاستعداد 310V / 340V / 380V DC، وأثناء البدء 220V–400V DC.',
    causesAr: ['عدم استقرار مصدر التغذية.', 'تلف قنطرة التوحيد (Rectifier).', 'ارتخاء الأسلاك أو تلف لوحة IPM / الرياكتور / اللوحة الخارجية.'],
    stepsAr: ['افحص جهد التغذية الرئيسي والأسلاك وقنطرة التوحيد.', 'قِس جهد DC بين P وN: في الاستعداد ≈ 310V/340V/380V، وأثناء البدء 220–400V DC (وإن لم يتحقق استبدل لوحة IPM).', 'افحص الرياكتور (0–1 Ω) ثم اللوحة الخارجية إن لزم.'],
    partAr: 'لوحة IPM / قنطرة التوحيد / الرياكتور / اللوحة الخارجية',
    measAr: [
      { label: 'جهد DC بين P وN (استعداد)', expectedValue: '310V / 340V / 380V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'جهد DC بين P وN (بدء التشغيل)', expectedValue: '220 – 400 V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'التفريغ الآمن قبل اللمس', expectedValue: '< 36 V DC', tool: 'ملتيميتر (DC V)' },
    ],
    titleFr: 'Protection surtension ou sous-tension (équiv. PC 01)',
    summaryFr: 'Tension bus DC anormale entre P et N (TS31 / Part IV) : veille ≈ 310/340/380 V DC, démarrage 220–400 V DC.',
    causesFr: ['Alimentation secteur instable.', 'Pont redresseur (Rectifier) défectueux.', 'Module IPM, réactance ou carte extérieure défectueux.'],
    stepsFr: ['Contrôler l’alimentation secteur, le câblage et le redresseur.', 'Mesurer DC entre P et N (veille ≈ 310/340/380 V ; démarrage 220–400 V).', 'Si hors plage, remplacer IPM ; sinon vérifier réactance (0–1 Ω) et carte extérieure.'],
    partFr: 'Module IPM / redresseur / réactance / carte extérieure',
    measFr: [
      { label: 'Bus DC P–N (veille)', expectedValue: '310 / 340 / 380 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Bus DC P–N (démarrage)', expectedValue: '220 – 400 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Décharge de sécurité', expectedValue: '< 36 V DC', tool: 'Multimètre (DC V)' },
    ],
    titleEn: 'Over voltage or low voltage protection (equiv. PC 01)',
    summaryEn: 'Abnormal voltage between P and N (TS31 / Part IV): standby ≈ 310/340/380V DC, startup 220–400V DC.',
    causesEn: ['Unstable supply voltage.', 'Faulty rectifier.', 'Failed IPM module, reactor, or outdoor PCB.'],
    stepsEn: ['Check power supply, wiring, and rectifier.', 'Measure P–N DC voltage (standby ≈ 310/340/380V; startup 220–400V).', 'Replace IPM if out of range; otherwise inspect reactor (0–1 Ω) and outdoor PCB.'],
    partEn: 'IPM board / rectifier / reactor / outdoor PCB',
    measEn: [
      { label: 'P–N DC bus (standby)', expectedValue: '310 / 340 / 380 V DC', tool: 'Multimeter (DC V)' },
      { label: 'P–N DC bus (startup)', expectedValue: '220 – 400 V DC', tool: 'Multimeter (DC V)' },
      { label: 'Safe discharge limit', expectedValue: '< 36 V DC', tool: 'Multimeter (DC V)' },
    ],
  },
  {
    code: 'P2',
    ext: 'PC 02',
    opBlinks: 3,
    timer: 'FLASH',
    category: 'refrigerant',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    titleAr: 'حماية ارتفاع حرارة IPM أو الضغط العالي HP (يعادل PC 02)',
    summaryAr: 'ارتفاع حرارة مشتت IPM أو فتح مفتاح الضغط العالي عند > 4.4 MPa (44 bar) — (TS32–TS33).',
    causesAr: ['ارتخاء براغي تثبيت وحدة IPM أو جفاف المعجون الحراري.', 'فتح أو تلف مفتاح الضغط العالي (المقاومة الطبيعية 0 Ω).', 'حرارة الجو الخارجي > 50°م، سوء تهوية، عطل مروحة أو اتساخ المكثف.'],
    stepsAr: ['افحص براغي تثبيت اللوحة ومبرد IPM وأضف معجون سيليكون حراري.', 'افحص أسلاك ومقاومة مفتاح الضغط العالي HP (0 Ω عند الإغلاق).', 'تأكد أن الجو الخارجي ليس > 50°م ونظف المكثف وتحقق من عمل المروحة والتهوية.', 'إن استمر العطل استبدل اللوحة الخارجية وافحص دورة التبريد.'],
    partAr: 'مبرد IPM + معجون حراري / مفتاح HP / تنظيف المكثف',
    measAr: [
      { label: 'عتبة فتح مفتاح الضغط العالي HP', expectedValue: '> 4.4 MPa (44 bar)', tool: 'مانيفولد' },
      { label: 'مقاومة مفتاح HP السليم', expectedValue: '0 Ω (مغلق)', tool: 'ملتيميتر (Ω)' },
      { label: 'حد الحرارة الخارجية المحيطة', expectedValue: '≤ 50°م', tool: 'ترمومتر' },
    ],
    titleFr: 'Protection haute temp. IPM ou haute pression HP (équiv. PC 02)',
    summaryFr: 'Surchauffe du module IPM ou coupure pressostat HP > 4,4 MPa / 44 bar (TS32–TS33).',
    causesFr: ['Vis du radiateur IPM desserrées ou manque de pâte thermique.', 'Pressostat HP coupé ou défectueux (normal : 0 Ω).', 'Température ext. > 50 °C, mauvaise ventilation, ventilateur HS ou condenseur sale.'],
    stepsFr: ['Resserrer les vis du radiateur IPM et appliquer de la pâte thermique.', 'Vérifier le câblage et la continuité du pressostat HP (0 Ω).', 'Vérifier la ventilation, le ventilateur ext. et nettoyer le condenseur.', 'Remplacer la carte extérieure ou contrôler le circuit frigorifique.'],
    partFr: 'Radiateur IPM / pressostat HP / nettoyage condenseur',
    measFr: [
      { label: 'Seuil coupure HP', expectedValue: '> 4,4 MPa (44 bar)', tool: 'Manifold' },
      { label: 'Résistance pressostat HP sain', expectedValue: '0 Ω (fermé)', tool: 'Multimètre (Ω)' },
      { label: 'Température ambiante max', expectedValue: '≤ 50 °C', tool: 'Thermomètre' },
    ],
    titleEn: 'High temp IPM or high pressure protection (equiv. PC 02)',
    summaryEn: 'IPM module overheating or HP switch cut off above 4.4 MPa / 44 bar (TS32–TS33).',
    causesEn: ['Loose IPM heatsink screws or missing thermal grease.', 'Open or faulty HP switch (normal: 0 Ω).', 'Outdoor ambient > 50°C, poor ventilation, fan fault, or dirty coil.'],
    stepsEn: ['Tighten IPM radiator screws and apply silicone thermal grease.', 'Verify HP switch wiring and continuity (0 Ω when closed).', 'Check outdoor ambient (≤ 50°C), airflow, fan operation, and clean coil.', 'Replace outdoor PCB or inspect refrigerant system.'],
    partEn: 'IPM heatsink / HP switch / condenser cleaning',
    measEn: [
      { label: 'HP switch cutoff', expectedValue: '> 4.4 MPa (44 bar)', tool: 'Manifold' },
      { label: 'Normal HP switch resistance', expectedValue: '0 Ω (closed)', tool: 'Multimeter (Ω)' },
      { label: 'Ambient temp limit', expectedValue: '≤ 50°C', tool: 'Thermometer' },
    ],
  },
  {
    code: 'P4',
    ext: 'PC 04',
    opBlinks: 5,
    timer: 'FLASH',
    category: 'compressor',
    componentId: 'compressor',
    severity: 'critical',
    titleAr: 'خطأ في قيادة ضاغط الإنفرتر (يعادل PC 04)',
    summaryAr: 'خلل في دائرة قيادة ضاغط الإنفرتر (اتصال، جهد، أو سرعة دوران). بأداة الفحص JC-01 / DR.Smart أو CH 0 يظهر التفصيل PC 40–PC 49 (TS34 / Part IV).',
    causesAr: ['A) خطأ توصيل أسلاك U/V/W أو ارتخاء الفيشة.', 'B) عطل ضاغط (فقدان مغناطيسية بسبب تسريب، سخونة زائدة/اسمرار الغلاف، انحصار).', 'C) خطأ نظام التبريد (أنبوب قصير جداً، غاز خاطئ، حمل زائد).', 'D) تلف اللوحة الخارجية أو برنامج بارامترات خاطئ.'],
    stepsAr: [
      'افحص إحكام وترتيب أسلاك U/V/W بين اللوحة والضاغط وموصلات الطاقة.',
      'افحص وحدة IPM والمروحة الخارجية والتهوية، وقِس مقاومة ملفات الضاغط عند 20°م.',
      'افحص لون غلاف الضاغط (البني يشير لفقدان المغناطيسية بسبب الحرارة الزائدة).',
      'اقرأ الكود الفرعي (PC40–PC49) عبر JC-01 أو وضع Data Checking (Power+Fan لمدة 7 ثوانٍ → CH 0).',
    ],
    partAr: 'لوحة IPM / الضاغط / اللوحة الخارجية',
    titleFr: 'Erreur commande compresseur Inverter (équiv. PC 04)',
    summaryFr: 'Anomalie du circuit d’entraînement Inverter. Avec testeur JC-01 / DR.Smart ou canal CH 0, affiche le détail PC 40–PC 49 (TS34 / Part IV).',
    causesFr: ['A) Erreur câblage U/V/W ou connecteur desserré.', 'B) Compresseur (démagnétisation par fuite, surchauffe/housse brune, blocage).', 'C) Système (liaison trop courte, mauvais fluide, surcharge).', 'D) Carte PCB brûlée ou mauvais programme paramètres.'],
    stepsFr: [
      'Vérifier les connexions d’alimentation, carte principale et câbles U/V/W du compresseur.',
      'Tester l’IPM, le ventilateur/ventilation ext. et les résistances du compresseur à 20 °C.',
      'Vérifier la couleur de la housse du compresseur (brune = démagnétisation haute température).',
      'Lire le sous-code PC40–PC49 via JC-01 / DR.Smart ou Data Checking (Power+Fan 7 s → CH 0).',
    ],
    partFr: 'Module IPM / compresseur / carte extérieure',
    titleEn: 'Inverter compressor drive error (equiv. PC 04)',
    summaryEn: 'Abnormal inverter compressor drive condition. With JC-01 / DR.Smart tester or CH 0, shows detailed sub-code PC 40–PC 49 (TS34 / Part IV).',
    causesEn: ['A) U/V/W wiring error or loose plug.', 'B) Compressor (demagnetization from leak, overheating/brown sleeve, stuck).', 'C) System (pipe too short, wrong refrigerant, overload).', 'D) Burned PCB or wrong parameter program.'],
    stepsEn: [
      'Confirm power, main PCB, and U/V/W compressor wiring are secure.',
      'Check IPM, outdoor fan/airflow, and compressor resistances at 20°C.',
      'Check if compressor sleeve turned brown (indicates high-temperature demagnetization).',
      'Read sub-code PC40–PC49 using JC-01 / DR.Smart or Data Checking (Power+Fan 7s → CH 0).',
    ],
    partEn: 'IPM board / compressor / outdoor PCB',
  },
  {
    code: 'P6',
    ext: 'PC 03',
    opBlinks: 7,
    timer: 'FLASH',
    category: 'refrigerant',
    componentId: 'refrigerant_pipes',
    severity: 'warning',
    titleAr: 'حماية الضغط المنخفض LP (يعادل PC 03)',
    summaryAr: 'فتح مفتاح الضغط المنخفض عندما ينخفض الضغط دون 0.13 MPa (1.3 bar) — (TS35–TS36).',
    causesAr: ['فصل أو تلف مفتاح الضغط المنخفض (المقاومة الطبيعية 0 Ω).', 'انخفاض شديد في حرارة الجو الخارجي.', 'صمام الخدمة غير مفتوح بالكامل.', 'توقف مروحة الوحدة الداخلية في التبريد أو نقص الفريون.'],
    stepsAr: ['افحص توصيل ومقاومة مفتاح الضغط المنخفض LP (0 Ω عند الإغلاق).', 'تأكد أن صمام الخدمة مفتوح بالكامل وأن المروحة الداخلية تعمل.', 'قِس ضغط السحب بالمانيفولد (العتبة < 0.13 MPa / 1.3 bar) وأضف فريون بعد معالجة التسريب.', 'إن استمر العطل استبدل اللوحة الخارجية أو افحص دورة التبريد.'],
    partAr: 'مفتاح الضغط LP / شحنة فريون / اللوحة الخارجية',
    measAr: [
      { label: 'عتبة فتح مفتاح الضغط المنخفض LP', expectedValue: '< 0.13 MPa (1.3 bar)', tool: 'مانيفولد' },
      { label: 'مقاومة مفتاح LP السليم', expectedValue: '0 Ω (مغلق)', tool: 'ملتيميتر (Ω)' },
    ],
    titleFr: 'Protection basse pression LP (équiv. PC 03)',
    summaryFr: 'Le pressostat basse pression coupe le système sous 0,13 MPa / 1,3 bar (TS35–TS36).',
    causesFr: ['Pressostat BP débranché ou défectueux (normal : 0 Ω).', 'Température extérieure trop basse.', 'Vanne de service partiellement fermée.', 'Ventilateur intérieur à l’arrêt en froid ou manque de fluide.'],
    stepsFr: ['Vérifier câblage et continuité du pressostat BP (0 Ω).', 'Vérifier que la vanne haute pression est bien ouverte et le ventilateur intérieur actif.', 'Contrôler la basse pression (< 0,13 MPa / 1,3 bar) et réparer/recharger si besoin.', 'Remplacer la carte extérieure si le défaut persiste.'],
    partFr: 'Pressostat BP / charge fluide / carte extérieure',
    measFr: [
      { label: 'Seuil coupure BP', expectedValue: '< 0,13 MPa (1,3 bar)', tool: 'Manifold' },
      { label: 'Résistance pressostat BP sain', expectedValue: '0 Ω (fermé)', tool: 'Multimètre (Ω)' },
    ],
    titleEn: 'Low pressure protection LP (equiv. PC 03)',
    summaryEn: 'Outdoor LP switch cuts off below 0.13 MPa / 1.3 bar (TS35–TS36).',
    causesEn: ['Loose or defective LP switch (normal: 0 Ω).', 'Outdoor ambient too low.', 'Service valve not fully open.', 'Indoor fan fault in cooling or low refrigerant charge.'],
    stepsEn: ['Check LP switch wiring and continuity (0 Ω when closed).', 'Confirm service valve is fully open and indoor fan runs.', 'Measure suction pressure (< 0.13 MPa / 1.3 bar), leak test and recharge.', 'If still faulty, replace outdoor PCB or inspect system.'],
    partEn: 'LP switch / refrigerant / outdoor PCB',
    measEn: [
      { label: 'LP switch cutoff', expectedValue: '< 0.13 MPa (1.3 bar)', tool: 'Manifold' },
      { label: 'Normal LP switch resistance', expectedValue: '0 Ω (closed)', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'p7',
    ext: 'FH 0P',
    opBlinks: 0,
    timer: 'OFF',
    category: 'communication',
    componentId: 'indoor_pcb',
    severity: 'info',
    titleAr: 'وضع AP مفعل بدون موديل Wi-Fi (يعادل FH 0P)',
    summaryAr: 'تم تفعيل وضع الاقتران AP لكن الجهاز لا يحتوي على قطعة/موديل Wi-Fi مركبة (Part IV).',
    causesAr: ['تفعيل وضع AP عبر الريموت في جهاز غير مزوّد بوحدة Wi-Fi.'],
    stepsAr: ['تحقق من وجود موديل Wi-Fi مركب داخل الواجهة الأمامية أو أوقف وضع AP بإعادة التشغيل.'],
    partAr: 'موديل Wi-Fi (اختياري)',
    titleFr: 'Mode AP actif sans kit Wi-Fi (équiv. FH 0P)',
    summaryFr: 'Le mode d’appairage AP est actif alors qu’aucun kit Wi-Fi n’est installé (Part IV).',
    causesFr: ['Activation du mode AP sur une unité sans module Wi-Fi installé.'],
    stepsFr: ['Vérifier la présence du module Wi-Fi ou redémarrer l’appareil pour quitter le mode AP.'],
    partFr: 'Kit Wi-Fi (optionnel)',
    titleEn: 'AP mode active without Wi-Fi kit (equiv. FH 0P)',
    summaryEn: 'AP mode is active but there is no Wi-Fi kit installed (Part IV).',
    causesEn: ['AP pairing mode triggered with no Wi-Fi kit installed.'],
    stepsEn: ['Verify whether a Wi-Fi kit is installed or power cycle to exit AP mode.'],
    partEn: 'Wi-Fi kit (optional)',
  },
];

function buildClassicCodes(prefix: string, brandId: string, series: string): ErrorCode[] {
  return RAW_CLASSIC.map((e) => ({
    id: `${prefix}-${e.code.toLowerCase()}`,
    code: e.code,
    brandId,
    series,
    category: e.category,
    severity: e.severity,
    componentId: e.componentId,
    unitTypes: ['إنفرتر', 'سبليت'],
    title: e.titleAr,
    summary: e.summaryAr,
    causes: e.causesAr,
    checkSteps: e.stepsAr,
    measurements: e.measAr ?? [],
    safetyNote: SAFETY_AR,
    commonPart: e.partAr,
    ledBlink: formatClassicLed(e.opBlinks, e.timer, 'ar'),
  }));
}

function buildClassicLocale(
  prefix: string,
  lang: 'fr' | 'en'
): Record<string, ClassicLocaleEntry> {
  return Object.fromEntries(
    RAW_CLASSIC.map((e) => [
      `${prefix}-${e.code.toLowerCase()}`,
      lang === 'fr'
        ? {
            title: e.titleFr,
            summary: e.summaryFr,
            causes: e.causesFr,
            checkSteps: e.stepsFr,
            safetyNote: SAFETY_FR,
            commonPart: e.partFr,
            ledBlink: formatClassicLed(e.opBlinks, e.timer, 'fr'),
            measurements: e.measFr,
          }
        : {
            title: e.titleEn,
            summary: e.summaryEn,
            causes: e.causesEn,
            checkSteps: e.stepsEn,
            safetyNote: SAFETY_EN,
            commonPart: e.partEn,
            ledBlink: formatClassicLed(e.opBlinks, e.timer, 'en'),
            measurements: e.measEn,
          },
    ])
  );
}

export const MIDEA_INV_CLASSIC_CODES = buildClassicCodes('midea-inv-cls', 'midea', 'Midea Inverter');
export const CONDOR_ALPHA_CLASSIC_CODES = buildClassicCodes('condor-alpha-cls', 'condor', 'Alpha');
export const KIOWA_SAA_CLASSIC_CODES = buildClassicCodes('kiowa-saa-cls', 'kiowa', 'SAA-WKB23');

export const MIDEA_INV_CLASSIC_FR = buildClassicLocale('midea-inv-cls', 'fr');
export const MIDEA_INV_CLASSIC_EN = buildClassicLocale('midea-inv-cls', 'en');
export const CONDOR_ALPHA_CLASSIC_FR = buildClassicLocale('condor-alpha-cls', 'fr');
export const CONDOR_ALPHA_CLASSIC_EN = buildClassicLocale('condor-alpha-cls', 'en');
export const KIOWA_SAA_CLASSIC_FR = buildClassicLocale('kiowa-saa-cls', 'fr');
export const KIOWA_SAA_CLASSIC_EN = buildClassicLocale('kiowa-saa-cls', 'en');
