import type {
  AcComponentId,
  ErrorCode,
  FaultCategory,
  MeasurementCheck,
  SeverityLevel,
} from '../types';

export interface HisenseLocaleEntry {
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

export type LedToken = 'ON' | 'FLASH' | 'OFF' | '—';

export interface HisenseOutdoorLedRow {
  descFr: string;
  descAr: string;
  descEn: string;
  led1: LedToken;
  led2: LedToken;
  led3: LedToken;
  flashPeriod: '1s' | '2s' | '—';
  causesFr: string;
  causesAr: string;
  causesEn: string;
}

export interface HisenseFreqLimitRow {
  no: number;
  led1: LedToken;
  led2: LedToken;
  led3: LedToken;
  fr: string;
  ar: string;
  en: string;
}

export interface HisenseIndoorLedRow {
  code: string;
  led4: [LedToken, LedToken, LedToken, LedToken]; // Running, Timer, Sleep, Power
  led3: [LedToken, LedToken, LedToken]; // Sleep, Timer, Running
  fr: string;
  ar: string;
  en: string;
}

export interface HisenseSensorPoint {
  tempC: number;
  resKohm: string;
  voltV: string;
}

export interface HisenseFanPinRow {
  pin: string;
  colorFr: string;
  colorAr: string;
  colorEn: string;
  signal: string;
  voltage: string;
}

export interface HisenseModelSpecRow {
  model: string;
  refrigerant: string;
  chargeG: string;
  addGPerM: string;
  pipes: string;
  compressor: string;
  pcbIn: string;
  pcbOut: string;
}

export const HISENSE_MODEL_SPECS: HisenseModelSpecRow[] = [
  { model: 'AS-07UR4SYDDB15', refrigerant: 'R410A', chargeG: '480 g', addGPerM: '20 g/m', pipes: '1/4" – 3/8"', compressor: 'LG GS089MBB', pcbIn: '1550982', pcbOut: 'OU-PCB-SYD/SVE' },
  { model: 'AS-09UR4SYDDB15', refrigerant: 'R410A', chargeG: '540 g', addGPerM: '20 g/m', pipes: '1/4" – 3/8"', compressor: 'LG GS089MBB', pcbIn: '1550982', pcbOut: 'OU-PCB-SYD/SVE' },
  { model: 'AS-11UR4SYDDB15', refrigerant: 'R410A', chargeG: '640 g', addGPerM: '20 g/m', pipes: '1/4" – 3/8"', compressor: 'LG GS089MBB', pcbIn: '1550982', pcbOut: 'OU-PCB-SYD/SVE' },
  { model: 'AS-13UR4SVDDB15', refrigerant: 'R410A', chargeG: '670 g', addGPerM: '20 g/m', pipes: '1/4" – 3/8"', compressor: 'GMCC ASK89D53UEZ1', pcbIn: '1550982', pcbOut: 'OU-PCB-SYD/SVE' },
  { model: 'AS-18UR4SUADB5', refrigerant: 'R410A', chargeG: '1340 g', addGPerM: '20 g/m', pipes: '1/4" – 1/2"', compressor: 'GMCC ATN150D42UFZ', pcbIn: '1550982', pcbOut: '1888290 + 1570567' },
  { model: 'AS-24UR4SFBDB5', refrigerant: 'R410A', chargeG: '1700 g', addGPerM: '30 g/m', pipes: '3/8" – 5/8"', compressor: 'HIGHLY ATL232SDNC9DU1L', pcbIn: '1564090', pcbOut: 'Driver + 1570567' },
];

/** R(0)=15kΩ, B(0/100)=3450, pull-down resistor 5.1K — Indoor Room / Indoor Coil / Outdoor Coil / Outdoor Ambient (pp.41–42) */
export const HISENSE_SENSOR_15K_CURVE: HisenseSensorPoint[] = [
  { tempC: -20, resKohm: '38.757', voltV: '0.581' },
  { tempC: -15, resKohm: '30.196', voltV: '0.722' },
  { tempC: -10, resKohm: '23.727', voltV: '0.885' },
  { tempC: -5, resKohm: '18.794', voltV: '1.067' },
  { tempC: 0, resKohm: '15.000', voltV: '1.269' },
  { tempC: 5, resKohm: '12.058', voltV: '1.486' },
  { tempC: 10, resKohm: '9.760', voltV: '1.716' },
  { tempC: 15, resKohm: '7.951', voltV: '1.954' },
  { tempC: 20, resKohm: '6.516', voltV: '2.195' },
  { tempC: 25, resKohm: '5.372', voltV: '2.435' },
  { tempC: 30, resKohm: '4.453', voltV: '2.669' },
  { tempC: 35, resKohm: '3.711', voltV: '2.894' },
  { tempC: 40, resKohm: '3.108', voltV: '3.107' },
  { tempC: 45, resKohm: '2.615', voltV: '3.305' },
  { tempC: 50, resKohm: '2.211', voltV: '3.488' },
  { tempC: 55, resKohm: '1.877', voltV: '3.655' },
  { tempC: 60, resKohm: '1.600', voltV: '3.806' },
  { tempC: 65, resKohm: '1.370', voltV: '3.941' },
  { tempC: 70, resKohm: '1.177', voltV: '4.062' },
  { tempC: 75, resKohm: '1.015', voltV: '4.170' },
  { tempC: 80, resKohm: '0.878', voltV: '4.266' },
];

/** R(0)=187.25kΩ, B(0/100)=3979, pull-down resistor 6.8K — Outdoor Compressor Discharge Sensor (pp.43–44) */
export const HISENSE_SENSOR_187K_CURVE: HisenseSensorPoint[] = [
  { tempC: -20, resKohm: '542.867', voltV: '0.062' },
  { tempC: -15, resKohm: '410.115', voltV: '0.082' },
  { tempC: -10, resKohm: '312.904', voltV: '0.106' },
  { tempC: -5, resKohm: '240.982', voltV: '0.137' },
  { tempC: 0, resKohm: '187.250', voltV: '0.175' },
  { tempC: 5, resKohm: '145.685', voltV: '0.222' },
  { tempC: 10, resKohm: '114.315', voltV: '0.281' },
  { tempC: 15, resKohm: '90.427', voltV: '0.350' },
  { tempC: 20, resKohm: '72.082', voltV: '0.431' },
  { tempC: 25, resKohm: '57.880', voltV: '0.526' },
  { tempC: 30, resKohm: '46.492', voltV: '0.638' },
  { tempC: 35, resKohm: '37.609', voltV: '0.766' },
  { tempC: 40, resKohm: '30.628', voltV: '0.908' },
  { tempC: 45, resKohm: '25.103', voltV: '1.066' },
  { tempC: 50, resKohm: '20.701', voltV: '1.236' },
  { tempC: 55, resKohm: '17.065', voltV: '1.425' },
  { tempC: 60, resKohm: '14.151', voltV: '1.623' },
  { tempC: 65, resKohm: '11.802', voltV: '1.828' },
  { tempC: 70, resKohm: '9.896', voltV: '2.036' },
  { tempC: 75, resKohm: '8.341', voltV: '2.246' },
  { tempC: 80, resKohm: '7.065', voltV: '2.452' },
  { tempC: 85, resKohm: '6.017', voltV: '2.653' },
  { tempC: 90, resKohm: '5.144', voltV: '2.847' },
  { tempC: 95, resKohm: '4.417', voltV: '3.031' },
  { tempC: 100, resKohm: '3.776', voltV: '3.215' },
  { tempC: 105, resKohm: '3.317', voltV: '3.361' },
  { tempC: 110, resKohm: '2.899', voltV: '3.506' },
  { tempC: 115, resKohm: '2.542', voltV: '3.639' },
  { tempC: 120, resKohm: '2.237', voltV: '3.762' },
];

export const HISENSE_INDOOR_DC_FAN: HisenseFanPinRow[] = [
  { pin: '1', colorFr: 'Rouge', colorAr: 'أحمر', colorEn: 'Red', signal: 'Vm', voltage: '+310 V DC' },
  { pin: '2', colorFr: '—', colorAr: '—', colorEn: '—', signal: '—', voltage: '—' },
  { pin: '3', colorFr: '—', colorAr: '—', colorEn: '—', signal: '—', voltage: '—' },
  { pin: '4', colorFr: 'Noir', colorAr: 'أسود', colorEn: 'Black', signal: 'GND', voltage: '0 V' },
  { pin: '5', colorFr: 'Blanc', colorAr: 'أبيض', colorEn: 'White', signal: 'Vcc', voltage: '+15 V DC' },
  { pin: '6', colorFr: 'Bleu', colorAr: 'أزرق', colorEn: 'Blue', signal: 'FG', voltage: 'Pulse' },
  { pin: '7', colorFr: 'Jaune', colorAr: 'أصفر', colorEn: 'Yellow', signal: 'Vsp', voltage: '0 – 6.5 V DC' },
];

export const HISENSE_OUTDOOR_DC_FAN: HisenseFanPinRow[] = [
  { pin: '1', colorFr: 'Bleu', colorAr: 'أزرق', colorEn: 'Blue', signal: 'FG', voltage: 'Pulse' },
  { pin: '2', colorFr: 'Jaune', colorAr: 'أصفر', colorEn: 'Yellow', signal: 'Vsp', voltage: '0 – 6.5 V DC' },
  { pin: '3', colorFr: 'Blanc', colorAr: 'أبيض', colorEn: 'White', signal: 'Vcc', voltage: '+15 V DC' },
  { pin: '4', colorFr: 'Noir', colorAr: 'أسود', colorEn: 'Black', signal: 'GND', voltage: '0 V' },
  { pin: '5', colorFr: '—', colorAr: '—', colorEn: '—', signal: '—', voltage: '—' },
  { pin: '6', colorFr: 'Rouge', colorAr: 'أحمر', colorEn: 'Red', signal: 'Vm', voltage: '+310 V DC' },
];

/** Outdoor PCB 3-LED fault table (pp.46–48) */
export const HISENSE_OUTDOOR_LED_TABLE: HisenseOutdoorLedRow[] = [
  { descFr: 'Normal', descAr: 'حالة طبيعية', descEn: 'Normal', led1: 'OFF', led2: 'OFF', led3: 'OFF', flashPeriod: '—', causesFr: '—', causesAr: '—', causesEn: '—' },
  { descFr: 'Sonde batterie extérieure (condenseur)', descAr: 'عطل حساس ملف المكثف الخارجي', descEn: 'Outdoor coil temperature sensor in trouble', led1: 'ON', led2: 'OFF', led3: 'ON', flashPeriod: '1s', causesFr: 'Connecteur desserré, sonde défectueuse ou carte extérieure HS', causesAr: 'ارتخاء التوصيل، تلف الحساس أو عطل اللوحة الخارجية', causesEn: 'Sensor loose, sensor failure, or outdoor PCB failure' },
  { descFr: 'Sonde refoulement compresseur', descAr: 'عطل حساس طرد الضاغط', descEn: 'Compressor exhaust temperature sensor in trouble', led1: 'ON', led2: 'OFF', led3: 'OFF', flashPeriod: '1s', causesFr: 'Connecteur desserré, sonde défectueuse ou carte extérieure HS', causesAr: 'ارتخاء التوصيل، تلف الحساس أو عطل اللوحة الخارجية', causesEn: 'Sensor loose, sensor failure, or outdoor PCB failure' },
  { descFr: 'Défaut communication unité int./ext.', descAr: 'فشل اتصال بين الوحدة الداخلية والخارجية', descEn: 'Communication failure between indoor and outdoor unit', led1: 'OFF', led2: 'OFF', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Câble com. desserré/HS, carte filtre, carte UI, PFC, alim. ou UE', causesAr: 'كابل الاتصال، لوحة الفلتر، اللوحة الداخلية، PFC أو الخارجية', causesEn: 'Comm cable, filter board, indoor PCB, PFC, power or outdoor PCB' },
  { descFr: 'Protection surcharge de courant', descAr: 'حماية زيادة حمل التيار', descEn: 'Current overload protection', led1: 'ON', led2: 'FLASH', led3: 'OFF', flashPeriod: '1s', causesFr: 'Ventilateur anormal, condenseur/évaporateur sale, obstruction flux d’air', causesAr: 'مروحة غير طبيعية، اتساخ المكثف/المبخر، إعاقة الهواء', causesEn: 'Abnormal fan, dirty condenser/evaporator, abnormal airflow' },
  { descFr: 'Protection courant maximum', descAr: 'حماية التيار الأقصى', descEn: 'Maximum current protection', led1: 'ON', led2: 'FLASH', led3: 'ON', flashPeriod: '1s', causesFr: 'Court-circuit carte ext., carte driver ou autre composant', causesAr: 'قصر في اللوحة الخارجية أو لوحة القيادة أو مكون آخر', causesEn: 'Outdoor PCB, drive board, or component short circuit' },
  { descFr: 'Communication carte ext. / driver', descAr: 'خطأ اتصال بين اللوحة الخارجية ولوحة القيادة', descEn: 'Communication trouble between outdoor unit and driver', led1: 'OFF', led2: 'ON', led3: 'ON', flashPeriod: '1s', causesFr: 'Fils desserrés, carte extérieure ou driver HS', causesAr: 'ارتخاء الأسلاك أو تلف اللوحة الخارجية أو لوحة القيادة', causesEn: 'Loose wires, outdoor PCB or drive board failure' },
  { descFr: 'Défaut EEPROM extérieure', descAr: 'عطل ذاكرة EEPROM الخارجية', descEn: 'Outdoor EEPROM in trouble', led1: 'ON', led2: 'ON', led3: 'ON', flashPeriod: '1s', causesFr: 'Puce EEPROM desserrée, inversée ou défectueuse', causesAr: 'شريحة EEPROM مرتخية أو مركبة بالعكس أو تالفة', causesEn: 'EEPROM loose, reversed, or failed' },
  { descFr: 'Protection haute temp. refoulement', descAr: 'حماية ارتفاع حرارة طرد الضاغط', descEn: 'Compressor exhaust temp. too high protection', led1: 'OFF', led2: 'FLASH', led3: 'ON', flashPeriod: '1s', causesFr: 'Sonde refoulement HS ou manque de réfrigérant', causesAr: 'تلف حساس الطرد أو نقص غاز التبريد', causesEn: 'Exhaust sensor failure or insufficient refrigerant' },
  { descFr: 'Sonde température ambiante extérieure', descAr: 'عطل حساس حرارة الجو الخارجي', descEn: 'Outdoor ambient temperature sensor in trouble', led1: 'ON', led2: 'ON', led3: 'OFF', flashPeriod: '1s', causesFr: 'Connecteur desserré, sonde HS ou carte extérieure HS', causesAr: 'ارتخاء التوصيل، تلف الحساس أو اللوحة الخارجية', causesEn: 'Sensor loose, sensor failure, or outdoor PCB failure' },
  { descFr: 'Protection haute temp. coque compresseur', descAr: 'حماية ارتفاع حرارة جسم الضاغط', descEn: 'Compressor shell temp. too high protection', led1: 'OFF', led2: 'ON', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Sonde refoulement desserrée ou manque de réfrigérant', causesAr: 'ارتخاء حساس الطرد أو نقص غاز التبريد', causesEn: 'Exhaust sensor loose or insufficient refrigerant' },
  { descFr: 'Protection antigel (froid) / surcharge UI (chaud)', descAr: 'حماية تجمد المبخر (تبريد) أو حمل زائد داخلية (تدفئة)', descEn: 'Anti-freeze (cooling) / indoor overload (heating)', led1: 'OFF', led2: 'FLASH', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Sonde batterie int. desserrée/HS, carte UI ou circuit frigo anormal', causesAr: 'حساس المبخر، اللوحة الداخلية أو خلل بدائرة التبريد', causesEn: 'Indoor coil sensor, indoor PCB, or abnormal refrigerant system' },
  { descFr: 'Défaut commande compresseur', descAr: 'عطل قيادة الضاغط', descEn: 'Compressor drive in trouble', led1: 'FLASH', led2: 'OFF', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Carte driver, compresseur ou carte extérieure HS', causesAr: 'لوحة القيادة، الضاغط أو اللوحة الخارجية', causesEn: 'Drive board, compressor, or outdoor PCB failure' },
  { descFr: 'Blocage rotor ventilateur extérieur', descAr: 'حماية انحصار مروحة الوحدة الخارجية', descEn: 'Outdoor fan motor locked rotor protection', led1: 'FLASH', led2: 'FLASH', led3: 'ON', flashPeriod: '1s', causesFr: 'Connecteur desserré, hélice bloquée, moteur ou carte ext. HS', causesAr: 'ارتخاء توصيل المروحة، عائق ميكانيكي، تلف الموتور أو اللوحة', causesEn: 'Loose connection, blocked fan, fan motor or outdoor PCB failure' },
  { descFr: 'Protection surcharge batterie ext. (froid)', descAr: 'حماية زيادة حمل ملف المكثف (تبريد)', descEn: 'Outdoor coil anti-overload protection (cooling)', led1: 'OFF', led2: 'ON', led3: 'OFF', flashPeriod: '1s', causesFr: 'Excès gaz, ventilateur/hélice HS, condenseur sale, flux d’air anormal', causesAr: 'زيادة غاز، عطل المروحة، اتساخ المكثف أو خلل تدفق الهواء', causesEn: 'Overcharge, fan failure, dirty condenser, abnormal airflow' },
  { descFr: 'Protection module IPM', descAr: 'حماية موديول IPM', descEn: 'IPM module protection', led1: 'OFF', led2: 'FLASH', led3: 'OFF', flashPeriod: '1s', causesFr: 'Carte IPM, hélice/moteur ext. bloqué/HS, condenseur sale, installation', causesAr: 'لوحة IPM، المروحة الخارجية، اتساخ المكثف أو تركيب غير مطابق', causesEn: 'IPM board, outdoor fan, dirty condenser, non-standard installation' },
  { descFr: 'Protection PFC', descAr: 'حماية دائرة PFC', descEn: 'PFC protection', led1: 'FLASH', led2: 'OFF', led3: 'OFF', flashPeriod: '1s', causesFr: 'Module PFC ou carte driver HS', causesAr: 'تلف PFC أو لوحة القيادة الخارجية', causesEn: 'PFC failure or outdoor drive board failure' },
  { descFr: 'Préchauffage compresseur (normal)', descAr: 'عملية تسخين مسبق للضاغط (طبيعي)', descEn: 'Compressor pre-heating process', led1: 'FLASH', led2: 'ON', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Mode normal par temps froid', causesAr: 'وضع طبيعي في الطقس البارد', causesEn: 'Normal mode in cold weather' },
  { descFr: 'Incompatibilité puce carte extérieure', descAr: 'عطل شريحة اللوحة الخارجية (عدم توافق)', descEn: 'Chip in outdoor board in trouble', led1: 'ON', led2: 'OFF', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Mauvaise carte driver ou mauvais compresseur installé', causesAr: 'استخدام لوحة قيادة أو ضاغط غير مناسب', causesEn: 'Wrong drive board or wrong compressor' },
  { descFr: 'Protection surtension / sous-tension AC', descAr: 'حماية ارتفاع أو انخفاض جهد AC', descEn: 'AC voltage higher or lower protection', led1: 'ON', led2: 'ON', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Tension réseau ou tension interne hors plage', causesAr: 'جهد التغذية أو الجهد الداخلي خارج النطاق الطبيعي', causesEn: 'Supply or internal voltage out of range' },
  { descFr: 'Échec démarrage compresseur DC', descAr: 'فشل بدء تشغيل ضاغط DC', descEn: 'DC compressor start failure', led1: 'FLASH', led2: 'FLASH', led3: 'OFF', flashPeriod: '1s', causesFr: 'Carte driver ou compresseur HS', causesAr: 'تلف لوحة القيادة الخارجية أو الضاغط', causesEn: 'Outdoor drive board or compressor failure' },
  { descFr: 'Température ambiante ext. trop basse', descAr: 'حماية انخفاض شديد لحرارة الجو الخارجي', descEn: 'Outdoor ambient temp. too low protection', led1: 'ON', led2: 'FLASH', led3: 'FLASH', flashPeriod: '1s', causesFr: 'Température extérieure trop basse', causesAr: 'درجة الحرارة الخارجية منخفضة جداً', causesEn: 'Outdoor ambient temperature too low' },
  { descFr: 'Surchauffe radiateur extérieur', descAr: 'حماية فرط حرارة المشتت الخارجي', descEn: 'Protection against overheated outdoor radiator', led1: 'FLASH', led2: 'OFF', led3: 'OFF', flashPeriod: '2s', causesFr: 'Sonde radiateur ou circuit détection carte HS', causesAr: 'عطل حساس المشتت أو دائرة الكشف باللوحة', causesEn: 'Radiator sensor or detection circuit failure' },
  { descFr: 'Haute pression système excessive', descAr: 'حماية الضغط العالي المفرط للنظام', descEn: 'Protection against too high system pressure', led1: 'FLASH', led2: 'FLASH', led3: 'OFF', flashPeriod: '2s', causesFr: 'Pressostat HS, circuit détection HS ou pression réelle > limite', causesAr: 'تلف مفتاح الضغط أو دائرة الكشف أو تجاوز الضغط للحد', causesEn: 'Pressure switch, detection circuit, or pressure over limit' },
];

/** Compressor frequency limitation LEDs when compressor is running (pp.48–49, cycle 1s) */
export const HISENSE_FREQ_LIMIT_TABLE: HisenseFreqLimitRow[] = [
  { no: 1, led1: 'FLASH', led2: 'FLASH', led3: 'FLASH', fr: 'Variation de fréquence normale, aucune limitation', ar: 'ارتفاع وانخفاض طبيعي للتردد، بدون تحديد', en: 'Normal frequency rising and decreasing, no limitation' },
  { no: 2, led1: 'OFF', led2: 'OFF', led3: 'ON', fr: 'Baisse / blocage fréquence par surintensité', ar: 'خفض أو منع رفع التردد بسبب زيادة التيار', en: 'Frequency limit caused by over-current' },
  { no: 3, led1: 'OFF', led2: 'ON', led3: 'ON', fr: 'Baisse / blocage fréquence (antigel froid / surcharge chaud)', ar: 'خفض أو منع رفع التردد (تجمد تبريد / حمل زائد تدفئة)', en: 'Frequency limit (anti-freeze cooling / anti-overload heating)' },
  { no: 4, led1: 'ON', led2: 'OFF', led3: 'ON', fr: 'Baisse / blocage fréquence par haute temp. refoulement', ar: 'خفض أو منع رفع التردد بسبب ارتفاع حرارة الطرد', en: 'Frequency limit caused by too high discharge temperature' },
  { no: 5, led1: '—', led2: '—', led3: '—', fr: 'Limite fréquence max par tension secteur trop basse', ar: 'تحديد التردد الأقصى بسبب انخفاض جهد التغذية', en: 'Max frequency limit caused by too low power voltage' },
  { no: 6, led1: 'ON', led2: 'ON', led3: 'ON', fr: 'Marche à fréquence fixe (test capacité / forcé)', ar: 'تشغيل بتردد ثابت (فحص القدرة أو تشغيل إجباري)', en: 'Operation at fixed frequency (test / compulsory)' },
  { no: 7, led1: 'FLASH', led2: 'OFF', led3: 'OFF', fr: 'Baisse fréquence protection surcharge ext. (puissance, couple, sous-tension DC)', ar: 'خفض التردد لحماية الوحدة الخارجية (قدرة / عزم / انخفاض DC)', en: 'Frequency decrease for outdoor overload (overpower, torque, DC under-voltage)' },
  { no: 8, led1: 'ON', led2: 'OFF', led3: 'OFF', fr: 'Baisse fréquence par défaut communication int./ext.', ar: 'خفض التردد بسبب خطأ اتصال داخلية/خارجية', en: 'Frequency decrease caused by indoor/outdoor comm fault' },
  { no: 9, led1: 'OFF', led2: 'ON', led3: 'FLASH', fr: 'Baisse / blocage fréquence surcharge condenseur ext.', ar: 'خفض أو منع رفع التردد لحماية ملف المكثف الخارجي', en: 'Frequency limit for outdoor coil overload' },
  { no: 10, led1: 'OFF', led2: 'ON', led3: 'OFF', fr: 'Baisse / blocage fréquence mode économie d’énergie', ar: 'خفض أو منع رفع التردد لتوفير الطاقة', en: 'Frequency limit for power-saving' },
];

/** Complete indoor diagnostic inquiry table (4-LED & 3-LED panels, pp.49–56) */
export const HISENSE_INDOOR_LED_TABLE: HisenseIndoorLedRow[] = [
  { code: 'EA', led4: ['—', '—', '—', '—'], led3: ['—', '—', '—'], fr: 'Défaut communication carte afficheur / carte intérieure', ar: 'خطأ اتصال بين لوحة العرض ولوحة التحكم الداخلية', en: 'Display board / indoor control board communication error' },
  { code: '0', led4: ['—', '—', '—', '—'], led3: ['—', '—', '—'], fr: 'Normal', ar: 'طبيعي', en: 'Normal' },
  { code: '1', led4: ['OFF', 'FLASH', 'OFF', 'OFF'], led3: ['FLASH', 'ON', 'ON'], fr: 'Défaut sonde batterie extérieure (condenseur)', ar: 'عطل حساس ملف المكثف الخارجي', en: 'Outdoor coil temperature sensor failure' },
  { code: '2', led4: ['OFF', 'FLASH', 'ON', 'OFF'], led3: ['FLASH', 'ON', 'OFF'], fr: 'Défaut sonde refoulement compresseur', ar: 'عطل حساس طرد الضاغط', en: 'Compressor exhaust temperature sensor trouble' },
  { code: '5', led4: ['ON', 'FLASH', 'OFF', 'OFF'], led3: ['ON', 'FLASH', 'OFF'], fr: 'Protection module IPM', ar: 'حماية موديول IPM', en: 'IPM module protection' },
  { code: '6', led4: ['ON', 'FLASH', 'OFF', 'ON'], led3: ['OFF', 'FLASH', 'OFF'], fr: 'Protection surtension / sous-tension AC', ar: 'حماية ارتفاع أو انخفاض جهد AC', en: 'AC voltage higher or lower protection' },
  { code: '7', led4: ['ON', 'FLASH', 'ON', 'OFF'], led3: ['ON', 'ON', 'OFF'], fr: 'Défaut communication int./ext.', ar: 'فشل اتصال بين الوحدة الداخلية والخارجية', en: 'Indoor / outdoor communication failure' },
  { code: '8', led4: ['ON', 'FLASH', 'ON', 'ON'], led3: ['—', '—', '—'], fr: 'Protection surcharge de courant', ar: 'حماية زيادة حمل التيار', en: 'Current overload protection' },
  { code: '9', led4: ['OFF', 'OFF', 'FLASH', 'OFF'], led3: ['—', '—', '—'], fr: 'Protection courant maximum', ar: 'حماية التيار الأقصى', en: 'Maximum current protection' },
  { code: '10', led4: ['OFF', 'OFF', 'FLASH', 'ON'], led3: ['ON', 'OFF', 'OFF'], fr: 'Communication carte ext. / driver', ar: 'خطأ اتصال بين اللوحة الخارجية ولوحة القيادة', en: 'Outdoor board / driver communication trouble' },
  { code: '11', led4: ['OFF', 'ON', 'FLASH', 'OFF'], led3: ['FLASH', 'OFF', 'OFF'], fr: 'Défaut EEPROM extérieure', ar: 'عطل ذاكرة EEPROM الخارجية', en: 'Outdoor EEPROM trouble' },
  { code: '12', led4: ['OFF', 'ON', 'FLASH', 'ON'], led3: ['—', '—', '—'], fr: 'Température ambiante ext. trop basse', ar: 'حماية انخفاض شديد لحرارة الجو الخارجي', en: 'Outdoor ambient temperature too low protection' },
  { code: '13', led4: ['ON', 'OFF', 'FLASH', 'OFF'], led3: ['FLASH', 'OFF', 'ON'], fr: 'Haute température refoulement compresseur', ar: 'حماية ارتفاع حرارة طرد الضاغط', en: 'Compressor exhaust temp. too high protection' },
  { code: '14', led4: ['ON', 'OFF', 'FLASH', 'ON'], led3: ['ON', 'ON', 'FLASH'], fr: 'Défaut sonde ambiante extérieure', ar: 'عطل حساس حرارة الجو الخارجي', en: 'Outdoor ambient temperature sensor trouble' },
  { code: '15', led4: ['ON', 'ON', 'FLASH', 'OFF'], led3: ['OFF', 'FLASH', 'ON'], fr: 'Haute température coque compresseur', ar: 'حماية ارتفاع حرارة جسم الضاغط', en: 'Compressor shell temp. too high protection' },
  { code: '16', led4: ['—', '—', '—', '—'], led3: ['ON', 'OFF', 'ON'], fr: 'Antigel (froid) / surcharge UI (chaud)', ar: 'حماية تجمد (تبريد) / حمل زائد داخلية (تدفئة)', en: 'Anti-freeze (cooling) / indoor overload (heating)' },
  { code: '17', led4: ['—', '—', '—', '—'], led3: ['OFF', 'ON', 'OFF'], fr: 'Protection PFC', ar: 'حماية دائرة PFC', en: 'PFC protection' },
  { code: '18', led4: ['—', '—', '—', '—'], led3: ['OFF', 'ON', 'ON'], fr: 'Échec démarrage compresseur DC', ar: 'فشل بدء تشغيل ضاغط DC', en: 'DC compressor start failure' },
  { code: '19', led4: ['OFF', 'OFF', 'OFF', 'FLASH'], led3: ['OFF', 'ON', 'FLASH'], fr: 'Défaut commande compresseur', ar: 'عطل قيادة الضاغط', en: 'Compressor drive trouble' },
  { code: '20', led4: ['ON', 'OFF', 'OFF', 'FLASH'], led3: ['ON', 'OFF', 'FLASH'], fr: 'Blocage rotor ventilateur extérieur', ar: 'حماية انحصار مروحة الوحدة الخارجية', en: 'Outdoor fan motor locked rotor protection' },
  { code: '21', led4: ['—', '—', '—', '—'], led3: ['OFF', 'OFF', 'FLASH'], fr: 'Surcharge batterie ext. (froid)', ar: 'حماية زيادة حمل ملف المكثف (تبريد)', en: 'Outdoor coil anti-overload (cooling)' },
  { code: '22', led4: ['—', '—', '—', '—'], led3: ['—', '—', '—'], fr: 'Préchauffage compresseur (normal)', ar: 'عملية تسخين مسبق للضاغط (طبيعي)', en: 'Compressor pre-heating process' },
  { code: '24', led4: ['—', '—', '—', '—'], led3: ['—', '—', '—'], fr: 'Puce carte extérieure incompatible', ar: 'عطل شريحة اللوحة الخارجية', en: 'Chip in outdoor board trouble' },
  { code: '26', led4: ['—', '—', '—', '—'], led3: ['—', '—', '—'], fr: 'Surchauffe radiateur extérieur', ar: 'فرط حرارة المشتت الخارجي', en: 'Overheated outdoor radiator' },
  { code: '27', led4: ['—', '—', '—', '—'], led3: ['—', '—', '—'], fr: 'Haute pression système excessive', ar: 'حماية الضغط العالي للنظام', en: 'Too high system pressure protection' },
  { code: '33', led4: ['FLASH', 'OFF', 'OFF', 'ON'], led3: ['ON', 'FLASH', 'FLASH'], fr: 'Défaut sonde ambiance intérieure', ar: 'عطل حساس حرارة الغرفة الداخلية', en: 'Indoor room temperature sensor failure' },
  { code: '34', led4: ['FLASH', 'OFF', 'ON', 'OFF'], led3: ['OFF', 'FLASH', 'FLASH'], fr: 'Défaut sonde batterie intérieure', ar: 'عطل حساس ملف المبخر الداخلي', en: 'Indoor coil temperature sensor failure' },
  { code: '36', led4: ['FLASH', 'ON', 'OFF', 'ON'], led3: ['FLASH', 'ON', 'FLASH'], fr: 'Défaut communication int./ext.', ar: 'فشل اتصال بين الوحدة الداخلية والخارجية', en: 'Indoor / outdoor communication failure' },
  { code: '38', led4: ['FLASH', 'ON', 'ON', 'ON'], led3: ['FLASH', 'FLASH', 'OFF'], fr: 'Défaut EEPROM intérieure', ar: 'عطل ذاكرة EEPROM الداخلية', en: 'Indoor EEPROM failure' },
  { code: '39', led4: ['FLASH', 'OFF', 'ON', 'ON'], led3: ['FLASH', 'FLASH', 'ON'], fr: 'Vitesse ventilateur intérieur anormale', ar: 'عمل غير طبيعي لمحرك المروحة الداخلية', en: 'Indoor fan motor abnormal' },
  { code: '41', led4: ['ON', 'ON', 'FLASH', 'ON'], led3: ['OFF', 'OFF', 'ON'], fr: 'Défaut protection mise à la terre UI', ar: 'عطل حماية التأريض بالوحدة الداخلية', en: 'Indoor grounding protection failure' },
];

const SAFETY_FR =
  'Couper l’alimentation secteur avant toute intervention. Ne pas brancher/débrancher le connecteur moteur ventilateur sous tension. Ne jamais appliquer de tension AC au compresseur DC Inverter.';
const SAFETY_AR =
  'افصل التغذية الكهربائية تماماً قبل الفحص. لا تفصل أو توصّل فيشة مروحة DC أثناء وجود الكهرباء. لا تسلّط جهداً متردداً AC على ضاغط الإنفرتر DC.';
const SAFETY_EN =
  'Turn off mains power before servicing. Do not plug/unplug the fan motor connector while power is ON. Never apply AC voltage to the DC Inverter compressor.';

const LED_MAP = new Map(HISENSE_INDOOR_LED_TABLE.map((r) => [r.code, r]));

function ledText(t: LedToken): string {
  return t === 'ON' ? 'ON' : t === 'FLASH' ? 'FLASH' : t === 'OFF' ? 'OFF' : '—';
}

function buildLedBlink(code: string, lang: 'ar' | 'fr' | 'en'): string | undefined {
  const row = LED_MAP.get(code);
  if (!row) return undefined;
  const has4 = row.led4.some((x) => x !== '—');
  const has3 = row.led3.some((x) => x !== '—');
  if (!has4 && !has3) return undefined;
  const parts: string[] = [];
  if (has4) {
    const [run, timer, sleep, power] = row.led4;
    if (lang === 'ar') {
      parts.push(`4-LED (Run ${ledText(run)} · Timer ${ledText(timer)} · Sleep ${ledText(sleep)} · Power ${ledText(power)})`);
    } else {
      parts.push(`4-LED (Run ${ledText(run)} · Timer ${ledText(timer)} · Sleep ${ledText(sleep)} · Power ${ledText(power)})`);
    }
  }
  if (has3) {
    const [sleep, timer, run] = row.led3;
    parts.push(`3-LED (Sleep ${ledText(sleep)} · Timer ${ledText(timer)} · Run ${ledText(run)})`);
  }
  return parts.join(' | ');
}

interface RawMeas {
  label: string;
  expected: string;
}

interface RawHisenseEntry {
  code: string;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  titleAr: string;
  summaryAr: string;
  causesAr: string[];
  stepsAr: string[];
  partAr: string;
  measAr?: RawMeas[];
  titleFr: string;
  summaryFr: string;
  causesFr: string[];
  stepsFr: string[];
  partFr: string;
  measFr?: RawMeas[];
  titleEn: string;
  summaryEn: string;
  causesEn: string[];
  stepsEn: string[];
  partEn: string;
  measEn?: RawMeas[];
}

function toMeasurements(list: RawMeas[] | undefined, lang: 'ar' | 'fr' | 'en'): MeasurementCheck[] | undefined {
  if (!list || list.length === 0) return undefined;
  const tool = lang === 'ar' ? 'ملتيميتر رقمي' : lang === 'fr' ? 'Multimètre' : 'Multimeter';
  return list.map((m) => ({
    label: m.label,
    expectedValue: m.expected,
    tool,
  }));
}

const RAW_HISENSE: RawHisenseEntry[] = [
  {
    code: 'EA',
    category: 'communication',
    severity: 'warning',
    componentId: 'indoor_pcb',
    titleAr: 'خطأ اتصال بين لوحة العرض ولوحة التحكم الداخلية',
    summaryAr: 'يظهر تلقائياً على شاشة 7-segment عند فقدان الاتصال بين لوحة العرض ولوحة التحكم الداخلية.',
    causesAr: [
      'ارتخاء التوصيل بين لوحة العرض ولوحة التحكم الداخلية.',
      'عطل في لوحة التحكم الداخلية.',
      'عطل في أسلاك توصيل لوحة العرض.',
    ],
    stepsAr: [
      'افحص تثبيت وإحكام كابل الربط بين لوحة العرض ولوحة التحكم الداخلية.',
      'تحقق من استمرارية أسلاك لوحة العرض وعدم وجود قطع أو تلف.',
      'إذا كان الكابل سليماً، استبدل لوحة التحكم الداخلية.',
    ],
    partAr: 'كابل لوحة العرض / اللوحة الداخلية',
    titleFr: 'Erreur communication carte afficheur / carte intérieure',
    summaryFr: 'Affiché automatiquement sur l’afficheur 7 segments en cas de perte de communication avec la carte de commande intérieure.',
    causesFr: [
      'Connexion desserrée entre la carte afficheur et la carte de commande.',
      'Carte de commande intérieure défectueuse.',
      'Câblage de la carte afficheur défectueux.',
    ],
    stepsFr: [
      'Vérifier le serrage du connecteur entre la carte afficheur et la carte intérieure.',
      'Contrôler la continuité et l’état du faisceau de la carte afficheur.',
      'Si le câblage est conforme, remplacer la carte de commande intérieure.',
    ],
    partFr: 'Câble afficheur / Carte intérieure',
    titleEn: 'Communication error between display board and control board',
    summaryEn: 'Displayed automatically on the indoor 7-segment display when communication between display board and control board fails.',
    causesEn: [
      'Loose connection between display board and control board.',
      'Indoor control board failure.',
      'Display board wiring failure.',
    ],
    stepsEn: [
      'Check the connector between the display board and indoor control board.',
      'Check continuity and condition of the display board wiring.',
      'If wiring is normal, replace the indoor control board.',
    ],
    partEn: 'Display wiring / Indoor PCB',
  },
  {
    code: '1',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    titleAr: 'عطل حساس حرارة ملف المكثف الخارجي',
    summaryAr: 'خلل في حساس ملف الوحدة الخارجية (يُستعلم عنه بالضغط على Sleep 4 مرات خلال 10 ثوانٍ أو 10 مرات للريموت الجديد).',
    causesAr: [
      'ارتخاء توصيل حساس حرارة ملف المكثف الخارجي.',
      'تلف حساس حرارة ملف المكثف الخارجي.',
      'عطل لوحة التحكم الداخلية (وفق جدول الوحدة الداخلية ص.50).',
    ],
    stepsAr: [
      'افحص فيشة وتوصيل حساس ملف المكثف (CN905/CN303 أسود).',
      'قِس مقاومة الحساس وقارنها بجدول NTC (R(0)=15 kΩ، B=3450، ≈ 5.372 kΩ عند 25°C).',
      'إذا كان الحساس سليماً، افحص اللوحة الإلكترونية.',
    ],
    partAr: 'حساس ملف المكثف (15 kΩ @ 0°C)',
    measAr: [
      { label: 'مقاومة الحساس @ 25°C', expected: '5.372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'جهد AD @ 25°C (5.1 kΩ)', expected: '2.435 V DC' },
    ],
    titleFr: 'Défaut sonde température batterie extérieure (condenseur)',
    summaryFr: 'Anomalie sur la sonde de batterie extérieure (consultation : 4× Sleep en 10 s, ou 10× sur nouvelle télécommande).',
    causesFr: [
      'Sonde de batterie extérieure desserrée.',
      'Sonde de batterie extérieure défectueuse.',
      'Carte de commande intérieure défectueuse (cf. tableau manuel p.50).',
    ],
    stepsFr: [
      'Vérifier la connexion de la sonde condenseur (connecteur noir CN905/CN303).',
      'Mesurer la résistance et comparer au tableau (R(0)=15 kΩ, B=3450, ≈ 5,372 kΩ à 25 °C).',
      'Si la sonde est bonne, contrôler la carte électronique.',
    ],
    partFr: 'Sonde condenseur (15 kΩ @ 0°C)',
    measFr: [
      { label: 'Résistance sonde @ 25 °C', expected: '5,372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'Tension AD @ 25 °C (5,1 kΩ)', expected: '2,435 V DC' },
    ],
    titleEn: 'Outdoor coil temperature sensor failure',
    summaryEn: 'Failure of the outdoor coil sensor (inquiry: press Sleep 4× in 10s, or 10× on new remote).',
    causesEn: [
      'Outdoor coil temperature sensor loose.',
      'Outdoor coil temperature sensor failure.',
      'Indoor control board failure (per manual p.50).',
    ],
    stepsEn: [
      'Check connector seating for the outdoor coil sensor (black CN905/CN303).',
      'Measure resistance against curve (R(0)=15 kΩ, B=3450, ≈ 5.372 kΩ at 25 °C).',
      'If sensor is normal, check the control PCB.',
    ],
    partEn: 'Outdoor coil sensor (15 kΩ @ 0°C)',
    measEn: [
      { label: 'Sensor resistance @ 25 °C', expected: '5.372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'AD voltage @ 25 °C (5.1 kΩ)', expected: '2.435 V DC' },
    ],
  },
  {
    code: '2',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    titleAr: 'عطل حساس حرارة طرد الضاغط',
    summaryAr: 'خلل في حساس حرارة عادم/طرد الضاغط (R(0)=187.25 kΩ، B=3979).',
    causesAr: [
      'ارتخاء توصيل حساس حرارة طرد الضاغط.',
      'تلف حساس حرارة طرد الضاغط.',
      'عطل لوحة التحكم الخارجية.',
    ],
    stepsAr: [
      'افحص فيشة وتوصيل حساس الطرد (CN907/CN304 أبيض).',
      'قِس مقاومة الحساس وقارنها بجدول الطرد (57.88 kΩ عند 25°C، مقاومة السحب 6.8 kΩ).',
      'إذا كان الحساس سليماً، استبدل لوحة التحكم الخارجية.',
    ],
    partAr: 'حساس طرد الضاغط (187.25 kΩ @ 0°C)',
    measAr: [
      { label: 'مقاومة الحساس @ 25°C', expected: '57.88 kΩ (R0=187.25 kΩ, B=3979)' },
      { label: 'جهد AD @ 25°C (6.8 kΩ)', expected: '0.526 V DC' },
    ],
    titleFr: 'Défaut sonde température refoulement compresseur',
    summaryFr: 'Anomalie sur la sonde de refoulement compresseur (R(0)=187,25 kΩ, B=3979).',
    causesFr: [
      'Sonde de refoulement compresseur desserrée.',
      'Sonde de refoulement compresseur défectueuse.',
      'Carte de commande extérieure défectueuse.',
    ],
    stepsFr: [
      'Vérifier la connexion de la sonde refoulement (connecteur blanc CN907/CN304).',
      'Mesurer la résistance (57,88 kΩ à 25 °C ; résistance pull-down 6,8 kΩ).',
      'Si la sonde est conforme, remplacer la carte de commande extérieure.',
    ],
    partFr: 'Sonde refoulement (187,25 kΩ @ 0°C)',
    measFr: [
      { label: 'Résistance sonde @ 25 °C', expected: '57,88 kΩ (R0=187,25 kΩ, B=3979)' },
      { label: 'Tension AD @ 25 °C (6,8 kΩ)', expected: '0,526 V DC' },
    ],
    titleEn: 'Compressor exhaust temperature sensor trouble',
    summaryEn: 'Trouble with the compressor discharge sensor (R(0)=187.25 kΩ, B=3979).',
    causesEn: [
      'Compressor exhaust temperature sensor loose.',
      'Compressor exhaust temperature sensor failure.',
      'Outdoor control board failure.',
    ],
    stepsEn: [
      'Check discharge sensor connector (white CN907/CN304).',
      'Measure resistance (57.88 kΩ at 25 °C; pull-down resistor 6.8 kΩ).',
      'If sensor is normal, replace the outdoor control board.',
    ],
    partEn: 'Discharge sensor (187.25 kΩ @ 0°C)',
    measEn: [
      { label: 'Sensor resistance @ 25 °C', expected: '57.88 kΩ (R0=187.25 kΩ, B=3979)' },
      { label: 'AD voltage @ 25 °C (6.8 kΩ)', expected: '0.526 V DC' },
    ],
  },
  {
    code: '5',
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    titleAr: 'حماية موديول IPM',
    summaryAr: 'تفعيل حماية موديول القدرة IPM في الوحدة الخارجية.',
    causesAr: [
      'تلف لوحة/موديول IPM.',
      'كسر مروحة الوحدة الخارجية.',
      'عطل محرك المروحة الخارجية.',
      'وجود عائق يمنع دوران المروحة الخارجية.',
      'اتساخ ملف المكثف.',
      'تركيب الوحدة الخارجية بطريقة غير قياسية.',
    ],
    stepsAr: [
      'تأكد من نظافة المكثف وخلو المروحة الخارجية من أي عائق ومن مطابقة مسافات التركيب.',
      'افحص محرك المروحة الخارجية (دوران، أسلاك، فيشة 6 أطراف).',
      'إذا كانت التهوية والمروحة سليمة، افحص أو استبدل لوحة IPM / الخارجية.',
    ],
    partAr: 'موديول IPM / مروحة خارجية',
    titleFr: 'Protection module IPM',
    summaryFr: 'Déclenchement de la protection du module de puissance IPM extérieur.',
    causesFr: [
      'Carte / module IPM défectueux.',
      'Hélice du ventilateur extérieur cassée.',
      'Moteur de ventilateur extérieur défectueux.',
      'Ventilateur extérieur bloqué.',
      'Condenseur encrassé.',
      'Installation non conforme de l’unité extérieure.',
    ],
    stepsFr: [
      'Vérifier la propreté du condenseur, l’absence d’obstacle et les dégagements d’installation.',
      'Contrôler le moteur de ventilateur extérieur (rotation et connecteur 6 broches).',
      'Si la ventilation est normale, contrôler/remplacer la carte IPM extérieure.',
    ],
    partFr: 'Module IPM / Ventilateur extérieur',
    titleEn: 'IPM module protection',
    summaryEn: 'Outdoor IPM power module protection triggered.',
    causesEn: [
      'IPM board failure.',
      'Outdoor fan is broken.',
      'Outdoor fan motor failure.',
      'Outdoor fan blocked.',
      'Condenser is dirty.',
      'Outdoor unit installed non-standardly.',
    ],
    stepsEn: [
      'Inspect condenser cleanliness, fan clearance, and installation spacing.',
      'Check outdoor fan motor (rotation and 6-pin connector).',
      'If airflow and fan are normal, check or replace the IPM board.',
    ],
    partEn: 'IPM module / Outdoor fan',
  },
  {
    code: '6',
    category: 'electrical',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    titleAr: 'حماية ارتفاع أو انخفاض جهد التيار المتردد AC',
    summaryAr: 'تعمل الحماية عند خروج جهد الدخل AC عن الحد المسموح لمدة 5 ثوانٍ، وتُحرَّر عند −10V من الأعلى أو +10V من الأدنى.',
    causesAr: [
      'جهد التغذية الكهربائية أعلى أو أقل من الطبيعي.',
      'جهد التغذية الداخلي للوحدة أعلى أو أقل من الطبيعي.',
    ],
    stepsAr: [
      'قِس جهد التغذية الكهربائية AC على أطراف الوحدة.',
      'افحص لوحة الفلتر (يجب تساوي جهد الدخل مع جهد الخرج).',
      'إذا كانت التغذية طبيعية، افحص دائرة التغذية الداخلية واللوحة الخارجية.',
    ],
    partAr: 'التغذية الكهربائية / لوحة الفلتر / اللوحة الخارجية',
    measAr: [
      { label: 'جهد التغذية الاسمي', expected: '220–240 V~ 50 Hz' },
      { label: 'زمن تفعيل الحماية / التحرير', expected: '5 ثوانٍ | ±10 V' },
    ],
    titleFr: 'Protection surtension ou sous-tension AC',
    summaryFr: 'Protection déclenchée après 5 s hors seuil (libération à −10 V du seuil haut ou +10 V du seuil bas).',
    causesFr: [
      'Tension d’alimentation secteur supérieure ou inférieure à la normale.',
      'Tension d’alimentation interne de l’unité hors plage.',
    ],
    stepsFr: [
      'Mesurer la tension secteur AC aux bornes de l’appareil.',
      'Contrôler la carte filtre (tension entrée = tension sortie).',
      'Si le secteur est normal, contrôler l’alimentation interne et la carte extérieure.',
    ],
    partFr: 'Secteur AC / Carte filtre / Carte extérieure',
    measFr: [
      { label: 'Tension nominale', expected: '220–240 V~ 50 Hz' },
      { label: 'Délai / hystérésis', expected: '5 s | ±10 V' },
    ],
    titleEn: 'AC voltage higher or lower protection',
    summaryEn: 'Triggered when AC input voltage exceeds/drops below threshold for 5s (releases at −10V / +10V).',
    causesEn: [
      'Supply voltage higher or lower than normal.',
      'Internal supply voltage of the unit higher or lower than normal.',
    ],
    stepsEn: [
      'Measure AC mains voltage at the unit terminals.',
      'Check filter board (input voltage must equal output voltage).',
      'If mains is normal, check internal power supply and outdoor PCB.',
    ],
    partEn: 'Mains supply / Filter board / Outdoor PCB',
    measEn: [
      { label: 'Rated voltage', expected: '220–240 V~ 50 Hz' },
      { label: 'Trip / release', expected: '5 s | ±10 V' },
    ],
  },
  {
    code: '7',
    category: 'communication',
    severity: 'critical',
    componentId: 'comm_cable',
    titleAr: 'فشل اتصال بين الوحدة الداخلية والخارجية',
    summaryAr: 'انقطاع تبادل البيانات بين اللوحة الداخلية واللوحة الخارجية (افحص الجهد بين SI وN: يجب أن يتذبذب بين 0V و24V).',
    causesAr: [
      'ارتخاء أو عطل كابل الاتصال بين الوحدتين.',
      'توصيل خاطئ أو مرتخٍ بين لوحة الفلتر واللوحة الخارجية أو لوحة التوصيل.',
      'عطل لوحة التحكم الداخلية.',
      'عطل لوحة PFC أو لوحة القدرة أو اللوحة الخارجية.',
    ],
    stepsAr: [
      'تحقق من ترتيب وإحكام كابل الربط 1(N) / 2(L) / 3(SI) وأسلاك لوحة الفلتر.',
      'قِس الجهد بين SI وN بالملتيميتر: يجب أن يتأرجح بين 0V و24V؛ إذا لم يتأرجح استبدل اللوحتين.',
      'لاختبار الخارجية منفردة، اقصر طرفي Jumper الأزرق CN804 وأعد التشغيل (تعمل عند 50–55Hz).',
    ],
    partAr: 'كابل الاتصال / لوحة الفلتر / اللوحتان',
    measAr: [
      { label: 'إشارة الاتصال (SI – N)', expected: 'تذبذب 0V – 24V' },
      { label: 'اختبار CN804 (أزرق)', expected: 'تشغيل مستقل 50–55 Hz' },
    ],
    titleFr: 'Défaut de communication entre unités intérieure et extérieure',
    summaryFr: 'Perte de dialogue UI / UE (vérifier l’oscillation de tension entre SI et N : 0 V à 24 V).',
    causesFr: [
      'Câble de communication desserré ou défectueux.',
      'Connexion incorrecte ou desserrée carte filtre / carte extérieure / bornier.',
      'Carte de commande intérieure défectueuse.',
      'Carte PFC, carte alimentation ou carte extérieure défectueuse.',
    ],
    stepsFr: [
      'Contrôler l’ordre et le serrage du câble 1(N) / 2(L) / 3(SI) et de la carte filtre.',
      'Mesurer entre SI et N : la tension doit fluctuer entre 0 V et 24 V (sinon remplacer les cartes UI et UE).',
      'Pour isoler l’UE : shunter les 2 broches bleues CN804 (marche forcée 50–55 Hz).',
    ],
    partFr: 'Câble com. / Carte filtre / Cartes UI & UE',
    measFr: [
      { label: 'Signal comm. (SI – N)', expected: 'Fluctuation 0V – 24V' },
      { label: 'Cavalier CN804 (bleu)', expected: 'Marche forcée 50–55 Hz' },
    ],
    titleEn: 'Communication failure between indoor and outdoor unit',
    summaryEn: 'Loss of indoor/outdoor communication (check SI–N voltage fluctuation between 0V and 24V).',
    causesEn: [
      'Communication cable loose or failed.',
      'Filter board wiring to outdoor PCB or terminal incorrect/loose.',
      'Indoor control board failure.',
      'PFC board, power board, or outdoor control board failure.',
    ],
    stepsEn: [
      'Verify wiring order and tightness of 1(N) / 2(L) / 3(SI) and filter board connections.',
      'Measure voltage between SI and N: must fluctuate 0V–24V (replace indoor/outdoor PCBs if not).',
      'To test ODU standalone, short the blue jumper CN804 (forces 50–55 Hz operation).',
    ],
    partEn: 'Comm cable / Filter board / PCBs',
    measEn: [
      { label: 'Comm signal (SI – N)', expected: 'Fluctuates 0V – 24V' },
      { label: 'Jumper CN804 (blue)', expected: 'Standalone 50–55 Hz' },
    ],
  },
  {
    code: '8',
    category: 'electrical',
    severity: 'warning',
    componentId: 'compressor',
    titleAr: 'حماية زيادة حمل التيار',
    summaryAr: 'يتوقف الضاغط والمروحة الخارجية (تبقى المروحة الداخلية عاملة) عند وصول التيار لقيمة E2 لمدة 6 ثوانٍ.',
    causesAr: [
      'عمل غير طبيعي لمحرك المروحة.',
      'اتساخ المكثف والمبخر.',
      'خلل في مداخل ومخارج الهواء.',
    ],
    stepsAr: [
      'نظف المبخر والمكثف وتأكد من عدم إعاقة مسار الهواء.',
      'افحص سرعة وعمل محرك المروحة.',
      'قارن تيار التشغيل بالقيمة المقننة للموديل.',
    ],
    partAr: 'المروحة / تنظيف المبادلات',
    measAr: [
      { label: 'زمن تفعيل حماية التيار', expected: '≥ E2 لمدة 6 ثوانٍ' },
    ],
    titleFr: 'Protection surcharge de courant',
    summaryFr: 'Compresseur et ventilateur extérieur arrêtés (ventilateur UI actif) si courant ≥ E2 pendant 6 s.',
    causesFr: [
      'Fonctionnement anormal du moteur de ventilateur.',
      'Condenseur et évaporateur encrassés.',
      'Entrée/sortie d’air obstruée ou anormale.',
    ],
    stepsFr: [
      'Nettoyer le condenseur/évaporateur et dégager les entrées et sorties d’air.',
      'Vérifier la rotation et la vitesse du ventilateur.',
      'Contrôler l’intensité absorbée par rapport au courant nominal du modèle.',
    ],
    partFr: 'Ventilateur / Nettoyage échangeurs',
    measFr: [
      { label: 'Délai protection surintensité', expected: '≥ E2 pendant 6 s' },
    ],
    titleEn: 'Current overload protection',
    summaryEn: 'Compressor and outdoor fan stop (indoor fan keeps running) if current ≥ E2 for 6s.',
    causesEn: [
      'Fan motor running abnormally.',
      'Condenser and evaporator are dirty.',
      'Air inlet and outlet abnormal/blocked.',
    ],
    stepsEn: [
      'Clean condenser/evaporator and clear air inlet/outlet.',
      'Check fan motor operation.',
      'Verify operating current against model rated current.',
    ],
    partEn: 'Fan motor / Coil cleaning',
    measEn: [
      { label: 'Trip delay', expected: '≥ E2 for 6 s' },
    ],
  },
  {
    code: '9',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    titleAr: 'حماية التيار الأقصى',
    summaryAr: 'ارتفاع مفرط وفوري في التيار نتيجة قصر كهربائي.',
    causesAr: [
      'قصر في لوحة التحكم الخارجية.',
      'قصر في لوحة القيادة (Driver).',
      'قصر في مكونات كهربائية أخرى.',
    ],
    stepsAr: [
      'افصل الكهرباء وافحص وجود قصر في لوحة التحكم الخارجية ولوحة القيادة.',
      'افحص المكونات الأخرى المتصلة باللوحة الخارجية (الضاغط، المروحة، الصمام).',
    ],
    partAr: 'اللوحة الخارجية / لوحة القيادة',
    titleFr: 'Protection courant maximum',
    summaryFr: 'Dépassement instantané du courant maximal indiquant un court-circuit.',
    causesFr: [
      'Court-circuit sur la carte de commande extérieure.',
      'Court-circuit sur la carte driver.',
      'Court-circuit sur un autre composant.',
    ],
    stepsFr: [
      'Hors tension, contrôler l’absence de court-circuit sur la carte extérieure et la carte driver.',
      'Vérifier les composants raccordés (compresseur, ventilateur, vanne).',
    ],
    partFr: 'Carte extérieure / Carte driver',
    titleEn: 'Maximum current protection',
    summaryEn: 'Maximum current limit tripped due to a short circuit.',
    causesEn: [
      'Outdoor control board short circuit.',
      'Drive board short circuit.',
      'Other component short circuit.',
    ],
    stepsEn: [
      'With power off, inspect outdoor control board and drive board for short circuits.',
      'Check connected components (compressor, fan, valve).',
    ],
    partEn: 'Outdoor PCB / Drive board',
  },
  {
    code: '10',
    category: 'communication',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    titleAr: 'خطأ اتصال بين اللوحة الخارجية ولوحة القيادة',
    summaryAr: 'فقدان الاتصال الداخلي بين بطاقة التحكم الخارجية ولوحة قيادة الضاغط (Driver).',
    causesAr: [
      'ارتخاء أسلاك التوصيل بين اللوحتين.',
      'عطل اللوحة الخارجية أو لوحة القيادة.',
    ],
    stepsAr: [
      'افحص إحكام وسلامة أسلاك الربط بين اللوحة الخارجية ولوحة القيادة.',
      'إذا كانت الأسلاك سليمة، استبدل اللوحة الخارجية أو لوحة القيادة.',
    ],
    partAr: 'كابل الربط / اللوحة الخارجية / لوحة القيادة',
    titleFr: 'Erreur communication carte extérieure / driver',
    summaryFr: 'Perte de communication entre la carte de commande extérieure et la carte driver.',
    causesFr: [
      'Fils de connexion desserrés.',
      'Carte extérieure ou carte driver défectueuse.',
    ],
    stepsFr: [
      'Contrôler le serrage et la continuité des fils entre les deux cartes.',
      'Si le faisceau est bon, remplacer la carte extérieure ou la carte driver.',
    ],
    partFr: 'Faisceau / Carte extérieure / Driver',
    titleEn: 'Communication trouble between outdoor unit and driver',
    summaryEn: 'Communication failure between the outdoor control board and drive board.',
    causesEn: [
      'Connection wires loose.',
      'Outdoor board or drive board failure.',
    ],
    stepsEn: [
      'Check connection wires between outdoor board and drive board.',
      'Replace outdoor board or drive board if wiring is normal.',
    ],
    partEn: 'Harness / Outdoor PCB / Drive board',
  },
  {
    code: '11',
    category: 'pcb',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    titleAr: 'عطل ذاكرة EEPROM الخارجية',
    summaryAr: 'عدم قدرة اللوحة الخارجية على قراءة شريحة EEPROM بشكل سليم.',
    causesAr: [
      'شريحة EEPROM مرتخية.',
      'شريحة EEPROM مركبة في الاتجاه المعاكس.',
      'تلف شريحة EEPROM.',
    ],
    stepsAr: [
      'تأكد من ثبات شريحة EEPROM واتجاه تركيبها الصحيح.',
      'إذا استمر العطل، استبدل الشريحة أو اللوحة الخارجية.',
    ],
    partAr: 'شريحة EEPROM / اللوحة الخارجية',
    titleFr: 'Défaut EEPROM extérieure',
    summaryFr: 'Anomalie de lecture/écriture de la puce mémoire EEPROM extérieure.',
    causesFr: [
      'Puce EEPROM desserrée.',
      'Puce EEPROM insérée à l’envers.',
      'Puce EEPROM défectueuse.',
    ],
    stepsFr: [
      'Vérifier la mise en place et le sens d’insertion de la puce EEPROM.',
      'Si le défaut persiste, remplacer la puce ou la carte extérieure.',
    ],
    partFr: 'EEPROM / Carte extérieure',
    titleEn: 'Outdoor EEPROM trouble',
    summaryEn: 'Outdoor PCB EEPROM chip error.',
    causesEn: [
      'EEPROM chip loose.',
      'EEPROM chip inserted in opposite direction.',
      'EEPROM chip failure.',
    ],
    stepsEn: [
      'Verify EEPROM chip seating and orientation.',
      'If fault persists, replace the EEPROM chip or outdoor PCB.',
    ],
    partEn: 'EEPROM chip / Outdoor PCB',
  },
  {
    code: '12',
    category: 'electrical',
    severity: 'info',
    componentId: 'cond_sensor',
    titleAr: 'حماية انخفاض شديد لحرارة الجو الخارجي',
    summaryAr: 'حرارة الوسط الخارجي أقل من نطاق التشغيل الآمن.',
    causesAr: ['درجة الحرارة الخارجية منخفضة جداً.'],
    stepsAr: ['تحقق من درجة الحرارة الخارجية ومن قراءة حساس الجو الخارجي (R0=15 kΩ).'],
    partAr: 'ظروف تشغيل / حساس خارجي',
    titleFr: 'Protection température ambiante extérieure trop basse',
    summaryFr: 'Température extérieure inférieure à la plage autorisée.',
    causesFr: ['Température ambiante extérieure trop basse.'],
    stepsFr: ['Vérifier la température extérieure et la sonde ambiante extérieure (R0=15 kΩ).'],
    partFr: 'Conditions ambiantes / Sonde ext.',
    titleEn: 'Outdoor ambient temperature too low protection',
    summaryEn: 'Outdoor ambient temperature below allowable range.',
    causesEn: ['Outdoor ambient temperature too low.'],
    stepsEn: ['Check outdoor ambient temperature and outdoor ambient sensor (R0=15 kΩ).'],
    partEn: 'Ambient condition / Outdoor sensor',
  },
  {
    code: '13',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    titleAr: 'حماية ارتفاع حرارة طرد الضاغط',
    summaryAr: 'تجاوز حرارة خط طرد الضاغط الحد الآمن.',
    causesAr: [
      'تلف حساس حرارة طرد الضاغط.',
      'نقص غاز التبريد في النظام.',
    ],
    stepsAr: [
      'قِس مقاومة حساس الطرد (57.88 kΩ @ 25°C، R0=187.25 kΩ).',
      'تحقق من شحنة وضغط الفريون ووجود تسريب (R410A).',
    ],
    partAr: 'حساس الطرد / شحنة R410A',
    titleFr: 'Protection haute température refoulement compresseur',
    summaryFr: 'Température de refoulement du compresseur excessive.',
    causesFr: [
      'Sonde de refoulement compresseur défectueuse.',
      'Quantité de réfrigérant insuffisante.',
    ],
    stepsFr: [
      'Mesurer la résistance de la sonde refoulement (57,88 kΩ @ 25 °C).',
      'Vérifier la charge et l’étanchéité du circuit frigorifique (R410A).',
    ],
    partFr: 'Sonde refoulement / Charge R410A',
    titleEn: 'Compressor exhaust temperature too high protection',
    summaryEn: 'Compressor discharge temperature exceeded safe limit.',
    causesEn: [
      'Compressor exhaust temperature sensor failure.',
      'Refrigerant is not enough.',
    ],
    stepsEn: [
      'Measure discharge sensor resistance (57.88 kΩ @ 25 °C).',
      'Check R410A refrigerant charge and inspect for leaks.',
    ],
    partEn: 'Discharge sensor / R410A charge',
  },
  {
    code: '14',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    titleAr: 'عطل حساس حرارة الجو الخارجي',
    summaryAr: 'خلل في حساس حرارة الوسط الخارجي (CN904/CN302 أصفر).',
    causesAr: [
      'ارتخاء توصيل حساس حرارة الجو الخارجي.',
      'تلف حساس حرارة الجو الخارجي.',
      'عطل لوحة التحكم الخارجية.',
    ],
    stepsAr: [
      'افحص فيشة وتوصيل حساس الجو الخارجي (أصفر CN904/CN302).',
      'قِس المقاومة (5.372 kΩ @ 25°C، R0=15 kΩ).',
      'إذا كان الحساس سليماً، استبدل اللوحة الخارجية.',
    ],
    partAr: 'حساس حرارة الجو الخارجي (15 kΩ @ 0°C)',
    titleFr: 'Défaut sonde température ambiante extérieure',
    summaryFr: 'Anomalie sur la sonde d’air ambiant extérieur (connecteur jaune CN904/CN302).',
    causesFr: [
      'Sonde ambiante extérieure desserrée.',
      'Sonde ambiante extérieure défectueuse.',
      'Carte de commande extérieure défectueuse.',
    ],
    stepsFr: [
      'Contrôler le connecteur jaune CN904/CN302.',
      'Mesurer la résistance (5,372 kΩ @ 25 °C ; R0=15 kΩ).',
      'Si la sonde est conforme, remplacer la carte extérieure.',
    ],
    partFr: 'Sonde ambiante ext. (15 kΩ @ 0°C)',
    titleEn: 'Outdoor ambient temperature sensor trouble',
    summaryEn: 'Trouble with outdoor ambient temperature sensor (yellow CN904/CN302).',
    causesEn: [
      'Outdoor ambient temperature sensor loose.',
      'Outdoor ambient temperature sensor failure.',
      'Outdoor control board failure.',
    ],
    stepsEn: [
      'Check yellow connector CN904/CN302.',
      'Measure resistance (5.372 kΩ @ 25 °C; R0=15 kΩ).',
      'Replace outdoor control board if sensor is normal.',
    ],
    partEn: 'Outdoor ambient sensor (15 kΩ @ 0°C)',
  },
  {
    code: '15',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    titleAr: 'حماية ارتفاع حرارة جسم (غلاف) الضاغط',
    summaryAr: 'ارتفاع حرارة قشرة/غلاف الضاغط عن الحد المسموح.',
    causesAr: [
      'ارتخاء توصيل حساس حرارة طرد الضاغط.',
      'نقص غاز التبريد في النظام.',
    ],
    stepsAr: [
      'تأكد من ثبات حساس الطرد ووجود توصيل سليم.',
      'افحص ضغط وشحنة الفريون ووجود تسريب.',
    ],
    partAr: 'حساس الطرد / شحنة R410A',
    titleFr: 'Protection haute température coque compresseur',
    summaryFr: 'Température de l’enveloppe du compresseur trop élevée.',
    causesFr: [
      'Sonde de refoulement compresseur desserrée.',
      'Quantité de réfrigérant insuffisante.',
    ],
    stepsFr: [
      'Vérifier la fixation et la connexion de la sonde refoulement.',
      'Contrôler la charge frigorifique et rechercher les fuites.',
    ],
    partFr: 'Sonde refoulement / Charge R410A',
    titleEn: 'Compressor shell temperature too high protection',
    summaryEn: 'Compressor shell temperature exceeded safe limit.',
    causesEn: [
      'Compressor exhaust temperature sensor loose.',
      'Refrigerant is not enough.',
    ],
    stepsEn: [
      'Verify discharge sensor mounting and connector.',
      'Check refrigerant charge and inspect for leaks.',
    ],
    partEn: 'Discharge sensor / R410A charge',
  },
  {
    code: '16',
    category: 'refrigerant',
    severity: 'warning',
    componentId: 'evap_sensor',
    titleAr: 'حماية تجمد المبخر (تبريد) أو حمل زائد داخلية (تدفئة)',
    summaryAr: 'حماية ملف الوحدة الداخلية من التجمد في التبريد أو ارتفاع الحرارة الزائد في التدفئة.',
    causesAr: [
      'ارتخاء توصيل حساس ملف المبخر الداخلي.',
      'تلف حساس ملف المبخر الداخلي.',
      'عطل لوحة التحكم الداخلية.',
      'خلل في دائرة التبريد (فريون).',
    ],
    stepsAr: [
      'افحص فيشة وتوصيل ومقاومة حساس المبخر TH1 (5.372 kΩ @ 25°C).',
      'تحقق من نظافة الفلتر وسرعة المروحة الداخلية.',
      'افحص دائرة التبريد وشحنة الفريون، ثم اللوحة الداخلية عند اللزوم.',
    ],
    partAr: 'حساس المبخر / اللوحة الداخلية / دائرة التبريد',
    titleFr: 'Protection antigel (froid) / surcharge UI (chaud)',
    summaryFr: 'Protection de la batterie intérieure contre le givre (froid) ou la surchauffe (chaud).',
    causesFr: [
      'Sonde de batterie intérieure desserrée.',
      'Sonde de batterie intérieure défectueuse.',
      'Carte de commande intérieure défectueuse.',
      'Anomalie sur le circuit frigorifique.',
    ],
    stepsFr: [
      'Vérifier la connexion et la résistance de la sonde TH1 (5,372 kΩ @ 25 °C).',
      'Contrôler le filtre et le ventilateur intérieur.',
      'Vérifier le circuit frigorifique puis la carte intérieure si nécessaire.',
    ],
    partFr: 'Sonde évaporateur / Carte UI / Circuit frigo',
    titleEn: 'Anti-freeze (cooling) / indoor overload (heating)',
    summaryEn: 'Indoor coil anti-freeze protection in cooling or overload protection in heating.',
    causesEn: [
      'Indoor coil temperature sensor loose.',
      'Indoor coil temperature sensor failure.',
      'Indoor control board failure.',
      'Refrigerant system abnormal.',
    ],
    stepsEn: [
      'Check connector and resistance of indoor coil sensor TH1 (5.372 kΩ @ 25 °C).',
      'Check air filter and indoor fan speed.',
      'Inspect refrigerant system, then indoor PCB if needed.',
    ],
    partEn: 'Indoor coil sensor / Indoor PCB / Refrigerant',
  },
  {
    code: '17',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    titleAr: 'حماية دائرة PFC',
    summaryAr: 'تفعيل حماية تصحيح معامل القدرة PFC في الوحدة الخارجية.',
    causesAr: ['تلف وحدة/دائرة PFC.', 'تلف لوحة القيادة الخارجية.'],
    stepsAr: ['افحص دائرة PFC والملف المفاعل ولوحة القيادة الخارجية واستبدل التالف.'],
    partAr: 'وحدة PFC / لوحة القيادة الخارجية',
    titleFr: 'Protection PFC',
    summaryFr: 'Déclenchement de la protection du circuit de correction du facteur de puissance (PFC).',
    causesFr: ['Module/circuit PFC défectueux.', 'Carte driver extérieure défectueuse.'],
    stepsFr: ['Contrôler le circuit PFC, la self et la carte driver extérieure.'],
    partFr: 'Module PFC / Carte driver',
    titleEn: 'PFC protection',
    summaryEn: 'Power Factor Correction (PFC) protection triggered.',
    causesEn: ['PFC failure.', 'Outdoor drive board failure.'],
    stepsEn: ['Check PFC circuit, reactor, and outdoor drive board.'],
    partEn: 'PFC module / Outdoor drive board',
  },
  {
    code: '18',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    titleAr: 'فشل بدء تشغيل ضاغط DC',
    summaryAr: 'عدم تمكن ضاغط الإنفرتر DC من الإقلاع.',
    causesAr: ['تلف لوحة القيادة الخارجية.', 'تلف الضاغط.'],
    stepsAr: [
      'افحص توصيل أطراف U/V/W بنفس الترتيب الأصلي (توصيل خاطئ يسبب دوراناً عكسياً).',
      'قِس مقاومة ملفات الضاغط (بضع أومات متساوية بين الأطراف الثلاثة).',
      'إذا كان الضاغط سليماً، استبدل لوحة القيادة الخارجية.',
    ],
    partAr: 'لوحة القيادة الخارجية / الضاغط',
    titleFr: 'Échec de démarrage du compresseur DC',
    summaryFr: 'Le compresseur DC Inverter ne parvient pas à démarrer.',
    causesFr: ['Carte driver extérieure défectueuse.', 'Compresseur défectueux.'],
    stepsFr: [
      'Vérifier le respect de l’ordre U/V/W d’origine (inversion = rotation inverse et bruit).',
      'Mesurer les enroulements du compresseur (quelques Ω, 3 phases identiques).',
      'Si le compresseur est sain, remplacer la carte driver extérieure.',
    ],
    partFr: 'Carte driver / Compresseur',
    titleEn: 'DC compressor start failure',
    summaryEn: 'DC Inverter compressor failed to start.',
    causesEn: ['Outdoor drive board failure.', 'Compressor failure.'],
    stepsEn: [
      'Confirm U/V/W wires match the original order.',
      'Measure compressor windings (a few Ω, equal across all 3 phases).',
      'If compressor is normal, replace outdoor drive board.',
    ],
    partEn: 'Outdoor drive board / Compressor',
  },
  {
    code: '19',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    titleAr: 'عطل قيادة الضاغط',
    summaryAr: 'خطأ في نظام قيادة/تشغيل ضاغط الإنفرتر.',
    causesAr: [
      'تلف لوحة القيادة الخارجية.',
      'تلف الضاغط.',
      'تلف لوحة التحكم الخارجية.',
    ],
    stepsAr: [
      'قِس مقاومة ملفات الضاغط (تجنب القصر 0 Ω أو الفتح ∞).',
      'افحص لوحة القيادة الخارجية ولوحة التحكم الخارجية.',
    ],
    partAr: 'لوحة القيادة / الضاغط / اللوحة الخارجية',
    titleFr: 'Défaut de commande compresseur',
    summaryFr: 'Anomalie sur la chaîne d’entraînement du compresseur Inverter.',
    causesFr: [
      'Carte driver extérieure défectueuse.',
      'Compresseur défectueux.',
      'Carte de commande extérieure défectueuse.',
    ],
    stepsFr: [
      'Contrôler les résistances d’enroulements du compresseur (ni 0 Ω ni ∞).',
      'Vérifier la carte driver et la carte de commande extérieure.',
    ],
    partFr: 'Carte driver / Compresseur / Carte ext.',
    titleEn: 'Compressor drive trouble',
    summaryEn: 'Fault in the inverter compressor drive circuit.',
    causesEn: [
      'Outdoor drive board failure.',
      'Compressor failure.',
      'Outdoor control board failure.',
    ],
    stepsEn: [
      'Check compressor winding resistance (neither 0 Ω nor ∞).',
      'Check outdoor drive board and outdoor control board.',
    ],
    partEn: 'Drive board / Compressor / Outdoor PCB',
  },
  {
    code: '20',
    category: 'fan',
    severity: 'warning',
    componentId: 'outdoor_fan',
    titleAr: 'حماية انحصار/توقف مروحة الوحدة الخارجية',
    summaryAr: 'توقف أو قفل محور دوران محرك المروحة الخارجية.',
    causesAr: [
      'ارتخاء توصيل محرك المروحة الخارجية.',
      'وجود عائق يمنع دوران المروحة الخارجية.',
      'تلف محرك المروحة الخارجية.',
      'تلف لوحة التحكم الخارجية.',
    ],
    stepsAr: [
      'افصل الكهرباء وأدر المروحة يدوياً للتأكد من عدم وجود عائق.',
      'افحص فيشة مروحة DC الخارجية (6 أطراف: 1 أزرق FG، 2 أصفر Vsp، 3 أبيض Vcc 15V، 4 أسود GND، 6 أحمر Vm 310V).',
      'عند تدوير المحرك ببطء، قِس بين الأصفر وGND (يتكرر 0V و5V DC).',
    ],
    partAr: 'موتور مروحة خارجية / اللوحة الخارجية',
    titleFr: 'Protection rotor bloqué ventilateur extérieur',
    summaryFr: 'Blocage mécanique ou défaut d’entraînement du moteur ventilateur extérieur.',
    causesFr: [
      'Connexion du moteur de ventilateur extérieur desserrée.',
      'Obstacle bloquant le ventilateur extérieur.',
      'Moteur de ventilateur extérieur défectueux.',
      'Carte de commande extérieure défectueuse.',
    ],
    stepsFr: [
      'Hors tension, tourner l’hélice à la main pour écarter tout blocage.',
      'Contrôler le connecteur 6 broches (1 Bleu FG, 2 Jaune Vsp, 3 Blanc Vcc +15V, 4 Noir GND, 6 Rouge Vm +310V).',
      'En tournant lentement le rotor, mesurer Jaune–GND (oscillation 0 V / 5 V DC).',
    ],
    partFr: 'Ventilateur extérieur / Carte ext.',
    titleEn: 'Outdoor fan motor locked rotor protection',
    summaryEn: 'Outdoor fan motor locked rotor or drive protection triggered.',
    causesEn: [
      'Outdoor fan motor connection loose.',
      'Something blocking the outdoor fan.',
      'Fan motor failure.',
      'Outdoor control board failure.',
    ],
    stepsEn: [
      'With power off, spin fan by hand to check for obstructions.',
      'Check 6-pin connector (1 Blue FG, 2 Yellow Vsp, 3 White Vcc +15V, 4 Black GND, 6 Red Vm +310V).',
      'Rotate shaft slowly and measure Yellow–GND (repeats 0V and 5V DC).',
    ],
    partEn: 'Outdoor fan motor / Outdoor PCB',
  },
  {
    code: '21',
    category: 'refrigerant',
    severity: 'warning',
    componentId: 'cond_sensor',
    titleAr: 'حماية زيادة حمل ملف المكثف الخارجي (تبريد)',
    summaryAr: 'ارتفاع مفرط في حرارة/ضغط المكثف أثناء وضع التبريد.',
    causesAr: [
      'زيادة شحنة غاز التبريد.',
      'عطل محرك المروحة الخارجية أو كسر الريشة.',
      'اتساخ المكثف الخارجي.',
      'خلل في مداخل/مخارج الهواء الداخلية أو الخارجية.',
    ],
    stepsAr: [
      'نظف المكثف الخارجي وتأكد من حرية تدفق الهواء للوحدتين.',
      'افحص عمل وحالة ريشة المروحة الخارجية.',
      'تحقق من عدم وجود شحنة فريون زائدة.',
    ],
    partAr: 'تنظيف المكثف / مروحة خارجية / شحنة الغاز',
    titleFr: 'Protection surcharge batterie extérieure (froid)',
    summaryFr: 'Température/pression du condenseur excessive en mode refroidissement.',
    causesFr: [
      'Excès de réfrigérant.',
      'Moteur de ventilateur extérieur défectueux ou hélice cassée.',
      'Condenseur encrassé.',
      'Entrée/sortie d’air anormale (UI ou UE).',
    ],
    stepsFr: [
      'Nettoyer le condenseur et vérifier la circulation d’air des deux unités.',
      'Contrôler le moteur et l’hélice du ventilateur extérieur.',
      'Vérifier l’absence de surcharge en réfrigérant.',
    ],
    partFr: 'Condenseur / Ventilateur ext. / Charge gaz',
    titleEn: 'Outdoor coil anti-overload protection (cooling)',
    summaryEn: 'Outdoor coil high temperature/pressure protection in cooling mode.',
    causesEn: [
      'Refrigerant too much (overcharge).',
      'Outdoor fan motor failure or broken fan.',
      'Condenser is dirty.',
      'Indoor/outdoor air inlet and outlet abnormal.',
    ],
    stepsEn: [
      'Clean condenser and ensure unrestricted airflow on both units.',
      'Inspect outdoor fan motor and blade.',
      'Verify refrigerant charge is not excessive.',
    ],
    partEn: 'Condenser / Outdoor fan / Charge',
  },
  {
    code: '22',
    category: 'compressor',
    severity: 'info',
    componentId: 'compressor',
    titleAr: 'عملية التسخين المسبق للضاغط (وضع طبيعي)',
    summaryAr: 'إشارة تشغيل طبيعية في الطقس البارد لتسخين الضاغط قبل الإقلاع.',
    causesAr: ['وضع طبيعي في الطقس البارد.'],
    stepsAr: ['لا يتطلب إصلاحاً؛ يعمل الضاغط تلقائياً بعد انتهاء التسخين المسبق.'],
    partAr: 'تشغيل طبيعي (لا يوجد عطل)',
    titleFr: 'Préchauffage compresseur (normal)',
    summaryFr: 'Mode normal de préchauffage par temps froid avant démarrage compresseur.',
    causesFr: ['Mode normal par temps froid.'],
    stepsFr: ['Aucune intervention requise ; le démarrage suit automatiquement.'],
    partFr: 'Normal (aucune panne)',
    titleEn: 'Compressor pre-heating process',
    summaryEn: 'Normal cold-weather pre-heating mode prior to compressor start.',
    causesEn: ['Normal mode in cold weather.'],
    stepsEn: ['No repair needed; unit starts normally after pre-heating.'],
    partEn: 'Normal operation',
  },
  {
    code: '24',
    category: 'pcb',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    titleAr: 'عطل / عدم توافق شريحة اللوحة الخارجية',
    summaryAr: 'عدم تطابق لوحة القيادة أو الضاغط مع بيانات اللوحة الخارجية.',
    causesAr: ['استخدام لوحة قيادة غير مناسبة.', 'استخدام ضاغط غير مناسب.'],
    stepsAr: ['تأكد من توافق رقم لوحة القيادة ونوع الضاغط مع الموديل الفعلي للوحدة.'],
    partAr: 'لوحة القيادة / الضاغط',
    titleFr: 'Incompatibilité puce carte extérieure',
    summaryFr: 'Carte driver ou compresseur non conforme au modèle.',
    causesFr: ['Mauvaise carte driver installée.', 'Mauvais compresseur installé.'],
    stepsFr: ['Vérifier la référence de la carte driver et du compresseur selon le modèle.'],
    partFr: 'Carte driver / Compresseur',
    titleEn: 'Chip in outdoor board trouble',
    summaryEn: 'Mismatch between outdoor drive board/compressor and model.',
    causesEn: ['Using the wrong drive board.', 'Using the wrong compressor.'],
    stepsEn: ['Verify drive board and compressor model compatibility.'],
    partEn: 'Drive board / Compressor',
  },
  {
    code: '26',
    category: 'sensors',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    titleAr: 'فرط حرارة المشتت الحراري الخارجي',
    summaryAr: 'عطل في حساس المشتت الحراري أو دائرة قراءته باللوحة الخارجية.',
    causesAr: ['عطل حساس المشتت الحراري.', 'عطل دائرة كشف الحساس في لوحة التحكم.'],
    stepsAr: ['افحص حساس المشتت الحراري وتوصيله (CN921)، ثم دائرة الكشف على اللوحة.'],
    partAr: 'حساس المشتت / اللوحة الخارجية',
    titleFr: 'Surchauffe radiateur extérieur',
    summaryFr: 'Défaillance de la sonde radiateur extérieur ou de son circuit de mesure.',
    causesFr: ['Sonde radiateur défectueuse.', 'Circuit de détection sur la carte défectueux.'],
    stepsFr: ['Contrôler la sonde radiateur (CN921) puis le circuit de détection de la carte.'],
    partFr: 'Sonde radiateur / Carte ext.',
    titleEn: 'Overheated outdoor radiator',
    summaryEn: 'Outdoor radiator sensor or detection circuit failure.',
    causesEn: ['Radiator sensor fails.', 'Detection circuit of the sensor on control panel fails.'],
    stepsEn: ['Check radiator sensor (CN921) and its detection circuit on the PCB.'],
    partEn: 'Radiator sensor / Outdoor PCB',
  },
  {
    code: '27',
    category: 'refrigerant',
    severity: 'critical',
    componentId: 'refrigerant_pipes',
    titleAr: 'حماية الضغط العالي المفرط للنظام',
    summaryAr: 'تفعيل مفتاح الضغط العالي أو تجاوز الضغط للحد المسموح.',
    causesAr: [
      'عطل مفتاح الضغط (Pressure switch).',
      'عطل دائرة كشف الضغط في لوحة التحكم.',
      'تجاوز قيمة الضغط الفعلية للحد الأقصى المسموح.',
    ],
    stepsAr: [
      'قِس الضغط الفعلي للنظام بالمانومتر (R410A: max discharge 4.15 MPa).',
      'افحص مفتاح الضغط (CN920) واستمرارية أسلاكه ودائرة الكشف باللوحة.',
    ],
    partAr: 'مفتاح الضغط العالي / دائرة الكشف',
    titleFr: 'Protection haute pression système excessive',
    summaryFr: 'Pression du circuit excessive ou défaut du pressostat haute pression.',
    causesFr: [
      'Pressostat défectueux.',
      'Circuit de détection du pressostat sur la carte défectueux.',
      'Pression système réelle supérieure à la limite.',
    ],
    stepsFr: [
      'Mesurer la pression réelle au manomètre (R410A : max refoulement 4,15 MPa).',
      'Contrôler le pressostat (CN920), son câblage et le circuit de détection sur la carte.',
    ],
    partFr: 'Pressostat HP / Circuit détection',
    titleEn: 'Too high system pressure protection',
    summaryEn: 'High pressure switch tripped or pressure exceeded limit.',
    causesEn: [
      'Pressure switch fails.',
      'Pressure detection switch circuit on control panel fails.',
      'Measured system pressure exceeds the limit.',
    ],
    stepsEn: [
      'Measure actual system pressure (R410A max discharge: 4.15 MPa).',
      'Check pressure switch (CN920) and detection circuit on PCB.',
    ],
    partEn: 'Pressure switch / Detection circuit',
  },
  {
    code: '33',
    category: 'sensors',
    severity: 'warning',
    componentId: 'room_sensor',
    titleAr: 'عطل حساس حرارة الغرفة الداخلية',
    summaryAr: 'يُكتشف العطل عند قطع أو قصر حساس الغرفة لأكثر من 5 ثوانٍ.',
    causesAr: [
      'ارتخاء حساس حرارة الغرفة الداخلية.',
      'تلف حساس حرارة الغرفة الداخلية.',
      'عطل لوحة التحكم الداخلية.',
    ],
    stepsAr: [
      'افحص فيشة وتوصيل حساس الغرفة TH2 (X201).',
      'قِس المقاومة (5.372 kΩ @ 25°C، R0=15 kΩ، B=3450).',
      'إذا كان الحساس سليماً، استبدل اللوحة الداخلية.',
    ],
    partAr: 'حساس حرارة الغرفة (15 kΩ @ 0°C)',
    measAr: [
      { label: 'مقاومة الحساس @ 25°C', expected: '5.372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'جهد AD @ 25°C (5.1 kΩ)', expected: '2.435 V DC' },
    ],
    titleFr: 'Défaut sonde température ambiante intérieure',
    summaryFr: 'Détecté lorsque la sonde d’ambiance intérieure est coupée ou en court-circuit pendant plus de 5 s.',
    causesFr: [
      'Sonde de température ambiante intérieure desserrée.',
      'Sonde de température ambiante intérieure défectueuse.',
      'Carte de commande intérieure défectueuse.',
    ],
    stepsFr: [
      'Contrôler le connecteur TH2 (X201).',
      'Mesurer la résistance (5,372 kΩ @ 25 °C ; R0=15 kΩ, B=3450).',
      'Si la sonde est bonne, remplacer la carte intérieure.',
    ],
    partFr: 'Sonde ambiance int. (15 kΩ @ 0°C)',
    measFr: [
      { label: 'Résistance sonde @ 25 °C', expected: '5,372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'Tension AD @ 25 °C (5,1 kΩ)', expected: '2,435 V DC' },
    ],
    titleEn: 'Indoor room temperature sensor failure',
    summaryEn: 'Detected when the indoor room temperature sensor is open or shorted for over 5 seconds.',
    causesEn: [
      'Indoor room temperature sensor loose.',
      'Indoor room temperature sensor failure.',
      'Indoor control board failure.',
    ],
    stepsEn: [
      'Check connector TH2 (X201).',
      'Measure resistance (5.372 kΩ @ 25 °C; R0=15 kΩ, B=3450).',
      'If sensor is normal, replace indoor control board.',
    ],
    partEn: 'Room sensor (15 kΩ @ 0°C)',
    measEn: [
      { label: 'Sensor resistance @ 25 °C', expected: '5.372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'AD voltage @ 25 °C (5.1 kΩ)', expected: '2.435 V DC' },
    ],
  },
  {
    code: '34',
    category: 'sensors',
    severity: 'warning',
    componentId: 'evap_sensor',
    titleAr: 'عطل حساس ملف المبخر الداخلي',
    summaryAr: 'يُكتشف العطل عند قطع أو قصر حساس المبادل الحراري الداخلي لأكثر من 5 ثوانٍ.',
    causesAr: [
      'ارتخاء حساس ملف المبخر الداخلي.',
      'تلف حساس ملف المبخر الداخلي.',
      'عطل لوحة التحكم الداخلية.',
    ],
    stepsAr: [
      'افحص فيشة وتوصيل حساس المبخر TH1 (X202).',
      'قِس المقاومة (5.372 kΩ @ 25°C، R0=15 kΩ، B=3450).',
      'إذا كان الحساس سليماً، استبدل اللوحة الداخلية.',
    ],
    partAr: 'حساس ملف المبخر (15 kΩ @ 0°C)',
    measAr: [
      { label: 'مقاومة الحساس @ 25°C', expected: '5.372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'جهد AD @ 25°C (5.1 kΩ)', expected: '2.435 V DC' },
    ],
    titleFr: 'Défaut sonde batterie intérieure (évaporateur)',
    summaryFr: 'Détecté lorsque la sonde d’échangeur intérieur est coupée ou en court-circuit pendant plus de 5 s.',
    causesFr: [
      'Sonde de batterie intérieure desserrée.',
      'Sonde de batterie intérieure défectueuse.',
      'Carte de commande intérieure défectueuse.',
    ],
    stepsFr: [
      'Contrôler le connecteur TH1 (X202).',
      'Mesurer la résistance (5,372 kΩ @ 25 °C ; R0=15 kΩ, B=3450).',
      'Si la sonde est conforme, remplacer la carte intérieure.',
    ],
    partFr: 'Sonde évaporateur (15 kΩ @ 0°C)',
    measFr: [
      { label: 'Résistance sonde @ 25 °C', expected: '5,372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'Tension AD @ 25 °C (5,1 kΩ)', expected: '2,435 V DC' },
    ],
    titleEn: 'Indoor coil temperature sensor failure',
    summaryEn: 'Detected when indoor heat exchanger sensor is open or shorted for over 5 seconds.',
    causesEn: [
      'Indoor coil temperature sensor loose.',
      'Indoor coil temperature sensor failure.',
      'Indoor control board failure.',
    ],
    stepsEn: [
      'Check connector TH1 (X202).',
      'Measure resistance (5.372 kΩ @ 25 °C; R0=15 kΩ, B=3450).',
      'If sensor is normal, replace indoor control board.',
    ],
    partEn: 'Indoor coil sensor (15 kΩ @ 0°C)',
    measEn: [
      { label: 'Sensor resistance @ 25 °C', expected: '5.372 kΩ (R0=15 kΩ, B=3450)' },
      { label: 'AD voltage @ 25 °C (5.1 kΩ)', expected: '2.435 V DC' },
    ],
  },
  {
    code: '36',
    category: 'communication',
    severity: 'critical',
    componentId: 'comm_cable',
    titleAr: 'فشل اتصال بين الوحدة الداخلية والخارجية',
    summaryAr: 'انقطاع تبادل البيانات بين اللوحة الداخلية والخارجية (مطابق لأسباب الكود 7).',
    causesAr: [
      'ارتخاء أو تلف كابل الاتصال.',
      'توصيل خاطئ أو مرتخٍ بين لوحة الفلتر واللوحة الخارجية أو لوحة التوصيل.',
      'عطل اللوحة الداخلية أو PFC أو لوحة القدرة أو اللوحة الخارجية.',
    ],
    stepsAr: [
      'افحص كابل 1(N) / 2(L) / 3(SI) وتوصيلات لوحة الفلتر.',
      'قِس الجهد بين SI وN (يتذبذب 0V – 24V).',
      'استخدم Jumper CN804 الأزرق لاختبار الوحدة الخارجية منفردة (50–55Hz).',
    ],
    partAr: 'كابل الاتصال / لوحة الفلتر / اللوحتان',
    measAr: [
      { label: 'إشارة الاتصال (SI – N)', expected: 'تذبذب 0V – 24V' },
    ],
    titleFr: 'Défaut de communication unités intérieure et extérieure',
    summaryFr: 'Perte de communication UI / UE (mêmes causes que le code 7).',
    causesFr: [
      'Câble de communication desserré ou défectueux.',
      'Connexion incorrecte/desserrée carte filtre / carte extérieure / bornier.',
      'Carte intérieure, PFC, alimentation ou carte extérieure défectueuse.',
    ],
    stepsFr: [
      'Contrôler le câble 1(N) / 2(L) / 3(SI) et les connexions de la carte filtre.',
      'Mesurer entre SI et N (fluctuation 0 V – 24 V).',
      'Shunter CN804 bleu pour tester l’UE indépendamment (50–55 Hz).',
    ],
    partFr: 'Câble com. / Carte filtre / Cartes UI & UE',
    measFr: [
      { label: 'Signal comm. (SI – N)', expected: 'Fluctuation 0V – 24V' },
    ],
    titleEn: 'Communication failure between indoor and outdoor unit',
    summaryEn: 'Loss of indoor/outdoor communication (same causes as code 7).',
    causesEn: [
      'Communication cable loose or failed.',
      'Filter board wiring to outdoor PCB or terminal incorrect/loose.',
      'Indoor PCB, PFC, power board, or outdoor PCB failure.',
    ],
    stepsEn: [
      'Check 1(N) / 2(L) / 3(SI) cable and filter board wiring.',
      'Measure SI–N voltage (fluctuates 0V–24V).',
      'Short blue jumper CN804 to test ODU standalone (50–55 Hz).',
    ],
    partEn: 'Comm cable / Filter board / PCBs',
    measEn: [
      { label: 'Comm signal (SI – N)', expected: 'Fluctuates 0V – 24V' },
    ],
  },
  {
    code: '38',
    category: 'pcb',
    severity: 'critical',
    componentId: 'indoor_pcb',
    titleAr: 'عطل ذاكرة EEPROM الداخلية',
    summaryAr: 'يُكتشف عند عدم تطابق بيانات الإعدادات بعد فحص ذاتي للـ EEPROM مرتين.',
    causesAr: ['ارتخاء شريحة EEPROM.', 'تلف لوحة التحكم الداخلية.'],
    stepsAr: ['تحقق من تثبيت شريحة EEPROM، أو استبدل اللوحة الداخلية.'],
    partAr: 'شريحة EEPROM / اللوحة الداخلية',
    titleFr: 'Défaut EEPROM intérieure',
    summaryFr: 'Détecté lorsque les paramètres ne correspondent pas après deux auto-contrôles EEPROM.',
    causesFr: ['Puce EEPROM desserrée.', 'Carte de commande intérieure défectueuse.'],
    stepsFr: ['Vérifier la mise en place de la puce EEPROM ou remplacer la carte intérieure.'],
    partFr: 'EEPROM / Carte intérieure',
    titleEn: 'Indoor EEPROM failure',
    summaryEn: 'Detected when settings data mismatch after EEPROM self-check twice.',
    causesEn: ['EEPROM chip loose.', 'Indoor control board failure.'],
    stepsEn: ['Check EEPROM chip seating or replace indoor control board.'],
    partEn: 'EEPROM chip / Indoor PCB',
  },
  {
    code: '39',
    category: 'fan',
    severity: 'warning',
    componentId: 'indoor_fan',
    titleAr: 'عمل غير طبيعي لمحرك المروحة الداخلية',
    summaryAr: 'خلل في دوران أو إشارة تغذية راجعة محرك المروحة الداخلية.',
    causesAr: [
      'وجود عائق يمنع دوران المروحة الداخلية.',
      'ارتخاء توصيل كابل محرك المروحة.',
      'تلف محرك المروحة الداخلية.',
      'تلف لوحة التحكم الداخلية.',
    ],
    stepsAr: [
      'تأكد من دوران البلاور بحرية وعدم وجود عائق.',
      'افحص فيشة الموتور (DC 7 أطراف: 1 أحمر Vm +310V، 4 أسود GND، 5 أبيض Vcc +15V، 6 أزرق FG، 7 أصفر Vsp 0–6.5V).',
      'عند تدوير المحرك يدوياً دورة كاملة، يجب أن يتكرر الجهد بين الأصفر وGND بين 0V و5V DC.',
    ],
    partAr: 'موتور مروحة داخلية / اللوحة الداخلية',
    titleFr: 'Fonctionnement anormal du ventilateur intérieur',
    summaryFr: 'Anomalie de rotation ou de retour vitesse du moteur ventilateur intérieur.',
    causesFr: [
      'Obstacle bloquant le ventilateur intérieur.',
      'Câble moteur desserré.',
      'Moteur de ventilateur intérieur défectueux.',
      'Carte de commande intérieure défectueuse.',
    ],
    stepsFr: [
      'Vérifier la libre rotation de la turbine.',
      'Contrôler le connecteur DC 7 broches (1 Rouge Vm +310V, 4 Noir GND, 5 Blanc Vcc +15V, 6 Bleu FG, 7 Jaune Vsp 0–6,5V).',
      'En tournant lentement le rotor, mesurer Jaune–GND (oscillation 0 V / 5 V DC).',
    ],
    partFr: 'Moteur ventilateur intérieur / Carte UI',
    titleEn: 'Indoor fan motor running abnormally',
    summaryEn: 'Abnormal speed or feedback from the indoor fan motor.',
    causesEn: [
      'Something blocking the indoor fan motor.',
      'Fan motor cord loose.',
      'Fan motor failure.',
      'Indoor control board failure.',
    ],
    stepsEn: [
      'Spin blower wheel by hand to ensure no obstruction.',
      'Check 7-pin DC connector (1 Red Vm +310V, 4 Black GND, 5 White Vcc +15V, 6 Blue FG, 7 Yellow Vsp 0–6.5V).',
      'Rotate shaft 1+ turn and verify Yellow–GND repeats 0V and 5V DC.',
    ],
    partEn: 'Indoor fan motor / Indoor PCB',
  },
  {
    code: '41',
    category: 'electrical',
    severity: 'critical',
    componentId: 'indoor_pcb',
    titleAr: 'عطل حماية التأريض بالوحدة الداخلية',
    summaryAr: 'يظهر العطل عند عدم اكتشاف إشارة التأريض بعد تشغيل الجهاز.',
    causesAr: ['تلف لوحة التحكم الداخلية.'],
    stepsAr: ['تحقق من سلامة توصيل الأرضي، وإذا كان سليماً استبدل لوحة التحكم الداخلية.'],
    partAr: 'لوحة التحكم الداخلية / التأريض',
    titleFr: 'Défaut protection mise à la terre intérieure',
    summaryFr: 'Déclenché lorsque le signal de mise à la terre n’est pas détecté après la mise sous tension.',
    causesFr: ['Carte de commande intérieure défectueuse.'],
    stepsFr: ['Vérifier le raccordement de terre puis remplacer la carte de commande intérieure si nécessaire.'],
    partFr: 'Carte intérieure / Terre',
    titleEn: 'Indoor grounding protection failure',
    summaryEn: 'Occurs when grounding signal is not detected after power ON.',
    causesEn: ['Indoor control board failure.'],
    stepsEn: ['Verify ground connection, then replace indoor control board if needed.'],
    partEn: 'Indoor PCB / Grounding',
  },
];

function buildCodes(brandId: string, prefix: string, series: string): ErrorCode[] {
  return RAW_HISENSE.map((item) => ({
    id: `${prefix}-${item.code.toLowerCase()}`,
    brandId,
    code: item.code,
    series,
    systemType: 'split',
    unitTypes: ['إنفرتر', 'سبليت'],
    title: item.titleAr,
    category: item.category,
    severity: item.severity,
    componentId: item.componentId,
    summary: item.summaryAr,
    causes: item.causesAr,
    checkSteps: item.stepsAr,
    safetyNote: SAFETY_AR,
    commonPart: item.partAr,
    ledBlink: buildLedBlink(item.code, 'ar'),
    measurements: toMeasurements(item.measAr, 'ar') ?? [],
  }));
}

function buildLocaleMap(
  prefix: string,
  lang: 'fr' | 'en'
): Record<string, HisenseLocaleEntry> {
  const out: Record<string, HisenseLocaleEntry> = {};
  for (const item of RAW_HISENSE) {
    out[`${prefix}-${item.code.toLowerCase()}`] =
      lang === 'fr'
        ? {
            title: item.titleFr,
            summary: item.summaryFr,
            causes: item.causesFr,
            checkSteps: item.stepsFr,
            safetyNote: SAFETY_FR,
            commonPart: item.partFr,
            ledBlink: buildLedBlink(item.code, 'fr'),
            measurements: toMeasurements(item.measFr, 'fr'),
          }
        : {
            title: item.titleEn,
            summary: item.summaryEn,
            causes: item.causesEn,
            checkSteps: item.stepsEn,
            safetyNote: SAFETY_EN,
            commonPart: item.partEn,
            ledBlink: buildLedBlink(item.code, 'en'),
            measurements: toMeasurements(item.measEn, 'en'),
          };
  }
  return out;
}

export const HISENSE_SMART_CODES: ErrorCode[] = buildCodes(
  'hisense',
  'his-sdc',
  'Smart DC Inverter'
);
export const HISENSE_SMART_FR = buildLocaleMap('his-sdc', 'fr');
export const HISENSE_SMART_EN = buildLocaleMap('his-sdc', 'en');

export const GEANT_ERA_PLUS_CODES: ErrorCode[] = buildCodes(
  'geant',
  'gea-era',
  'ERA PLUS'
);
export const GEANT_ERA_PLUS_FR = buildLocaleMap('gea-era', 'fr');
export const GEANT_ERA_PLUS_EN = buildLocaleMap('gea-era', 'en');
