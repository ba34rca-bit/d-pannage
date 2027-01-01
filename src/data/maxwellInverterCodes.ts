import type {
  AcComponentId,
  ErrorCode,
  FaultCategory,
  MeasurementCheck,
  SeverityLevel,
} from '../types';

export interface MaxwellTextPack {
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

export interface MaxwellFlashRow {
  flash: string;
  code: string;
  group: 'fault' | 'protection' | 'drive';
  ar: string;
  fr: string;
  en: string;
}

type RawMaxwellEntry = {
  code: string;
  flash: string;
  group: 'fault' | 'protection' | 'drive';
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  ar: string;
  fr: string;
  en: string;
  causesAr: string[];
  causesFr: string[];
  causesEn: string[];
  stepsAr: string[];
  stepsFr: string[];
  stepsEn: string[];
  partAr: string;
  partFr: string;
  partEn: string;
  measurementsAr?: MeasurementCheck[];
  measurementsFr?: MeasurementCheck[];
  measurementsEn?: MeasurementCheck[];
};

const SAFETY_AR =
  'افصل التيار الكهربائي الرئيسي وانتظر 5 دقائق على الأقل لتفريغ مكثفات لوحة الإنفرتر قبل لمس أي مكونات داخلية.';
const SAFETY_FR =
  'Couper l’alimentation principale et attendre au moins 5 minutes la décharge des condensateurs Inverter avant toute intervention interne.';
const SAFETY_EN =
  'Disconnect main power and wait at least 5 minutes for Inverter capacitors to discharge before touching internal components.';

const RAW_MAXWELL_ENTRIES: RawMaxwellEntry[] = [
  // ===================== INDOOR / COMM FAULTS (Image 1) =====================
  {
    code: 'EE',
    flash: '25',
    group: 'fault',
    category: 'pcb',
    severity: 'critical',
    componentId: 'indoor_pcb',
    ar: 'عطل ذاكرة EEPROM بالوحدة الداخلية',
    fr: 'Défaut mémoire EEPROM unité intérieure',
    en: 'Indoor unit EEPROM fault',
    causesAr: ['تلف اللوحة الإلكترونية الرئيسية للوحدة الداخلية (IDU Main PCB).'],
    causesFr: ['Carte électronique principale intérieure (IDU Main PCB) endommagée.'],
    causesEn: ['IDU main PCB is damaged.'],
    stepsAr: [
      'افصل الكهرباء لمدة 5 دقائق ثم أعد التشغيل للتأكد من ثبات العطل.',
      'افحص تغذية اللوحة الداخلية وتأكد من عدم وجود رطوبة أو آثار حرق.',
      'استبدل اللوحة الإلكترونية الرئيسية للوحدة الداخلية (IDU Main PCB).',
    ],
    stepsFr: [
      'Couper le secteur 5 minutes puis remettre sous tension pour confirmer le défaut.',
      'Vérifier l’alimentation de la carte intérieure (absence d’humidité ou de brûlure).',
      'Remplacer la carte électronique principale intérieure (IDU Main PCB).',
    ],
    stepsEn: [
      'Power off for 5 minutes and restart to verify the fault persists.',
      'Inspect IDU main PCB power rails and check for moisture or burn marks.',
      'Replace with a new IDU main PCB.',
    ],
    partAr: 'لوحة إلكترونية داخلية (IDU PCB)',
    partFr: 'Carte principale intérieure (IDU PCB)',
    partEn: 'IDU main PCB',
  },
  {
    code: 'F0',
    flash: '26',
    group: 'fault',
    category: 'fan',
    severity: 'critical',
    componentId: 'indoor_fan',
    ar: 'عطل موتور مروحة الوحدة الداخلية',
    fr: 'Défaut moteur ventilateur unité intérieure',
    en: 'Indoor fan motor fault',
    causesAr: [
      'انسداد أو انحشار ميكانيكي في مروحة الوحدة الداخلية.',
      'تلف موتور المروحة الداخلية.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    causesFr: [
      'Turbine/ventilateur intérieur bloqué mécaniquement.',
      'Moteur ventilateur intérieur endommagé.',
      'Carte principale intérieure (IDU PCB) endommagée.',
    ],
    causesEn: [
      'IDU fan is blocked.',
      'IDU fan motor is damaged.',
      'IDU main PCB is damaged.',
    ],
    stepsAr: [
      'نظف وأزل أي عائق يمنع دوران المروحة الداخلية بحرية.',
      'افحص موصل موتور المروحة واستبدل الموتور إذا كان تالفاً.',
      'إذا كان الموتور سليماً استبدل اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    stepsFr: [
      'Nettoyer et dégager tout obstacle bloquant le ventilateur intérieur.',
      'Contrôler le connecteur et remplacer le moteur ventilateur intérieur si défectueux.',
      'Si le moteur est bon, remplacer la carte principale intérieure (IDU PCB).',
    ],
    stepsEn: [
      'Clean and remove any obstruction blocking the fan.',
      'Check the motor connector and replace with a new IDU fan motor if faulty.',
      'If the motor is normal, replace with a new IDU main PCB.',
    ],
    partAr: 'موتور مروحة داخلية / لوحة داخلية',
    partFr: 'Moteur ventilateur intérieur / PCB IDU',
    partEn: 'IDU fan motor / IDU main PCB',
  },
  {
    code: 'E1',
    flash: '27',
    group: 'fault',
    category: 'pcb',
    severity: 'critical',
    componentId: 'indoor_pcb',
    ar: 'عطل إشارة التقاطع الصفري (Zero Crossing) باللوحة الداخلية',
    fr: 'Défaut passage par zéro (Zero Crossing) PCB intérieure',
    en: 'Indoor PCB Zero crossing fault',
    causesAr: ['تلف اللوحة الإلكترونية الرئيسية للوحدة الداخلية (IDU Main PCB).'],
    causesFr: ['Carte électronique principale intérieure (IDU PCB) endommagée.'],
    causesEn: ['IDU main PCB is damaged.'],
    stepsAr: [
      'افحص استقرار جهد التغذية الكهربائية الواصل للوحدة الداخلية.',
      'افصل القاطع الرئيسي وأعد التشغيل بعد 5 دقائق.',
      'استبدل اللوحة الإلكترونية الرئيسية للوحدة الداخلية (IDU Main PCB).',
    ],
    stepsFr: [
      'Vérifier la stabilité de la tension d’alimentation de l’unité intérieure.',
      'Couper le disjoncteur 5 minutes puis remettre sous tension.',
      'Remplacer la carte électronique principale intérieure (IDU PCB).',
    ],
    stepsEn: [
      'Check mains supply voltage stability at the indoor unit.',
      'Power cycle the unit after waiting 5 minutes.',
      'Replace with a new IDU main PCB.',
    ],
    partAr: 'لوحة إلكترونية داخلية (IDU PCB)',
    partFr: 'Carte principale intérieure (IDU PCB)',
    partEn: 'IDU main PCB',
  },
  {
    code: 'F3',
    flash: '28',
    group: 'fault',
    category: 'sensors',
    severity: 'warning',
    componentId: 'evap_sensor',
    ar: 'عطل حساس ملف المبخر الداخلي (Indoor Coil Sensor)',
    fr: 'Défaut sonde batterie évaporateur intérieure',
    en: 'Indoor coil sensor fault',
    causesAr: [
      'حساس ملف المبخر مفصول أو به قصر أو قطع في الدائرة.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    causesFr: [
      'Sonde échangeur intérieur débranchée, en court-circuit ou circuit ouvert.',
      'Carte principale intérieure (IDU PCB) endommagée.',
    ],
    causesEn: [
      'IDU coil sensor is loose, short circuit or open circuit.',
      'IDU main PCB is damaged.',
    ],
    stepsAr: [
      'إذا كان الموصل مرتخياً أعد توصيله بإحكام؛ وإذا كان به قصر أو قطع استبدل حساس المبخر الداخلي.',
      'قس مقاومة الحساس عند درجة حرارة معروفة للتأكد من سلامته.',
      'إذا كان الحساس سليماً استبدل اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    stepsFr: [
      'Si le connecteur est lâche, le rebrancher ; en cas de court-circuit ou coupure, remplacer la sonde batterie.',
      'Mesurer la résistance ohmique de la sonde à température connue.',
      'Si la sonde est conforme, remplacer la carte principale intérieure (IDU PCB).',
    ],
    stepsEn: [
      'If loose, reconnect securely; if short or open circuit, replace with a new IDU coil sensor.',
      'Measure thermistor resistance at known temperature.',
      'If normal, replace with a new IDU main PCB.',
    ],
    partAr: 'حساس مبخر داخلي / لوحة داخلية',
    partFr: 'Sonde évaporateur / PCB IDU',
    partEn: 'IDU coil sensor / IDU main PCB',
  },
  {
    code: 'F1',
    flash: '29',
    group: 'fault',
    category: 'sensors',
    severity: 'warning',
    componentId: 'room_sensor',
    ar: 'عطل حساس درجة حرارة الغرفة الداخلية',
    fr: 'Défaut sonde température ambiance intérieure',
    en: 'Indoor room temperature sensor fault',
    causesAr: [
      'حساس حرارة الغرفة مفصول أو به قصر أو قطع في الدائرة.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    causesFr: [
      'Sonde d’ambiance intérieure débranchée, en court-circuit ou circuit ouvert.',
      'Carte principale intérieure (IDU PCB) endommagée.',
    ],
    causesEn: [
      'IDU room temperature sensor is loose, short circuit or open circuit.',
      'IDU main PCB is damaged.',
    ],
    stepsAr: [
      'إذا كان الموصل مرتخياً أعد توصيله بإحكام؛ وإذا كان به قصر أو قطع استبدل حساس حرارة الغرفة.',
      'قس مقاومة الحساس عند درجة حرارة الغرفة للتأكد من مطابقتها.',
      'إذا كان الحساس سليماً استبدل اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    stepsFr: [
      'Si le connecteur est lâche, le rebrancher ; en cas de court-circuit ou coupure, remplacer la sonde ambiance.',
      'Mesurer la résistance ohmique de la sonde à température ambiante.',
      'Si la sonde est conforme, remplacer la carte principale intérieure (IDU PCB).',
    ],
    stepsEn: [
      'If loose, reconnect securely; if short or open circuit, replace with a new IDU room temperature sensor.',
      'Measure thermistor resistance at ambient temperature.',
      'If normal, replace with a new IDU main PCB.',
    ],
    partAr: 'حساس حرارة الغرفة / لوحة داخلية',
    partFr: 'Sonde ambiance intérieure / PCB IDU',
    partEn: 'IDU room temperature sensor / IDU main PCB',
  },
  {
    code: 'EF',
    flash: '1',
    group: 'fault',
    category: 'pcb',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل ذاكرة EEPROM بالوحدة الخارجية',
    fr: 'Défaut mémoire EEPROM unité extérieure',
    en: 'Outdoor unit EEPROM fault',
    causesAr: ['تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية (ODU Main PCB).'],
    causesFr: ['Carte électronique principale extérieure (ODU Main PCB) endommagée.'],
    causesEn: ['ODU main PCB is damaged.'],
    stepsAr: [
      'افصل الكهرباء لمدة 5 دقائق ثم أعد التشغيل للتأكد من ثبات العطل.',
      'استبدل اللوحة الإلكترونية الرئيسية للوحدة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Couper le secteur 5 minutes puis remettre sous tension pour confirmer.',
      'Remplacer la carte électronique principale extérieure (ODU Main PCB).',
    ],
    stepsEn: [
      'Power off for 5 minutes and restart to verify the fault persists.',
      'Replace with a new ODU main PCB.',
    ],
    partAr: 'لوحة إلكترونية خارجية (ODU PCB)',
    partFr: 'Carte principale extérieure (ODU PCB)',
    partEn: 'ODU main PCB',
  },
  {
    code: 'F6',
    flash: '2',
    group: 'fault',
    category: 'communication',
    severity: 'critical',
    componentId: 'comm_cable',
    ar: 'عطل الاتصال بين الوحدة الداخلية والخارجية',
    fr: 'Défaut de communication intérieure / extérieure',
    en: 'Indoor and outdoor communication fault',
    causesAr: [
      'توصيل أسلاك الربط بين الداخلية والخارجية بترتيب خاطئ أثناء التركيب.',
      'سوء تلامس بين كابل الربط والروزتة (Terminal Block).',
      'تلف أو قطع في كابل الربط بين الوحدتين.',
      'عدم خروج الجهد المقنن للخارجية أو تلف اللوحة الداخلية.',
      'تلف اللوحة الإلكترونية للوحدة الخارجية.',
    ],
    causesFr: [
      'Câble d’interconnexion UI/UE branché dans le mauvais ordre.',
      'Mauvais contact entre le câble de liaison et le bornier.',
      'Câble de liaison endommagé ou coupé.',
      'Absence de tension nominale vers l’UE ou carte intérieure endommagée.',
      'Carte électronique extérieure (ODU PCB) endommagée.',
    ],
    causesEn: [
      'IDU and ODU connecting wire connected in wrong order during installation.',
      'Poor contact between connecting wire cable and terminal block.',
      'Connecting wire is damaged.',
      'No ODU rated voltage output or IDU main PCB is damaged.',
      'ODU main PCB is damaged.',
    ],
    stepsAr: [
      'تأكد من ترتيب أسلاك الربط بين الوحدتين ومطابقتها للروزتة.',
      'أعد شد الأسلاك جيداً على نقاط التوصيل.',
      'استبدل كابل الربط إذا كان تالفاً أو مقطوعاً.',
      'افحص جهد التغذية أو استبدل اللوحة الداخلية (IDU PCB).',
      'إذا استمر العطل استبدل اللوحة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Vérifier que le câble d’interconnexion respecte l’ordre correct des bornes.',
      'Resserrer correctement toutes les bornes de connexion.',
      'Remplacer le câble d’interconnexion s’il est endommagé.',
      'Vérifier la tension d’alimentation ou remplacer la carte intérieure (IDU PCB).',
      'Remplacer la carte extérieure (ODU PCB) si le défaut persiste.',
    ],
    stepsEn: [
      'Check the connecting wire to confirm correct order.',
      'Reconnect and tighten terminals well.',
      'Replace with a new connecting wire if damaged.',
      'Check power supply voltage or replace with a new IDU main PCB.',
      'Replace with a new ODU main PCB.',
    ],
    partAr: 'كابل اتصال / لوحة داخلية أو خارجية',
    partFr: 'Câble communication / PCB IDU ou ODU',
    partEn: 'Connecting wire / IDU or ODU PCB',
  },
  {
    code: 'F8',
    flash: '3',
    group: 'fault',
    category: 'communication',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل الاتصال بين لوحة التغذية ولوحة القيادة (Driver Board)',
    fr: 'Défaut communication carte alimentation / carte pilote',
    en: 'Main board and driver board communication fault',
    causesAr: ['انقطاع أو خلل في الاتصال بين لوحة القدرة ولوحة القيادة لمدة 3 دقائق متواصلة.'],
    causesFr: ['Communication anormale entre carte alimentation et carte pilote pendant 3 min.'],
    causesEn: ['Communication between power board and drive board is abnormal (judged for 3 min).'],
    stepsAr: [
      'افحص كابل/موصل الاتصال بين لوحة التغذية ولوحة القيادة.',
      'أعد تشغيل الجهاز بعد فصل الكهرباء 5 دقائق.',
      'استبدل اللوحة الإلكترونية الرئيسية للوحدة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Contrôler le connecteur de liaison entre carte puissance et carte pilote.',
      'Couper le secteur 5 minutes puis remettre sous tension.',
      'Remplacer la carte principale extérieure (ODU Main PCB).',
    ],
    stepsEn: [
      'Inspect the communication connector between power board and drive board.',
      'Power cycle after waiting 5 minutes.',
      'Replace with a new ODU main PCB.',
    ],
    partAr: 'لوحة إلكترونية خارجية (ODU PCB)',
    partFr: 'Carte principale extérieure (ODU PCB)',
    partEn: 'ODU main PCB',
  },

  // ===================== OUTDOOR / COMPRESSOR FAULTS (Image 4) =====================
  {
    code: 'E4',
    flash: '4',
    group: 'fault',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    ar: 'بدء تشغيل الضاغط غير طبيعي (فقدان فاز أو عكس ترتيب)',
    fr: 'Démarrage compresseur anormal (perte ou inversion phase)',
    en: 'Compressor starting abnormal (Phase failure, reverse)',
    causesAr: [
      'ارتخاء أو تلف أسلاك توصيل الضاغط بالوحدة الخارجية.',
      'خطأ في ترتيب أسلاك توصيل الضاغط (U, V, W).',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية.',
    ],
    causesFr: [
      'Câble du compresseur extérieur desserré ou endommagé.',
      'Ordre des fils du compresseur (U, V, W) incorrect.',
      'Carte principale extérieure (ODU PCB) endommagée.',
    ],
    causesEn: [
      'ODU compressor connecting wire is loose or damaged.',
      'ODU compressor connecting wire sequence is wrong.',
      'ODU main PCB is damaged.',
    ],
    stepsAr: [
      'أعد توصيل أسلاك الضاغط بإحكام أو استبدلها عند التلف.',
      'تأكد من تطابق ترتيب أسلاك الضاغط (U, V, W).',
      'إذا كانت الأسلاك سليمة استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Reconnecter fermement ou remplacer le câble du compresseur.',
      'Vérifier la séquence de câblage U, V, W du compresseur.',
      'Si le câblage est bon, remplacer la carte principale extérieure (ODU PCB).',
    ],
    stepsEn: [
      'Connect the wire well, or replace with a new compressor connecting wire.',
      'Check the ODU compressor connecting wire sequence.',
      'Replace with a new ODU main PCB.',
    ],
    partAr: 'أسلاك الضاغط / لوحة خارجية (ODU PCB)',
    partFr: 'Câblage compresseur / PCB extérieure',
    partEn: 'Compressor harness / ODU main PCB',
  },
  {
    code: 'E3',
    flash: '5',
    group: 'fault',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    ar: 'خروج الضاغط عن التزامن (Out of Step Fault)',
    fr: 'Défaut perte de synchronisme compresseur (Out of step)',
    en: 'Compressor out of step fault',
    causesAr: ['تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية (ODU Main PCB).'],
    causesFr: ['Carte électronique principale extérieure (ODU PCB) endommagée.'],
    causesEn: ['ODU main PCB is damaged.'],
    stepsAr: [
      'افصل الكهرباء وانتظر 5 دقائق ثم أعد التشغيل.',
      'تأكد من سلامة توصيلات الضاغط وضغط الدائرة.',
      'استبدل اللوحة الإلكترونية الرئيسية للوحدة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Couper le courant 5 minutes puis redémarrer.',
      'Vérifier les connexions compresseur et les pressions circuit.',
      'Remplacer la carte principale extérieure (ODU Main PCB).',
    ],
    stepsEn: [
      'Power off for 5 minutes and restart.',
      'Check compressor connections and system pressure.',
      'Replace with a new ODU main PCB.',
    ],
    partAr: 'لوحة إلكترونية خارجية (ODU PCB)',
    partFr: 'Carte principale extérieure (ODU PCB)',
    partEn: 'ODU main PCB',
  },
  {
    code: 'F9',
    flash: '6',
    group: 'fault',
    category: 'pcb',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل وحدة القدرة الذكية (IPM Module Fault)',
    fr: 'Défaut module de puissance intelligent (IPM)',
    en: 'IPM module fault (intelligent power module)',
    causesAr: ['تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية / وحدة IPM.'],
    causesFr: ['Carte principale extérieure / module IPM endommagé.'],
    causesEn: ['ODU main PCB is damaged.'],
    stepsAr: [
      'تحقق من عدم وجود قصر في ملفات الضاغط أو تهريب عزل مع الأرضي.',
      'تأكد من نظافة المشتت الحراري وتثبيت اللوحة بإحكام.',
      'استبدل اللوحة الإلكترونية الرئيسية للوحدة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Vérifier l’absence de court-circuit ou défaut d’isolement du compresseur.',
      'Contrôler le dissipateur thermique et la fixation de la carte.',
      'Remplacer la carte principale extérieure (ODU Main PCB).',
    ],
    stepsEn: [
      'Check compressor windings for short or ground fault.',
      'Inspect heatsink cleanliness and mounting.',
      'Replace with a new ODU main PCB.',
    ],
    partAr: 'لوحة خارجية (ODU PCB / IPM)',
    partFr: 'Carte extérieure (ODU PCB / IPM)',
    partEn: 'ODU main PCB / IPM',
  },
  {
    code: 'E0',
    flash: '7',
    group: 'fault',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    ar: 'عطل/حماية حرارة سطح الضاغط (Shell Roof)',
    fr: 'Défaut/protection température sommet compresseur',
    en: 'Compressor shell roof fault/protection',
    causesAr: [
      'ارتفاع مفرط في درجة حرارة قمة الضاغط أو تعطل وحدة قياس الحرارة.',
    ],
    causesFr: [
      'Température sommet du compresseur trop élevée ou panne du module de mesure.',
    ],
    causesEn: [
      'The top temperature of the compressor is too high or temperature acquisition module failure.',
    ],
    stepsAr: [
      'انتظر حتى يبرد الضاغط وافحص شحنة الغاز وتهوية الوحدة الخارجية.',
      'افحص موصل حساس/واقي قمة الضاغط.',
      'إذا تكرر العطل دون سخونة فعلية استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Laisser refroidir le compresseur et vérifier la charge gaz et la ventilation extérieure.',
      'Contrôler le connecteur de la sonde/sécurité sommet compresseur.',
      'Si le défaut persiste à froid, remplacer la carte extérieure (ODU Main PCB).',
    ],
    stepsEn: [
      'Let the compressor cool down and check refrigerant charge and outdoor airflow.',
      'Check the compressor top sensor/protector connector.',
      'If fault persists while cool, replace with a new ODU main PCB.',
    ],
    partAr: 'لوحة خارجية / واقي حرارة الضاغط',
    partFr: 'PCB extérieure / sécurité thermique compresseur',
    partEn: 'ODU main PCB',
  },
  {
    code: 'F5',
    flash: '8',
    group: 'fault',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس درجة حرارة الطرد (Exhaust Sensor)',
    fr: 'Défaut sonde température de refoulement',
    en: 'Exhaust temperature sensor fault',
    causesAr: [
      'حساس حرارة الطرد بالوحدة الخارجية مفصول أو به قصر أو قطع.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية.',
    ],
    causesFr: [
      'Sonde de refoulement extérieure débranchée, en court-circuit ou coupée.',
      'Carte principale extérieure (ODU PCB) endommagée.',
    ],
    causesEn: [
      'ODU exhaust temperature sensor is loose, short circuit or open circuit.',
      'ODU main PCB is damaged.',
    ],
    stepsAr: [
      'إذا كان الموصل مرتخياً أعد توصيله بإحكام؛ وإذا كان به قصر أو قطع استبدل حساس حرارة الطرد.',
      'إذا كان الحساس سليماً استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Si lâche, rebrancher ; en cas de court-circuit ou coupure, remplacer la sonde de refoulement.',
      'Si la sonde est bonne, remplacer la carte principale extérieure (ODU PCB).',
    ],
    stepsEn: [
      'If loose, reconnect securely; if short or open circuit, replace with a new ODU exhaust temperature sensor.',
      'If normal, replace with a new ODU main PCB.',
    ],
    partAr: 'حساس حرارة الطرد / لوحة خارجية',
    partFr: 'Sonde refoulement / PCB extérieure',
    partEn: 'ODU exhaust sensor / ODU main PCB',
  },
  {
    code: 'E5',
    flash: '9',
    group: 'fault',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس درجة حرارة السحب (Suction Sensor)',
    fr: 'Défaut sonde température d’aspiration',
    en: 'Suction temperature sensor fault',
    causesAr: [
      'حساس حرارة السحب مفصول أو به قصر أو قطع.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية.',
    ],
    causesFr: [
      'Sonde d’aspiration extérieure débranchée, en court-circuit ou coupée.',
      'Carte principale extérieure (ODU PCB) endommagée.',
    ],
    causesEn: [
      'ODU suction temperature sensor is loose, short circuit or open circuit.',
      'ODU main PCB is damaged.',
    ],
    stepsAr: [
      'إذا كان الموصل مرتخياً أعد توصيله بإحكام؛ وإذا كان به قصر أو قطع استبدل حساس حرارة السحب.',
      'إذا كان الحساس سليماً استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Si lâche, rebrancher ; en cas de court-circuit ou coupure, remplacer la sonde d’aspiration.',
      'Si la sonde est bonne, remplacer la carte principale extérieure (ODU PCB).',
    ],
    stepsEn: [
      'If loose, reconnect securely; if short or open circuit, replace with a new ODU suction temperature sensor.',
      'If normal, replace with a new ODU main PCB.',
    ],
    partAr: 'حساس حرارة السحب / لوحة خارجية',
    partFr: 'Sonde aspiration / PCB extérieure',
    partEn: 'ODU suction sensor / ODU main PCB',
  },
  {
    code: 'F4',
    flash: '10',
    group: 'fault',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس ملف المكثف الخارجي (Outdoor Coil Sensor)',
    fr: 'Défaut sonde batterie condenseur extérieure',
    en: 'Outdoor coil temperature sensor fault',
    causesAr: [
      'حساس ملف المكثف الخارجي مفصول أو به قصر أو قطع.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية.',
    ],
    causesFr: [
      'Sonde batterie condenseur débranchée, en court-circuit ou coupée.',
      'Carte principale extérieure (ODU PCB) endommagée.',
    ],
    causesEn: [
      'ODU coil temperature sensor is loose, short circuit or open circuit.',
      'ODU main PCB is damaged.',
    ],
    stepsAr: [
      'إذا كان الموصل مرتخياً أعد توصيله بإحكام؛ وإذا كان به قصر أو قطع استبدل حساس ملف المكثف.',
      'إذا كان الحساس سليماً استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Si lâche, rebrancher ; en cas de court-circuit ou coupure, remplacer la sonde condenseur.',
      'Si la sonde est bonne, remplacer la carte principale extérieure (ODU PCB).',
    ],
    stepsEn: [
      'If loose, reconnect securely; if short or open circuit, replace with a new ODU coil temperature sensor.',
      'If normal, replace with a new ODU main PCB.',
    ],
    partAr: 'حساس مكثف خارجي / لوحة خارجية',
    partFr: 'Sonde condenseur / PCB extérieure',
    partEn: 'ODU coil sensor / ODU main PCB',
  },
  {
    code: 'F2',
    flash: '11',
    group: 'fault',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس درجة حرارة الهواء الخارجي (Ambient Sensor)',
    fr: 'Défaut sonde température ambiante extérieure',
    en: 'Outdoor ambient temperature sensor fault',
    causesAr: [
      'حساس الهواء الخارجي مفصول أو به قصر أو قطع.',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الخارجية.',
    ],
    causesFr: [
      'Sonde ambiante extérieure débranchée, en court-circuit ou coupée.',
      'Carte principale extérieure (ODU PCB) endommagée.',
    ],
    causesEn: [
      'ODU ambient temperature sensor is loose, short circuit or open circuit.',
      'ODU main PCB is damaged.',
    ],
    stepsAr: [
      'إذا كان الموصل مرتخياً أعد توصيله بإحكام؛ وإذا كان به قصر أو قطع استبدل حساس الهواء الخارجي.',
      'إذا كان الحساس سليماً استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Si lâche, rebrancher ; en cas de court-circuit ou coupure, remplacer la sonde ambiante extérieure.',
      'Si la sonde est bonne, remplacer la carte principale extérieure (ODU PCB).',
    ],
    stepsEn: [
      'If loose, reconnect securely; if short or open circuit, replace with a new ODU ambient temperature sensor.',
      'If normal, replace with a new ODU main PCB.',
    ],
    partAr: 'حساس الهواء الخارجي / لوحة خارجية',
    partFr: 'Sonde air extérieur / PCB extérieure',
    partEn: 'ODU ambient sensor / ODU main PCB',
  },
  {
    code: 'E2',
    flash: '12',
    group: 'fault',
    category: 'fan',
    severity: 'critical',
    componentId: 'outdoor_fan',
    ar: 'عطل موتور مروحة الوحدة الخارجية (DC Fan Motor)',
    fr: 'Défaut moteur ventilateur extérieur (DC)',
    en: 'Outdoor DC fan motor fault',
    causesAr: [
      'تلف موتور المروحة الخارجية DC.',
      'تلف اللوحة الخارجية أو خطأ في إعداد موديل المروحة بذاكرة EEPROM.',
    ],
    causesFr: [
      'Moteur ventilateur DC extérieur défectueux.',
      'Carte extérieure endommagée ou sélection modèle ventilateur EEPROM incorrecte.',
    ],
    causesEn: [
      'DC fan motor fault.',
      'ODU main PCB is damaged or fan model selection in EEPROM is wrong.',
    ],
    stepsAr: [
      'تأكد من عدم وجود عائق ميكانيكي ثم استبدل موتور المروحة الخارجية DC.',
      'إذا استمر العطل استبدل اللوحة الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Vérifier l’absence d’obstacle mécanique puis remplacer le moteur ventilateur DC.',
      'Si le défaut persiste, remplacer la carte extérieure (ODU Main PCB).',
    ],
    stepsEn: [
      'Ensure no obstruction, then replace with a new DC fan motor.',
      'If fault persists, replace with a new ODU main PCB.',
    ],
    partAr: 'موتور مروحة خارجية DC / لوحة خارجية',
    partFr: 'Moteur ventilateur DC / PCB extérieure',
    partEn: 'Outdoor DC fan motor / ODU main PCB',
  },

  // ===================== E8, E9 (Image 3 top) =====================
  {
    code: 'E8',
    flash: '/',
    group: 'fault',
    category: 'refrigerant',
    severity: 'warning',
    componentId: 'refrigerant_pipes',
    ar: 'استثناء بالنظام الخارجي لمدة 30 دقيقة',
    fr: 'Anomalie système extérieur (30 min)',
    en: '30min Outdoor system exception',
    causesAr: [
      'درجة حرارة لوحة المبخر الداخلي أقل من القيمة المضبوطة خلال 5 دقائق من عمل الضاغط المتواصل.',
    ],
    causesFr: [
      'La température de l’échangeur intérieur reste inférieure au seuil pendant 5 min de marche continue du compresseur.',
    ],
    causesEn: [
      'Inner plate temperature is lower than the preset value within 5 minutes of continuous compressor operation.',
    ],
    stepsAr: [
      'تأكد من صحة موضع حساس حرارة الملف الداخلي وتثبيته الجيد.',
      'تحقق من شحنة غاز التبريد وأضف الفريون عند النقص بعد فحص التسريب.',
    ],
    stepsFr: [
      'Vérifier le bon positionnement de la sonde d’échangeur intérieur.',
      'Contrôler la charge frigorifique et recharger si nécessaire après recherche de fuite.',
    ],
    stepsEn: [
      'Check whether the position of the inner plate temperature sensor is correct.',
      'Add refrigerant (check for leaks first).',
    ],
    partAr: 'موضع حساس المبخر / شحنة غاز',
    partFr: 'Position sonde échangeur / charge gaz',
    partEn: 'Coil sensor position / refrigerant',
  },
  {
    code: 'E9',
    flash: '/',
    group: 'fault',
    category: 'pcb',
    severity: 'info',
    componentId: 'indoor_pcb',
    ar: 'عطل وحدة الواي فاي (WiFi Fault)',
    fr: 'Défaut module WiFi',
    en: 'WIFI fault',
    causesAr: [
      'عطل في وحدة الواي فاي (WiFi Module).',
      'تلف اللوحة الإلكترونية الرئيسية للوحدة الداخلية.',
    ],
    causesFr: [
      'Module WiFi défectueux.',
      'Carte électronique principale intérieure (IDU PCB) endommagée.',
    ],
    causesEn: [
      'WIFI module failure.',
      'IDU main PCB is damaged.',
    ],
    stepsAr: [
      'افحص موصل وحدة الواي فاي ثم استبدل وحدة WiFi جديدة.',
      'إذا استمر العطل استبدل اللوحة الإلكترونية الداخلية (IDU Main PCB).',
    ],
    stepsFr: [
      'Contrôler le connecteur WiFi puis remplacer le module WiFi.',
      'Si le défaut persiste, remplacer la carte principale intérieure (IDU PCB).',
    ],
    stepsEn: [
      'Inspect the WiFi connector and replace with a new WIFI module.',
      'Replace with a new IDU main PCB.',
    ],
    partAr: 'وحدة WiFi / لوحة داخلية',
    partFr: 'Module WiFi / PCB intérieure',
    partEn: 'WIFI module / IDU main PCB',
  },

  // ===================== PROTECTIONS (Images 3 & 2) =====================
  {
    code: 'PE',
    flash: '23',
    group: 'protection',
    category: 'sensors',
    severity: 'info',
    componentId: 'cond_sensor',
    ar: 'حماية ارتفاع حرارة الهواء الخارجي في وضع التدفئة',
    fr: 'Protection température ambiante extérieure élevée (Chauffage)',
    en: 'Heating outdoor ambient temperature over-high protection',
    causesAr: ['حالة طبيعية — حماية ذاتية للمكيف عند تشغيله بحمل عالٍ أو قراءة خاطئة للحساس.'],
    causesFr: ['Phénomène normal d’autoprotection (forte charge ou sonde décalée).'],
    causesEn: ['Normal self-protection phenomenon of the air conditioner.'],
    stepsAr: [
      'تحقق من ظروف التشغيل والحمل المرتفع.',
      'افحص حساس درجة حرارة الهواء الخارجي إذا كانت القراءة غير منطقية.',
    ],
    stepsFr: [
      'Vérifier les conditions de charge et de température extérieure.',
      'Contrôler la sonde ambiante extérieure si la lecture est aberrante.',
    ],
    stepsEn: [
      'System running in high load may trigger this protection.',
      'Check outdoor ambient sensor if reading is wrong.',
    ],
    partAr: 'حماية طبيعية / حساس خارجي',
    partFr: 'Protection normale / sonde extérieure',
    partEn: 'Normal protection / outdoor sensor',
  },
  {
    code: 'PA',
    flash: '22',
    group: 'protection',
    category: 'sensors',
    severity: 'info',
    componentId: 'cond_sensor',
    ar: 'حماية انخفاض حرارة الهواء الخارجي في وضع التبريد',
    fr: 'Protection température ambiante extérieure basse (Froid)',
    en: 'Cooling outdoor ambient temperature over-low protection',
    causesAr: ['حالة طبيعية — حماية ذاتية للمكيف عند انخفاض الحرارة الخارجية أو خطأ الحساس.'],
    causesFr: ['Phénomène normal d’autoprotection (température ext. basse ou sonde décalée).'],
    causesEn: ['Normal self-protection phenomenon of the air conditioner.'],
    stepsAr: [
      'تحقق من درجة حرارة الهواء الخارجي الفعلية.',
      'افحص حساس الهواء الخارجي إذا ظهر الخطأ في طقس دافئ.',
    ],
    stepsFr: [
      'Vérifier la température extérieure réelle.',
      'Contrôler la sonde ambiante extérieure si le code apparaît par temps chaud.',
    ],
    stepsEn: [
      'Verify actual outdoor ambient temperature.',
      'Check the outdoor sensor if reading is incorrect.',
    ],
    partAr: 'حماية طبيعية / حساس خارجي',
    partFr: 'Protection normale / sonde extérieure',
    partEn: 'Normal protection / outdoor sensor',
  },
  {
    code: 'P4',
    flash: '21',
    group: 'protection',
    category: 'sensors',
    severity: 'info',
    componentId: 'evap_sensor',
    ar: 'حماية ارتفاع حرارة الملف الداخلي في وضع التدفئة',
    fr: 'Protection surchauffe batterie intérieure (Chauffage)',
    en: 'Heating indoor coil overheat protection',
    causesAr: ['حالة طبيعية — حماية ذاتية للمكيف عند حمل مرتفع أو اتساخ الفلاتر أو خطأ الحساس.'],
    causesFr: ['Phénomène normal d’autoprotection (forte charge, filtre sale ou sonde).'],
    causesEn: ['Normal self-protection phenomenon of the air conditioner.'],
    stepsAr: [
      'نظف فلاتر الهواء الداخلية وتأكد من تدفق الهواء.',
      'افحص حساس ملف المبخر الداخلي إذا تكرر التوقف.',
    ],
    stepsFr: [
      'Nettoyer les filtres intérieurs et vérifier le flux d’air.',
      'Contrôler la sonde batterie intérieure si la protection persiste.',
    ],
    stepsEn: [
      'Clean indoor filters and check airflow.',
      'Check the indoor coil sensor if fault occurs abnormally.',
    ],
    partAr: 'تنظيف الفلتر / حساس مبخر',
    partFr: 'Filtre / sonde évaporateur',
    partEn: 'Air filter / indoor coil sensor',
  },
  {
    code: 'P6',
    flash: '20',
    group: 'protection',
    category: 'refrigerant',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'إيقاف حماية ارتفاع حرارة المكثف الخارجي بالتبريد',
    fr: 'Arrêt protection surchauffe condenseur (Froid)',
    en: 'Cooling outdoor coil overheat protection shutdown',
    causesAr: ['حالة طبيعية — حماية ذاتية للمكيف عند ارتفاع الحمل أو اتساخ المكثف أو خطأ الحساس.'],
    causesFr: ['Phénomène normal d’autoprotection (condenseur sale, forte charge ou sonde).'],
    causesEn: ['Normal self-protection phenomenon of the air conditioner.'],
    stepsAr: [
      'اغسل المكثف الخارجي وتأكد من عمل المروحة الخارجية وتهوية المكان.',
      'افحص حساس ملف المكثف الخارجي إذا تكرر التوقف.',
    ],
    stepsFr: [
      'Nettoyer le condenseur extérieur et contrôler le ventilateur.',
      'Vérifier la sonde batterie condenseur si la coupure se répète.',
    ],
    stepsEn: [
      'Clean the outdoor condenser and check fan airflow.',
      'Check the outdoor coil sensor if reading is wrong.',
    ],
    partAr: 'تنظيف المكثف / حساس خارجي',
    partFr: 'Condenseur / sonde extérieure',
    partEn: 'Condenser coil / outdoor sensor',
  },
  {
    code: 'P5',
    flash: '19',
    group: 'protection',
    category: 'refrigerant',
    severity: 'info',
    componentId: 'evap_sensor',
    ar: 'حماية منع التجمد للملف الداخلي في وضع التبريد',
    fr: 'Protection antigel batterie intérieure (Froid)',
    en: 'Cooling indoor coil anti-freezing protection',
    causesAr: ['حالة طبيعية — حماية ذاتية لمنع تكون الجليد على المبخر أو خطأ الحساس.'],
    causesFr: ['Phénomène normal d’autoprotection antigel (filtre sale, manque gaz ou sonde).'],
    causesEn: ['Normal self-protection phenomenon of the air conditioner.'],
    stepsAr: [
      'نظف الفلاتر وتأكد من عدم وجود انسداد بتدفق الهواء الداخلي.',
      'افحص شحنة الغاز وحساس المبخر الداخلي عند تكرار الحماية.',
    ],
    stepsFr: [
      'Nettoyer les filtres et vérifier la circulation d’air.',
      'Contrôler la charge frigorifique et la sonde évaporateur.',
    ],
    stepsEn: [
      'Clean filters and check indoor airflow.',
      'Check refrigerant charge and indoor coil sensor if persistent.',
    ],
    partAr: 'فلتر / شحنة غاز / حساس مبخر',
    partFr: 'Filtre / charge gaz / sonde évaporateur',
    partEn: 'Filter / refrigerant / indoor coil sensor',
  },
  {
    code: 'P1',
    flash: '18',
    group: 'protection',
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'حماية ارتفاع حرارة غاز الطرد (Exhaust Overheat)',
    fr: 'Protection surchauffe température de refoulement',
    en: 'Exhaust temperature overheat protection',
    causesAr: ['حالة طبيعية — حماية ذاتية عند تشغيل النظام بحمل مرتفع أو نقص غاز أو خطأ الحساس.'],
    causesFr: ['Phénomène normal d’autoprotection (forte charge, manque gaz ou sonde).'],
    causesEn: ['Normal self-protection phenomenon of the air conditioner.'],
    stepsAr: [
      'تحقق من شحنة الغاز ونظافة المكثف وتهوية الوحدة الخارجية.',
      'افحص حساس حرارة الطرد إذا كانت القراءة غير طبيعية.',
    ],
    stepsFr: [
      'Contrôler la charge en gaz et la propreté du condenseur.',
      'Vérifier la sonde de refoulement si la lecture est fausse.',
    ],
    stepsEn: [
      'Check refrigerant charge and condenser cleanliness.',
      'Check the exhaust temperature sensor if reading is wrong.',
    ],
    partAr: 'حساس الطرد / شحنة غاز',
    partFr: 'Sonde refoulement / charge gaz',
    partEn: 'Exhaust sensor / refrigerant charge',
  },
  {
    code: 'P9',
    flash: '17',
    group: 'protection',
    category: 'pcb',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    ar: 'حماية ارتفاع حرارة وحدة IPM',
    fr: 'Protection surchauffe module IPM',
    en: 'IPM over-high temperature protection',
    causesAr: ['حالة طبيعية — يعمل النظام بحمل مرتفع ودرجة حرارة المكونات الإلكترونية مرتفعة جداً.'],
    causesFr: ['Protection normale : forte charge, température des composants trop élevée.'],
    causesEn: ['Normal self-protection — system runs in high load and device temperature is too high.'],
    stepsAr: [
      'تأكد من نظافة المشتت الحراري للوحة الخارجية وتهوية الوحدة.',
      'افحص دوران مروحة الوحدة الخارجية والمعجون الحراري لوحدة IPM.',
    ],
    stepsFr: [
      'Vérifier la propreté du radiateur IPM et la ventilation extérieure.',
      'Contrôler le ventilateur extérieur et la pâte thermique IPM.',
    ],
    stepsEn: [
      'Inspect IPM heatsink cleanliness and outdoor unit ventilation.',
      'Check outdoor fan operation and IPM thermal paste.',
    ],
    partAr: 'تهوية / معجون حراري IPM',
    partFr: 'Ventilation / pâte thermique IPM',
    partEn: 'Heatsink / thermal paste / outdoor fan',
  },
  {
    code: 'P2',
    flash: '13',
    group: 'protection',
    category: 'electrical',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    ar: 'حماية زيادة تيار AC للوحدة الخارجية',
    fr: 'Protection surintensité AC unité extérieure',
    en: 'Outdoor AC current protection',
    causesAr: ['حالة طبيعية — يعمل النظام بحمل مرتفع والتيار المسحوب مرتفع جداً.'],
    causesFr: ['Protection normale : forte charge, courant absorbé trop élevé.'],
    causesEn: ['Normal self-protection — system runs in high load and current is too high.'],
    stepsAr: [
      'قس التيار المسحوب بالبنسة (Clamp Meter) وتحقق من الجهد الكهربائي.',
      'افحص نظافة المكثف وضغط الغاز بالنظام.',
    ],
    stepsFr: [
      'Mesurer le courant à la pince ampèremétrique et vérifier la tension.',
      'Contrôler la propreté du condenseur et la pression gaz.',
    ],
    stepsEn: [
      'Measure running amps with a clamp meter and check voltage.',
      'Inspect condenser cleanliness and refrigerant pressure.',
    ],
    partAr: 'فحص الأمبير / جهد التغذية',
    partFr: 'Contrôle intensité / tension secteur',
    partEn: 'Current / power supply check',
  },
  {
    code: 'P7',
    flash: '15',
    group: 'protection',
    category: 'electrical',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    ar: 'حماية ارتفاع/انخفاض جهد AC بالوحدة الخارجية',
    fr: 'Protection surtension/sous-tension AC extérieure',
    en: 'Outdoor unit over-high/over-low AC voltage protection',
    causesAr: ['جهد التغذية الكهربائية مرتفع جداً أو منخفض جداً عن النطاق المسموح.'],
    causesFr: ['Tension d’alimentation trop élevée ou trop basse.'],
    causesEn: ['Power supply voltage is too high or too low.'],
    stepsAr: [
      'افحص جهد التغذية الكهربائية — النطاق الطبيعي المسموح هو 136–276 V.',
      'استخدم منظم جهد (Stabilizer) إذا كان الشبكة غير مستقرة.',
    ],
    stepsFr: [
      'Vérifier la tension d’alimentation : plage autorisée 136–276 V.',
      'Installer un stabilisateur si le réseau est instable.',
    ],
    stepsEn: [
      'Check the power supply voltage — normal range is 136–276 V.',
      'Use a voltage stabilizer if mains voltage fluctuates.',
    ],
    partAr: 'جهد التغذية / منظم جهد',
    partFr: 'Tension secteur / stabilisateur',
    partEn: 'Power supply / voltage stabilizer',
    measurementsAr: [{ label: 'نطاق جهد التغذية المسموح', expectedValue: '136 – 276 V AC', tool: 'ملتيميتر (AC V)' }],
    measurementsFr: [{ label: 'Plage tension secteur autorisée', expectedValue: '136 – 276 V AC', tool: 'Multimètre (AC V)' }],
    measurementsEn: [{ label: 'Allowed supply voltage range', expectedValue: '136 – 276 V AC', tool: 'Multimeter (AC V)' }],
  },
  {
    code: 'P8',
    flash: '16',
    group: 'protection',
    category: 'electrical',
    severity: 'warning',
    componentId: 'outdoor_pcb',
    ar: 'حماية ارتفاع/انخفاض جهد DC بالوحدة الخارجية',
    fr: 'Protection surtension/sous-tension DC extérieure',
    en: 'Outdoor unit over-high/over-low DC voltage protection',
    causesAr: ['جهد التغذية الكهربائية مرتفع جداً أو منخفض جداً عن النطاق المسموح.'],
    causesFr: ['Tension d’alimentation trop élevée ou trop basse.'],
    causesEn: ['Power supply voltage is too high or too low.'],
    stepsAr: [
      'افحص جهد التغذية الكهربائية — النطاق الطبيعي المسموح هو 136–276 V.',
      'افحص سلامة مكثفات وقنطرة التقويم باللوحة الخارجية إذا كان جهد الدخل سليماً.',
    ],
    stepsFr: [
      'Vérifier la tension d’alimentation : plage autorisée 136–276 V.',
      'Si la tension secteur est correcte, contrôler l’étage redresseur/condensateurs.',
    ],
    stepsEn: [
      'Check the power supply voltage — normal range is 136–276 V.',
      'If mains is normal, check rectifier bridge and main DC capacitors.',
    ],
    partAr: 'جهد التغذية / لوحة خارجية',
    partFr: 'Tension secteur / PCB extérieure',
    partEn: 'Power supply / ODU PCB',
    measurementsAr: [{ label: 'نطاق جهد التغذية المسموح', expectedValue: '136 – 276 V AC', tool: 'ملتيميتر (AC V)' }],
    measurementsFr: [{ label: 'Plage tension secteur autorisée', expectedValue: '136 – 276 V AC', tool: 'Multimètre (AC V)' }],
    measurementsEn: [{ label: 'Allowed supply voltage range', expectedValue: '136 – 276 V AC', tool: 'Multimeter (AC V)' }],
  },
  {
    code: 'P0',
    flash: '14',
    group: 'protection',
    category: 'compressor',
    severity: 'warning',
    componentId: 'compressor',
    ar: 'حماية تيار فاز الضاغط (Compressor Phase Current)',
    fr: 'Protection courant de phase compresseur',
    en: 'Compressor phase current protection',
    causesAr: ['حالة طبيعية — يعمل النظام بحمل مرتفع وتيار الضاغط مرتفع جداً.'],
    causesFr: ['Protection normale : forte charge, courant compresseur trop élevé.'],
    causesEn: ['Normal self-protection — system runs in high load and current is too high.'],
    stepsAr: [
      'افحص الحمل الحراري ونظافة المكثف وضغط الغاز.',
      'دع الجهاز يبرد ثم أعد التشغيل مع مراقبة التيار بالبنسة.',
    ],
    stepsFr: [
      'Contrôler la charge, la propreté du condenseur et la pression.',
      'Laisser refroidir puis redémarrer en mesurant l’intensité.',
    ],
    stepsEn: [
      'Check thermal load, condenser cleanliness, and gas pressure.',
      'Allow cooling and restart while monitoring current.',
    ],
    partAr: 'فحص الحمل / الضاغط',
    partFr: 'Charge thermique / compresseur',
    partEn: 'Load check / compressor',
  },
  {
    code: 'P3',
    flash: '/',
    group: 'protection',
    category: 'refrigerant',
    severity: 'info',
    componentId: 'four_way_valve',
    ar: 'إشعار وضع التدفئة وإذابة الثلج (Defrosting Tips)',
    fr: 'Indication mode chauffage et dégivrage (Defrost)',
    en: 'Heating and defrosting tips',
    causesAr: ['ظاهرة طبيعية تماماً — المكيف في وضع التدفئة ودخل في دورة إذابة الثلج.'],
    causesFr: ['Phénomène normal : l’appareil en mode chauffage est entré en cycle de dégivrage.'],
    causesEn: ['Normal phenomenon — heating operation entered defrosting mode.'],
    stepsAr: [
      'لا يوجد عطل؛ انتظر اكتمال دورة إذابة الصقيع وسيعود المكيف للتدفئة تلقائياً.',
    ],
    stepsFr: [
      'Aucune panne : attendre la fin du cycle de dégivrage, le chauffage reprendra automatiquement.',
    ],
    stepsEn: [
      'No fault — wait for the defrosting cycle to finish; heating resumes automatically.',
    ],
    partAr: 'لا يتطلب قطع غيار (تشغيل طبيعي)',
    partFr: 'Aucune pièce (fonctionnement normal)',
    partEn: 'No part needed (normal operation)',
  },

  // ===================== DRIVE FAULTS (L1–L5, Image 2) =====================
  {
    code: 'L1',
    flash: '31',
    group: 'drive',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل ارتفاع جهد ناقل DC (Drive Bus Overvoltage)',
    fr: 'Défaut surtension bus continu (DC Drive Bus)',
    en: 'Drive bus overvoltage fault',
    causesAr: ['جهد ناقل DC (Bus Voltage) مرتفع جداً عن النطاق المسموح (150–380 V).'],
    causesFr: ['Tension bus continu (DC) trop élevée hors plage (150–380 V).'],
    causesEn: ['Bus voltage range is too high (normal: 150–380 V).'],
    stepsAr: [
      'افحص جهد ناقل DC؛ يجب أن يكون ضمن النطاق 150–380 V.',
      'افحص استقرار جهد التغذية الكهربائية الواصل للوحدة الخارجية.',
    ],
    stepsFr: [
      'Mesurer la tension du bus DC : plage normale 150–380 V.',
      'Vérifier la stabilité de la tension secteur sur l’unité extérieure.',
    ],
    stepsEn: [
      'Check the DC bus voltage — normal range is 150–380 V.',
      'Check mains supply stability at the outdoor unit.',
    ],
    partAr: 'جهد التغذية / لوحة خارجية',
    partFr: 'Tension secteur / PCB extérieure',
    partEn: 'Power supply / ODU main PCB',
    measurementsAr: [{ label: 'نطاق جهد Bus DC الطبيعي', expectedValue: '150 – 380 V DC', tool: 'ملتيميتر (DC V)' }],
    measurementsFr: [{ label: 'Plage tension Bus DC normale', expectedValue: '150 – 380 V DC', tool: 'Multimètre (DC V)' }],
    measurementsEn: [{ label: 'Normal DC bus voltage range', expectedValue: '150 – 380 V DC', tool: 'Multimeter (DC V)' }],
  },
  {
    code: 'L2',
    flash: '32',
    group: 'drive',
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل انخفاض جهد ناقل DC (Drive Bus Undervoltage)',
    fr: 'Défaut sous-tension bus continu (DC Drive Bus)',
    en: 'Undervoltage failure of drive bus',
    causesAr: ['جهد ناقل DC (Bus Voltage) خارج النطاق الطبيعي المسموح (150–380 V).'],
    causesFr: ['Tension bus continu (DC) hors plage normale (150–380 V).'],
    causesEn: ['Bus voltage is out of normal range (normal: 150–380 V).'],
    stepsAr: [
      'افحص جهد ناقل DC؛ يجب أن يكون ضمن النطاق 150–380 V.',
      'افحص التغذية الكهربائية وأطراف الروزتة ومكثفات اللوحة الخارجية.',
    ],
    stepsFr: [
      'Mesurer la tension du bus DC : plage normale 150–380 V.',
      'Contrôler l’alimentation secteur, les borniers et les condensateurs extérieurs.',
    ],
    stepsEn: [
      'Check the DC bus voltage — normal range is 150–380 V.',
      'Check mains supply, terminal tightness, and outdoor capacitors.',
    ],
    partAr: 'جهد التغذية / لوحة خارجية',
    partFr: 'Tension secteur / PCB extérieure',
    partEn: 'Power supply / ODU main PCB',
    measurementsAr: [{ label: 'نطاق جهد Bus DC الطبيعي', expectedValue: '150 – 380 V DC', tool: 'ملتيميتر (DC V)' }],
    measurementsFr: [{ label: 'Plage tension Bus DC normale', expectedValue: '150 – 380 V DC', tool: 'Multimètre (DC V)' }],
    measurementsEn: [{ label: 'Normal DC bus voltage range', expectedValue: '150 – 380 V DC', tool: 'Multimeter (DC V)' }],
  },
  {
    code: 'L3',
    flash: '33',
    group: 'drive',
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    ar: 'عطل فيضان/زيادة تيار الضاغط عند البدء (Overflow)',
    fr: 'Défaut dépassement courant démarrage compresseur (Overflow)',
    en: 'Compressor overflow fault',
    causesAr: [
      'عند بدء تشغيل الضاغط يكون تيار الفاز مرتفعاً جداً ويتجاوز نطاق العمل المسموح.',
    ],
    causesFr: [
      'Au démarrage du compresseur, le courant de phase dépasse la plage de fonctionnement autorisée.',
    ],
    causesEn: [
      'When the compressor starts, the phase current is too high and exceeds the working range.',
    ],
    stepsAr: [
      'تجنب بدء التشغيل تحت حمل حراري أو فرق ضغط مرتفع.',
      'افحص توازن ملفات الضاغط والعزل الأرضي وسلامة اللوحة الخارجية.',
    ],
    stepsFr: [
      'Éviter les démarrages sous forte charge ou différentiel de pression élevé.',
      'Contrôler les enroulements compresseur, l’isolement et la carte extérieure.',
    ],
    stepsEn: [
      'Check high-load startup conditions and allow pressures to equalize.',
      'Test compressor winding balance, insulation, and outdoor PCB.',
    ],
    partAr: 'ضاغط إنفرتر / لوحة خارجية',
    partFr: 'Compresseur Inverter / PCB extérieure',
    partEn: 'Inverter compressor / ODU PCB',
  },
  {
    code: 'L4',
    flash: '34',
    group: 'drive',
    category: 'pcb',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل قراءة/التقاط تيار الفاز (Phase Current Acquisition)',
    fr: 'Défaut acquisition courant de phase',
    en: 'Phase current acquisition fault',
    causesAr: ['يتعذر على وحدة التحكم الخارجية التقاط وقراءة قيمة تيار الفاز الصحيحة.'],
    causesFr: ['Le contrôleur extérieur ne parvient pas à lire la valeur correcte du courant de phase.'],
    causesEn: ['Outdoor controller cannot collect phase current value.'],
    stepsAr: [
      'افصل الكهرباء 5 دقائق ثم أعد التشغيل.',
      'إذا استمرت القراءة غير الطبيعية استبدل اللوحة الإلكترونية الخارجية (ODU Main PCB).',
    ],
    stepsFr: [
      'Couper le courant 5 minutes puis remettre sous tension.',
      'Si le défaut persiste, remplacer la carte principale extérieure (ODU PCB).',
    ],
    stepsEn: [
      'Power cycle after waiting 5 minutes.',
      'If outdoor controller still reads abnormal phase current, replace ODU main PCB.',
    ],
    partAr: 'لوحة إلكترونية خارجية (ODU PCB)',
    partFr: 'Carte principale extérieure (ODU PCB)',
    partEn: 'ODU main PCB',
  },
  {
    code: 'L5',
    flash: '35',
    group: 'drive',
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'أعطال قيادة أخرى للضاغط (Other Drive Fault)',
    fr: 'Autre défaut de pilotage compresseur',
    en: 'Other Drive Fault',
    causesAr: ['خلل غير طبيعي في دائرة قيادة الضاغط (Abnormal compressor drive).'],
    causesFr: ['Pilotage du compresseur anormal.'],
    causesEn: ['Abnormal compressor drive.'],
    stepsAr: [
      'افصل التغذية الكهربائية تماماً وانتظر 5 دقائق ثم حاول إعادة تشغيل الجهاز.',
      'إذا تكرر العطل افحص توصيلات الضاغط واللوحة الإلكترونية الخارجية.',
    ],
    stepsFr: [
      'Couper complètement l’alimentation 5 minutes puis essayer de redémarrer.',
      'Si le défaut revient, vérifier le câblage compresseur et la carte extérieure.',
    ],
    stepsEn: [
      'Try powering it off for 5 minutes and powering it up again.',
      'If recurring, inspect compressor wiring and ODU main PCB.',
    ],
    partAr: 'إعادة تشغيل / لوحة خارجية',
    partFr: 'Redémarrage / PCB extérieure',
    partEn: 'Reset / ODU main PCB',
  },
];

export const MAXWELL_INVERTER_CODES: ErrorCode[] = RAW_MAXWELL_ENTRIES.map((entry) => ({
  id: `max-inv-${entry.code.toLowerCase()}`,
  code: entry.code,
  brandId: 'maxwell',
  series: 'Inverter',
  model: 'KS12-M4JT3',
  category: entry.category,
  severity: entry.severity,
  componentId: entry.componentId,
  unitTypes: ['سبليت', 'إنفرتر'],
  title: entry.ar,
  summary: entry.causesAr.join(' • '),
  causes: entry.causesAr,
  checkSteps: entry.stepsAr,
  measurements: entry.measurementsAr ?? [],
  safetyNote: SAFETY_AR,
  commonPart: entry.partAr,
  ledBlink: entry.flash === '/' ? undefined : `وميض LED الخارجية: ${entry.flash} مرة`,
}));

export const MAXWELL_INVERTER_FR: Record<string, MaxwellTextPack> = Object.fromEntries(
  RAW_MAXWELL_ENTRIES.map((entry) => [
    `max-inv-${entry.code.toLowerCase()}`,
    {
      title: entry.fr,
      summary: entry.causesFr.join(' • '),
      causes: entry.causesFr,
      checkSteps: entry.stepsFr,
      safetyNote: SAFETY_FR,
      commonPart: entry.partFr,
      ledBlink: entry.flash === '/' ? undefined : `Clignotement LED ODU : ${entry.flash}×`,
      measurements: entry.measurementsFr,
    },
  ])
);

export const MAXWELL_INVERTER_EN: Record<string, MaxwellTextPack> = Object.fromEntries(
  RAW_MAXWELL_ENTRIES.map((entry) => [
    `max-inv-${entry.code.toLowerCase()}`,
    {
      title: entry.en,
      summary: entry.causesEn.join(' • '),
      causes: entry.causesEn,
      checkSteps: entry.stepsEn,
      safetyNote: SAFETY_EN,
      commonPart: entry.partEn,
      ledBlink: entry.flash === '/' ? undefined : `ODU LED flash: ${entry.flash}×`,
      measurements: entry.measurementsEn,
    },
  ])
);

export const MAXWELL_ODU_FLASH_TABLE: MaxwellFlashRow[] = [...RAW_MAXWELL_ENTRIES]
  .sort((a, b) => {
    const na = a.flash === '/' ? 999 : Number(a.flash);
    const nb = b.flash === '/' ? 999 : Number(b.flash);
    return na - nb;
  })
  .map((entry) => ({
    flash: entry.flash,
    code: entry.code,
    group: entry.group,
    ar: entry.ar,
    fr: entry.fr,
    en: entry.en,
  }));
