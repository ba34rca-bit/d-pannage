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
    classicCode: 'E7',
    extendedCode: 'EH 0b',
    classicOpBlinks: 9,
    classicTimer: 'OFF',
    extOpBlinks: 9,
    extTimer: 'OFF',
    solutionPage: 'TS27',
    descFr: 'Erreur de communication carte intérieure / afficheur',
    descAr: 'خطأ اتصال بين اللوحة الداخلية ولوحة العرض',
    descEn: 'Indoor PCB / display board communication error',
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
    descEn: 'Outdoor room temp sensor T4 open or short circuit',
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
    descFr: 'Sonde de refoulement compresseur TP coupée ou court-circuit',
    descAr: 'قطع أو قصر في حساس طرد الضاغط TP',
    descEn: 'Compressor discharge temp sensor TP open or short circuit',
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
    descFr: 'Vitesse ventilateur extérieur hors plage normale',
    descAr: 'سرعة مروحة الوحدة الخارجية خارج النطاق الطبيعي',
    descEn: 'Outdoor fan speed out of normal range',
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
    descFr: 'Protection surtension ou sous-tension',
    descAr: 'حماية ارتفاع أو انخفاض الجهد الكهربائي',
    descEn: 'Over voltage or too low voltage protection',
  },
  {
    classicCode: 'P2',
    extendedCode: 'PC 02',
    classicOpBlinks: 3,
    classicTimer: 'FLASH',
    extOpBlinks: 3,
    extTimer: 'FLASH',
    solutionPage: 'TS32',
    descFr: 'Protection haute température module IPM ou haute pression',
    descAr: 'حماية ارتفاع حرارة وحدة IPM أو الضغط العالي',
    descEn: 'High temperature protection of IPM module or high pressure',
  },
  {
    classicCode: 'P4',
    extendedCode: 'PC 04',
    classicOpBlinks: 5,
    classicTimer: 'FLASH',
    extOpBlinks: 5,
    extTimer: 'FLASH',
    solutionPage: 'TS34',
    descFr: 'Erreur de commande du compresseur Inverter',
    descAr: 'خطأ في قيادة/تحكم ضاغط الإنفرتر',
    descEn: 'Inverter compressor drive error',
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
    summaryAr: 'فقدان إشارة الاتصال بين الوحدتين (TS20–TS21). قِس الجهد المستمر DC بين S وN (أو 2 و3 / L2 وS): الطبيعي يتأرجح بين موجب وسالب.',
    causesAr: ['عطل في كابل الاتصال بين الوحدتين أو عكس الأطراف.', 'تلف الرياكتور (مقاومته الطبيعية ≈ 0 Ω).', 'تلف اللوحة الداخلية أو الخارجية.'],
    stepsAr: [
      'افصل الكهرباء وأعد التشغيل بعد دقيقتين وتأكد من بقاء الكود.',
      'قِس جهد DC بين S (الأحمر) وN (الأسود) في الوحدة الخارجية: متأرجح ± طبيعي، موجب فقط = خارجي، ثابت = داخلي.',
      'افحص كابل الربط بين الوحدتين ومقاومة الرياكتور (≈ 0 Ω).',
      'استبدل الرياكتور إن كان تالفاً، ثم اللوحة الخارجية أو الداخلية حسب نتيجة القياس.',
    ],
    partAr: 'كابل الاتصال / الرياكتور / اللوحة الخارجية أو الداخلية',
    measAr: [
      { label: 'جهد الاتصال DC (S–N أو 2–3)', expectedValue: 'يتأرجح بين + و −', tool: 'ملتيميتر (DC V)' },
      { label: 'مقاومة الرياكتور (مفصول عن المكثف)', expectedValue: '≈ 0 Ω', tool: 'ملتيميتر (Ω)' },
    ],
    titleFr: 'Erreur communication int. / ext. (équiv. EL 01)',
    summaryFr: 'L’unité intérieure ne communique plus avec l’extérieur (TS20–TS21). Tension DC S–N (ou 2–3 / L2–S) normale : oscille entre valeurs positives et négatives.',
    causesFr: ['Câblage d’interconnexion défectueux ou inversé.', 'Réactance (self) défectueuse (valeur normale ≈ 0 Ω).', 'Carte intérieure ou extérieure défectueuse.'],
    stepsFr: [
      'Couper le courant puis redémarrer après 2 minutes.',
      'Mesurer Vs (DC) entre S (rouge) et N (noir) côté extérieur : ± alterné = OK, toujours + = ext., fixe = int.',
      'Contrôler le câblage et la résistance de la réactance (≈ 0 Ω).',
      'Remplacer la réactance, la carte extérieure ou la carte intérieure selon le test.',
    ],
    partFr: 'Câble communication / réactance / carte ext. ou int.',
    measFr: [
      { label: 'Tension comm. DC (S–N / 2–3)', expectedValue: 'Alterne entre + et −', tool: 'Multimètre (DC V)' },
      { label: 'Résistance réactance', expectedValue: '≈ 0 Ω', tool: 'Multimètre (Ω)' },
    ],
    titleEn: 'Indoor / outdoor communication error (equiv. EL 01)',
    summaryEn: 'Indoor unit cannot communicate with outdoor unit (TS20–TS21). Normal DC voltage between S and N (or 2–3 / L2–S) swings alternately positive and negative.',
    causesEn: ['Broken or miswired interconnect cable.', 'Defective reactor (normal ≈ 0 Ω).', 'Defective indoor or outdoor PCB.'],
    stepsEn: [
      'Power off and restart after 2 minutes.',
      'Measure DC voltage between S (red) and N (black) outdoors: alternating ± is normal; always + points outdoors; fixed value points indoors.',
      'Check interconnect wiring and reactor resistance (≈ 0 Ω).',
      'Replace reactor, outdoor PCB, or indoor PCB accordingly.',
    ],
    partEn: 'Communication cable / reactor / outdoor or indoor PCB',
    measEn: [
      { label: 'Comm. DC voltage (S–N / 2–3)', expectedValue: 'Alternates + and −', tool: 'Multimeter (DC V)' },
      { label: 'Reactor resistance', expectedValue: '≈ 0 Ω', tool: 'Multimeter (Ω)' },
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
    summaryAr: 'لا تتلقى اللوحة إشارة Zero-Crossing لمدة 4 دقائق أو أن زمنها غير طبيعي (TS22). يخص موديلات محرك المروحة AC فقط.',
    causesAr: ['توصيل كهربائي أو مصدر طاقة غير مستقر.', 'تلف اللوحة الرئيسية للوحدة الداخلية.'],
    stepsAr: ['افحص جودة التغذية الكهربائية والتوصيلات على اللوحة.', 'إذا كانت التغذية والتوصيلات سليمة، استبدل اللوحة الرئيسية الداخلية.'],
    partAr: 'التوصيلات الكهربائية / اللوحة الداخلية الرئيسية',
    titleFr: 'Erreur détection passage par zéro (équiv. EH 02)',
    summaryFr: 'Absence de signal zero-crossing pendant 4 min ou intervalle anormal (TS22). Valable uniquement pour moteur ventilateur AC.',
    causesFr: ['Alimentation ou connexions défectueuses.', 'Carte principale intérieure défectueuse.'],
    stepsFr: ['Vérifier les connexions et la tension d’alimentation.', 'Si tout est normal, remplacer la carte principale intérieure.'],
    partFr: 'Connexions / carte principale intérieure',
    titleEn: 'Zero-crossing detection error (equiv. EH 02)',
    summaryEn: 'PCB misses zero-crossing feedback for 4 minutes (TS22). Applies only to AC fan motor models.',
    causesEn: ['Faulty wiring or unstable power supply.', 'Defective indoor main PCB.'],
    stepsEn: ['Check power supply and wiring connections.', 'If normal, replace indoor main PCB.'],
    partEn: 'Power connections / indoor main PCB',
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
    summaryAr: 'انخفاض أو ارتفاع سرعة المروحة الداخلية عن الحد الطبيعي (TS23–TS25). راجع جدول فولتية فيشة مروحة DC (6 أطراف) أو فحص محرك AC.',
    causesAr: ['إعاقة ميكانيكية لدوران التوربينة.', 'فصل أو تلف فيشة/أسلاك المروحة.', 'عطل محرك المروحة أو اللوحة الداخلية.'],
    stepsAr: [
      'افصل الكهرباء وأعد التشغيل بعد دقيقتين.',
      'أدِر المروحة يدوياً للتأكد من سهولة دورانها دون احتكاك.',
      'افحص أسلاك المروحة وقِس جهود الموصل (لمحرك DC 220–240V: Vs 280–380V، Vcc 14–17.5V، Vsp 0–5.6V، FG 14–17.5V).',
      'لمحرك AC: بعد 15 ثانية بسرعة عالية، إن كان جهد Pin1–Pin2 أقل من 100V (220V) أو 50V (115V) استبدل اللوحة.',
    ],
    partAr: 'محرك المروحة الداخلية / اللوحة الداخلية',
    measAr: [
      { label: 'Pin1 الأحمر (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'Pin4 الأبيض (Vcc) / Pin6 الأزرق (FG)', expectedValue: '14 – 17.5 V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'Pin5 الأصفر (Vsp)', expectedValue: '0 – 5.6 V DC', tool: 'ملتيميتر (DC V)' },
    ],
    titleFr: 'Vitesse ventilateur intérieur anormale (équiv. EH 03)',
    summaryFr: 'Vitesse trop lente ou trop rapide pendant une durée définie (TS23–TS25). Contrôler le connecteur 6 broches DC ou la tension AC.',
    causesFr: ['Blocage mécanique de la turbine.', 'Câblage moteur ventilateur débranché.', 'Moteur ventilateur ou carte intérieure défectueux.'],
    stepsFr: [
      'Couper le courant puis redémarrer après 2 minutes.',
      'Faire tourner la turbine à la main pour vérifier l’absence de point dur.',
      'Mesurer les tensions DC (220–240 V : Vs 280–380 V, Vcc/FG 14–17,5 V, Vsp 0–5,6 V).',
      'Moteur AC : après 15 s grande vitesse, < 100 V (220 V) ou < 50 V (115 V) → remplacer la carte.',
    ],
    partFr: 'Moteur ventilateur int. / carte intérieure',
    measFr: [
      { label: 'Pin1 Rouge (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Pin4 Blanc (Vcc) / Pin6 Bleu (FG)', expectedValue: '14 – 17,5 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Pin5 Jaune (Vsp)', expectedValue: '0 – 5,6 V DC', tool: 'Multimètre (DC V)' },
    ],
    titleEn: 'Indoor fan speed out of normal range (equiv. EH 03)',
    summaryEn: 'Indoor fan speed stays too low or too high (TS23–TS25). Check 6-pin DC fan connector voltages or AC motor voltage.',
    causesEn: ['Mechanical fan obstruction.', 'Loose fan motor wiring.', 'Defective fan motor or indoor PCB.'],
    stepsEn: [
      'Power off and restart after 2 minutes.',
      'Rotate fan by hand to verify smooth movement.',
      'Measure DC fan connector voltages (220–240V: Vs 280–380V, Vcc/FG 14–17.5V, Vsp 0–5.6V).',
      'AC motor: after 15s on high, Pin1–Pin2 < 100V (220V) or < 50V (115V) → replace PCB.',
    ],
    partEn: 'Indoor fan motor / indoor PCB',
    measEn: [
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
    titleAr: 'خطأ اتصال بين اللوحة الداخلية ولوحة العرض (يعادل EH 0b)',
    summaryAr: 'اللوحة الداخلية لا تتلقى استجابة من لوحة العرض / الشاشة (TS27 — لبعض الموديلات).',
    causesAr: ['ارتخاء أو انقطاع كابل الربط بين اللوحة الداخلية ولوحة العرض.', 'تلف اللوحة الداخلية الرئيسية أو لوحة العرض.'],
    stepsAr: ['افصل الكهرباء وأعد التشغيل بعد دقيقتين.', 'افحص وأحكم الكابل بين اللوحة الرئيسية ولوحة العرض.', 'إن استمر العطل استبدل اللوحة الداخلية ثم لوحة العرض إن لم يُحل.'],
    partAr: 'كابل العرض / اللوحة الداخلية / لوحة العرض',
    titleFr: 'Erreur communication carte int. / afficheur (équiv. EH 0b)',
    summaryFr: 'La carte principale intérieure ne reçoit aucun retour de la carte afficheur (TS27).',
    causesFr: ['Nappe/câble débranché entre carte et afficheur.', 'Carte intérieure ou afficheur défectueux.'],
    stepsFr: ['Couper le courant puis redémarrer après 2 minutes.', 'Vérifier les connecteurs et le câblage.', 'Remplacer la carte principale intérieure, puis la carte afficheur si nécessaire.'],
    partFr: 'Câble afficheur / carte int. / carte afficheur',
    titleEn: 'Indoor PCB / display communication error (equiv. EH 0b)',
    summaryEn: 'Indoor main PCB receives no feedback from the display board (TS27).',
    causesEn: ['Loose ribbon/cable between PCB and display board.', 'Faulty indoor PCB or display board.'],
    stepsEn: ['Power off and restart after 2 minutes.', 'Inspect and secure wiring connections.', 'Replace indoor main PCB; if issue persists, replace display board.'],
    partEn: 'Display cable / indoor PCB / display board',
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
    summaryAr: 'خلال أول 5 دقائق من عمل الضاغط: إذا لم يبق T2 < Tcool − 1°م لـ4 ثوانٍ وتردد الضاغط > 50Hz لـ3 دقائق، وتكرر ذلك 3 مرات يظهر EC ويتوقف المكيف (TS28).',
    causesAr: ['تسريب ونقص في غاز التبريد.', 'عدم تثبيت حساس T2 بشكل محكم أو تلفه.', 'انسداد في الدائرة أو تلف اللوحة الداخلية.'],
    stepsAr: [
      'افصل الكهرباء وأعد التشغيل بعد دقيقتين وتأكد إن استمر الكود.',
      'ضع يدك أمام مخرج الهواء: إن خرج هواء بارد افحص تثبيت حساس T2، وإن كان محكماً استبدل اللوحة الداخلية.',
      'إن لم يخرج هواء بارد ابحث عن تسريب غاز التبريد وأصلحه ثم أعد الشحن.',
      'إن لم يوجد تسريب، افحص الدائرة بحثاً عن انسداد وأزله.',
    ],
    partAr: 'إصلاح تسريب + شحن / حساس T2 / اللوحة الداخلية',
    measAr: [
      { label: 'شرط التفعيل', expectedValue: 'T2 < Tcool − 1°C (4s) و freq > 50Hz (3m)', tool: 'اللوحة الداخلية' },
      { label: 'عدد التكرارات قبل الفصل', expectedValue: '3 مرات', tool: 'النظام' },
    ],
    titleFr: 'Détection de fuite de fluide (équiv. EL 0C)',
    summaryFr: 'Dans les 5 min après démarrage : si T2 < Tcool − 1 °C (4 s) et fréquence > 50 Hz (3 min) ne sont pas tenus, répété 3 fois → arrêt EC (TS28).',
    causesFr: ['Fuite ou manque de fluide frigorigène.', 'Sonde T2 mal fixée ou défectueuse.', 'Bouchage circuit ou carte intérieure défectueuse.'],
    stepsFr: [
      'Couper le courant puis redémarrer après 2 minutes.',
      'Si de l’air frais souffle : vérifier la fixation de T2 ; si correcte, remplacer la carte intérieure.',
      'Sinon : rechercher les fuites, réparer et recharger.',
      'En l’absence de fuite, vérifier et déboucher le circuit.',
    ],
    partFr: 'Réparation fuite + charge / sonde T2 / carte int.',
    measFr: [
      { label: 'Condition de détection', expectedValue: 'T2 < Tcool − 1 °C (4s) et f > 50 Hz (3m)', tool: 'Régulation' },
      { label: 'Occurrences avant arrêt', expectedValue: '3 fois', tool: 'Système' },
    ],
    titleEn: 'Refrigerant leak detected (equiv. EL 0C)',
    summaryEn: 'Within 5 min of start: if T2 < Tcool − 1°C (4s) and frequency > 50Hz (3m) fail 3 times, EC triggers and stops the unit (TS28).',
    causesEn: ['Refrigerant leak / low charge.', 'Loose or defective T2 sensor.', 'System blockage or faulty indoor PCB.'],
    stepsEn: [
      'Power off and restart after 2 minutes.',
      'Check indoor outlet air: if cool air blows, inspect T2 mounting; if secure, replace indoor PCB.',
      'If no cool air, leak test, repair, and recharge refrigerant.',
      'If no leaks found, check for system blockages and clear them.',
    ],
    partEn: 'Leak repair + recharge / T2 sensor / indoor PCB',
    measEn: [
      { label: 'Detection condition', expectedValue: 'T2 < Tcool − 1°C (4s) & f > 50Hz (3m)', tool: 'Controller' },
      { label: 'Triggers before trip', expectedValue: '3 times', tool: 'System' },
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
    titleAr: 'قطع أو قصر حساس طرد الضاغط TP (يعادل EC 54)',
    summaryAr: 'جهد عينة حساس خط طرد الضاغط TP أقل من 0.06V أو أعلى من 4.94V (TS26).',
    causesAr: ['فصل أو تلف فيشة الحساس TP.', 'تلف حساس TP.', 'تلف اللوحة الخارجية.'],
    stepsAr: ['افحص توصيل الحساس TP باللوحة الخارجية.', 'قِس مقاومة الحساس بالأوم.', 'استبدل الحساس إن كان خارج النطاق، وإلا استبدل اللوحة الخارجية.'],
    partAr: 'حساس طرد الضاغط TP / اللوحة الخارجية',
    measAr: [{ label: 'عتبة جهد العينة (Sampling)', expectedValue: '0.06 V – 4.94 V', tool: 'ملتيميتر (DC V)' }],
    titleFr: 'Sonde refoulement TP coupée ou court-circuit (équiv. EC 54)',
    summaryFr: 'Tension d’échantillonnage de TP < 0,06 V ou > 4,94 V (TS26).',
    causesFr: ['Connecteur TP débranché.', 'Sonde TP défectueuse.', 'Carte extérieure défectueuse.'],
    stepsFr: ['Vérifier la connexion de TP sur la carte extérieure.', 'Mesurer la résistance de la sonde.', 'Remplacer la sonde ou la carte extérieure selon la mesure.'],
    partFr: 'Sonde TP / carte extérieure',
    measFr: [{ label: 'Plage tension d’échantillonnage', expectedValue: '0,06 V – 4,94 V', tool: 'Multimètre (DC V)' }],
    titleEn: 'Discharge temp sensor TP open or short (equiv. EC 54)',
    summaryEn: 'Sampling voltage below 0.06V or above 4.94V (TS26).',
    causesEn: ['Loose TP connector.', 'Defective TP sensor.', 'Faulty outdoor PCB.'],
    stepsEn: ['Check TP connection on outdoor PCB.', 'Measure resistance with multimeter.', 'Replace sensor or outdoor PCB as needed.'],
    partEn: 'TP sensor / outdoor PCB',
    measEn: [{ label: 'Sampling voltage range', expectedValue: '0.06 V – 4.94 V', tool: 'Multimeter (DC V)' }],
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
    summaryAr: 'توقف أو بطء/تسارع غير طبيعي في مروحة الوحدة الخارجية (TS23–TS24).',
    causesAr: ['إعاقة ميكانيكية لريشة المروحة.', 'عطل في توصيل أو محرك مروحة DC.', 'تلف اللوحة الخارجية.'],
    stepsAr: [
      'أدِر ريشة المروحة يدوياً بعد فصل الكهرباء للتأكد من خلوها من عائق.',
      'افحص الأسلاك وقياسات فيشة مروحة DC (220–240V: Vs 280–380V، Vcc/FG 14–17.5V، Vsp 0–5.6V).',
      'لمحرك DC بدون شريحة داخلية: افصل فيشة UVW وقِس المقاومات U-V وU-W وV-W (يجب أن تكون متساوية).',
    ],
    partAr: 'محرك المروحة الخارجية / اللوحة الخارجية',
    measAr: [
      { label: 'مقاومة ملفات مروحة DC (UVW)', expectedValue: 'U-V = U-W = V-W (متساوية)', tool: 'ملتيميتر (Ω)' },
      { label: 'Pin1 الأحمر (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'ملتيميتر (DC V)' },
    ],
    titleFr: 'Vitesse ventilateur extérieur anormale (équiv. EC 07)',
    summaryFr: 'Vitesse du ventilateur extérieur hors plage normale (TS23–TS24).',
    causesFr: ['Blocage mécanique de l’hélice.', 'Connecteur ou moteur ventilateur DC défectueux.', 'Carte extérieure défectueuse.'],
    stepsFr: [
      'Tourner l’hélice à la main hors tension.',
      'Contrôler le câblage et les tensions DC (220–240 V : Vs 280–380 V, Vcc/FG 14–17,5 V, Vsp 0–5,6 V).',
      'Moteur DC UVW : vérifier que les résistances U-V, U-W et V-W sont égales.',
    ],
    partFr: 'Moteur ventilateur ext. / carte extérieure',
    measFr: [
      { label: 'Résistances moteur DC (UVW)', expectedValue: 'U-V = U-W = V-W (égales)', tool: 'Multimètre (Ω)' },
      { label: 'Pin1 Rouge (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'Multimètre (DC V)' },
    ],
    titleEn: 'Outdoor fan speed out of normal range (equiv. EC 07)',
    summaryEn: 'Outdoor fan speed outside normal operating range (TS23–TS24).',
    causesEn: ['Obstructed fan blade.', 'Loose wiring or faulty DC fan motor.', 'Faulty outdoor PCB.'],
    stepsEn: [
      'Rotate fan blade by hand with power off.',
      'Check DC fan connector voltages (220–240V: Vs 280–380V, Vcc/FG 14–17.5V, Vsp 0–5.6V).',
      'UVW DC motor: confirm U-V, U-W, and V-W resistances are equal.',
    ],
    partEn: 'Outdoor fan motor / outdoor PCB',
    measEn: [
      { label: 'DC fan winding (UVW)', expectedValue: 'U-V = U-W = V-W (equal)', tool: 'Multimeter (Ω)' },
      { label: 'Pin1 Red (Vs/Vm) — 220–240V', expectedValue: '280 – 380 V DC', tool: 'Multimeter (DC V)' },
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
    summaryAr: 'إشارة جهد غير طبيعية من وحدة IPM إلى شريحة قيادة الضاغط تؤدي لإيقاف المكيف (TS30).',
    causesAr: ['توصيل خاطئ بين اللوحة والضاغط.', 'تلف وحدة IPM أو اللوحة الخارجية.', 'مشكلة في مروحة أو تهوية الوحدة الخارجية.', 'تلف ملفات الضاغط.'],
    stepsAr: ['افحص توصيلات UVW بين اللوحة والضاغط.', 'افحص وحدة IPM (أو استبدل لوحة IPM / اللوحة الخارجية).', 'تأكد من عمل المروحة الخارجية وسلامة التهوية.', 'قِس مقاومة ملفات الضاغط؛ وإن كانت سليمة استبدل اللوحة الخارجية.'],
    partAr: 'لوحة IPM / اللوحة الخارجية / الضاغط',
    titleFr: 'Défaut IPM ou surintensité IGBT (équiv. PC 00)',
    summaryFr: 'Signal de tension anormal envoyé par le module IPM vers la puce compresseur (TS30).',
    causesFr: ['Câblage compresseur incorrect.', 'Module IPM ou carte extérieure défectueux.', 'Ventilateur/ventilation extérieure défaillants.', 'Compresseur défectueux.'],
    stepsFr: ['Vérifier les câbles entre carte et compresseur.', 'Tester le module IPM.', 'Vérifier le ventilateur extérieur et la ventilation.', 'Mesurer les résistances du compresseur ; si OK, remplacer la carte extérieure.'],
    partFr: 'Module IPM / carte extérieure / compresseur',
    titleEn: 'IPM malfunction or IGBT over-current (equiv. PC 00)',
    summaryEn: 'Abnormal voltage signal from IPM to compressor drive chip shuts down the unit (TS30).',
    causesEn: ['Bad PCB-to-compressor wiring.', 'Failed IPM module or outdoor PCB.', 'Outdoor fan or airflow fault.', 'Damaged compressor.'],
    stepsEn: ['Check wiring between PCB and compressor.', 'Check IPM module.', 'Verify outdoor fan and ventilation.', 'Measure compressor resistances; if normal, replace outdoor PCB.'],
    partEn: 'IPM board / outdoor PCB / compressor',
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
    summaryAr: 'زيادة أو هبوط غير طبيعي في جهد ناقل DC بين P وN (TS31): في الاستعداد 310V / 340V / 380V DC، وأثناء البدء 220V–400V DC.',
    causesAr: ['عدم استقرار مصدر التغذية.', 'ارتخاء أو تلف أسلاك التغذية.', 'تلف لوحة IPM أو الرياكتور أو اللوحة الخارجية.'],
    stepsAr: ['افحص جهد التغذية الرئيسي والأسلاك.', 'قِس جهد DC بين P وN: في الاستعداد ≈ 310V/340V/380V، وأثناء البدء 220–400V DC (وإن لم يتحقق استبدل لوحة IPM).', 'افحص الرياكتور ثم اللوحة الخارجية إن لزم.'],
    partAr: 'لوحة IPM / الرياكتور / اللوحة الخارجية',
    measAr: [
      { label: 'جهد DC بين P وN (استعداد)', expectedValue: '310V / 340V / 380V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'جهد DC بين P وN (بدء التشغيل)', expectedValue: '220 – 400 V DC', tool: 'ملتيميتر (DC V)' },
      { label: 'التفريغ الآمن قبل اللمس', expectedValue: '< 36 V DC', tool: 'ملتيميتر (DC V)' },
    ],
    titleFr: 'Protection surtension ou sous-tension (équiv. PC 01)',
    summaryFr: 'Tension bus DC anormale entre P et N (TS31) : veille ≈ 310/340/380 V DC, démarrage 220–400 V DC.',
    causesFr: ['Alimentation secteur instable.', 'Faux contact sur les fils d’alimentation.', 'Module IPM, réactance ou carte extérieure défectueux.'],
    stepsFr: ['Contrôler l’alimentation secteur et le câblage.', 'Mesurer DC entre P et N (veille ≈ 310/340/380 V ; démarrage 220–400 V).', 'Si hors plage, remplacer IPM ; sinon vérifier réactance et carte extérieure.'],
    partFr: 'Module IPM / réactance / carte extérieure',
    measFr: [
      { label: 'Bus DC P–N (veille)', expectedValue: '310 / 340 / 380 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Bus DC P–N (démarrage)', expectedValue: '220 – 400 V DC', tool: 'Multimètre (DC V)' },
      { label: 'Décharge de sécurité', expectedValue: '< 36 V DC', tool: 'Multimètre (DC V)' },
    ],
    titleEn: 'Over voltage or low voltage protection (equiv. PC 01)',
    summaryEn: 'Abnormal voltage between P and N (TS31): standby ≈ 310/340/380V DC, startup 220–400V DC.',
    causesEn: ['Unstable supply voltage.', 'Loose power wires.', 'Failed IPM module, reactor, or outdoor PCB.'],
    stepsEn: ['Check power supply and wiring.', 'Measure P–N DC voltage (standby ≈ 310/340/380V; startup 220–400V).', 'Replace IPM if out of range; otherwise inspect reactor and outdoor PCB.'],
    partEn: 'IPM board / reactor / outdoor PCB',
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
    summaryAr: 'اكتشاف خلل في دائرة قيادة ضاغط الإنفرتر (اتصال، جهد، أو سرعة دوران) — (TS34).',
    causesAr: ['توصيل خاطئ بين اللوحة والضاغط.', 'تلف وحدة IPM أو اللوحة الخارجية.', 'مشكلة في المروحة الخارجية أو التهوية.', 'تلف ملفات الضاغط.'],
    stepsAr: ['افحص توصيلات UVW بين اللوحة والضاغط.', 'افحص وحدة IPM واستبدلها أو استبدل اللوحة الخارجية عند التلف.', 'تحقق من المروحة الخارجية والتهوية.', 'قِس مقاومة ملفات الضاغط؛ وإن كانت طبيعية استبدل اللوحة الخارجية.'],
    partAr: 'لوحة IPM / الضاغط / اللوحة الخارجية',
    titleFr: 'Erreur commande compresseur Inverter (équiv. PC 04)',
    summaryFr: 'Anomalie du circuit d’entraînement du compresseur Inverter (comm., tension, rotation) — (TS34).',
    causesFr: ['Câblage PCB–compresseur défectueux.', 'Module IPM ou carte extérieure défectueux.', 'Ventilateur/ventilation extérieure défaillants.', 'Compresseur endommagé.'],
    stepsFr: ['Vérifier le câblage entre carte et compresseur.', 'Tester le module IPM.', 'Contrôler le ventilateur et la ventilation extérieure.', 'Mesurer les enroulements du compresseur ; si OK, remplacer la carte extérieure.'],
    partFr: 'Module IPM / compresseur / carte extérieure',
    titleEn: 'Inverter compressor drive error (equiv. PC 04)',
    summaryEn: 'Abnormal inverter compressor drive condition (comm., voltage, or speed) — (TS34).',
    causesEn: ['Bad PCB-to-compressor wiring.', 'Defective IPM or outdoor PCB.', 'Outdoor fan or ventilation issue.', 'Faulty compressor.'],
    stepsEn: ['Check wiring between PCB and compressor.', 'Test IPM module.', 'Verify outdoor fan and ventilation.', 'Measure compressor resistance; if normal, replace outdoor PCB.'],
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
