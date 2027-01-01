import type {
  AcComponentId,
  ErrorCode,
  FaultCategory,
  MeasurementCheck,
  SeverityLevel,
} from '../types';

export interface TribossInv2TextPack {
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  safetyNote: string;
  commonPart: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

export interface TribossInv2LedRow {
  code: string;
  group: 'fault' | 'protection';
  runningFlickers: number;
  timerState: 'light';
  ar: string;
  fr: string;
  en: string;
}

export interface TribossInv2MultiSplitRow {
  key: string;
  code: string;
  ar: string;
  fr: string;
  en: string;
  notesAr: string[];
  notesFr: string[];
  notesEn: string[];
}

type RawTribossInv2Entry = {
  code: string;
  group: 'fault' | 'protection';
  runningFlickers: number;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  ar: string;
  fr: string;
  en: string;
  summaryAr: string;
  summaryFr: string;
  summaryEn: string;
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
  'افصل التيار الكهربائي الرئيسي وانتظر تفريغ مكثفات لوحة الإنفرتر قبل فحص أو استبدال أي مكون كهربائي.';
const SAFETY_FR =
  'Couper l’alimentation principale et attendre la décharge des condensateurs Inverter avant toute intervention électrique.';
const SAFETY_EN =
  'Disconnect main power and wait for Inverter capacitors to discharge before inspecting or replacing electrical components.';

const SENSOR_STEPS_AR = [
  'تحقق مما إذا كانت مقاومة الحساس سليمة، وإلا فاستبدله.',
  'تحقق من عدم وجود قصر أو قطع في سلك الحساس، ومن إحكام توصيل القابس وعدم وجود لحام مفكوك أو بارد على لوحة التحكم الإلكترونية وأصلحه إن وُجد.',
  'إذا كان البندان 1 و2 سليمين، فالمكونات أو الدائرة المتكاملة تالفة ويجب استبدال لوحة التحكم الإلكترونية.',
];
const SENSOR_STEPS_FR = [
  'Vérifier que la résistance de la sonde est normale ; sinon la remplacer.',
  'Vérifier l’absence de court-circuit ou de coupure sur le fil de la sonde, le bon contact du connecteur et l’absence de soudure décollée ou sèche sur la carte électronique.',
  'Si les points 1 et 2 sont normaux, les composants ou le circuit intégré sont endommagés : remplacer la carte électronique.',
];
const SENSOR_STEPS_EN = [
  'Check whether the resistance of sensor is normal, otherwise replace it.',
  'Check whether the sensor wire is short circuit or open circuit, whether the plug is well contacted, and whether there is welding off or rosin joint on the electric control board; repair if any.',
  'When 1 and 2 are both normal, the components or integrated circuit is damaged and the electric control board should be replaced.',
];

const SENSOR_CAUSES_AR = [
  'تلف الحساس أو تغير مقاومته عن القيمة الطبيعية.',
  'قصر أو قطع في سلك الحساس أو ارتخاء القابس أو لحام بارد على اللوحة.',
  'تلف مكونات أو دائرة متكاملة في لوحة التحكم الإلكترونية.',
];
const SENSOR_CAUSES_FR = [
  'Sonde défectueuse ou résistance hors valeur normale.',
  'Court-circuit, fil coupé, connecteur mal enclenché ou soudure froide sur la carte.',
  'Composants ou circuit intégré endommagés sur la carte électronique.',
];
const SENSOR_CAUSES_EN = [
  'Abnormal sensor resistance.',
  'Short/open sensor wire, loose plug contact, or welding off / rosin joint on PCB.',
  'Damaged components or integrated circuit on electric control board.',
];

const PROT_TEMP_STEPS_AR = [
  'تحقق من أن نظام التكييف والضغط طبيعيان.',
  'تحقق من عدم وجود خلل في الحساس وسلك توصيله ودائرة الكشف.',
];
const PROT_TEMP_STEPS_FR = [
  'Vérifier que le circuit frigorifique et la pression sont normaux.',
  'Vérifier si la sonde, son câble de liaison et le circuit de détection sont normaux.',
];
const PROT_TEMP_STEPS_EN = [
  'Check whether the air condition system and pressure are normal.',
  'Check whether the sensor, connecting wire of the sensor and the detection circuit are abnormal.',
];

const RAW_TRIBOSS_INV2_ENTRIES: RawTribossInv2Entry[] = [
  {
    code: 'F1',
    group: 'fault',
    runningFlickers: 1,
    category: 'communication',
    severity: 'critical',
    componentId: 'comm_cable',
    ar: 'عطل اتصال بين الوحدتين الداخلية والخارجية',
    fr: 'Défaut de communication',
    en: 'Communication fault',
    summaryAr: 'خلل في ربط L و N وخط الاتصال أو إشارة الاتصال نصف الموجة (18V–30V AC) أو تداخل خارجي.',
    summaryFr: 'Défaut de raccordement L/N/communication, signal 18–30 V AC demi-onde absent ou interférence externe.',
    summaryEn: 'Loss or failure of communication between indoor and outdoor units (18V–30AC half-wave signal).',
    causesAr: [
      'عدم مطابقة توصيل L و N وخط الاتصال واحد لواحد بين الداخلية والخارجية.',
      'تلف دائرة الاتصال في اللوحة الداخلية أو الخارجية أو غياب إشارة 18V–30V AC نصف الموجة.',
      'انطفاء لمبة LED على لوحة الطاقة بالوحدة الخارجية.',
      'تداخل كهربائي أو خارجي يؤثر على الوحدة.',
    ],
    causesFr: [
      'Raccordement L, N et fil de communication non correspondant unité par unité.',
      'Circuit de communication endommagé sur la carte intérieure/extérieure ou signal 18–30 V AC absent.',
      'LED de la carte d’alimentation extérieure éteinte.',
      'Interférence externe perturbant l’unité.',
    ],
    causesEn: [
      'Outdoor and indoor units not connected one-to-one on L, N and communication line.',
      'Damaged communication circuit on indoor/outdoor PCB or missing 18V–30AC half-wave signal.',
      'LED on the outdoor power board is off.',
      'External interference affecting the unit.',
    ],
    stepsAr: [
      'تحقق من أن توصيل الوحدة الخارجية والداخلية هو واحد لواحد، وإلا أوصل خط L و N وخط الاتصال بينهما واحد لواحد.',
      'قس الجهد بين خط التعادل (N) وخط الاتصال وتأكد أنه إشارة نصف موجة 18V–30V AC، وتحقق من سلامة دائرة الاتصال باللوحتين الداخلية والخارجية وإلا فاستبدلها.',
      'تحقق من أن لمبة LED على لوحة الطاقة الخارجية مضاءة، وإلا فاستبدل لوحة التحكم الإلكترونية.',
      'تحقق مما إذا كان العطل ناتجاً عن تداخل خارجي، وإن وُجد فحدد مصدر التداخل وأزله.',
    ],
    stepsFr: [
      'Vérifier que la connexion entre unité extérieure et intérieure est bien un-à-un (L, N et fil de communication).',
      'Mesurer la tension entre le neutre et la ligne de communication (signal demi-onde 18–30 V AC) et vérifier le circuit de communication int./ext. ; remplacer si endommagé.',
      'Vérifier si la LED sur la carte d’alimentation extérieure est allumée ; sinon remplacer la carte électronique.',
      'Vérifier l’absence d’interférence externe et éliminer la source si présente.',
    ],
    stepsEn: [
      'Check whether the connection of the outdoor unit and indoor unit is one to one, otherwise connect L, N and communication line one to one.',
      'Measure whether the voltage between the zero line and the communication line is 18V–30AC half-wave signal; check communication circuit on indoor/outdoor electric control board and replace if damaged.',
      'Check whether the LED on the outdoor power board is on, otherwise replace the electric control board.',
      'Check whether the unit is abnormal due to external interference; if so, find and remove the interfering source.',
    ],
    partAr: 'كابل الاتصال / لوحة التحكم الداخلية أو الخارجية',
    partFr: 'Câble de communication / carte électronique int. ou ext.',
    partEn: 'Communication line / indoor or outdoor electric control board',
    measurementsAr: [
      {
        label: 'جهد الاتصال (N ↔ Comm)',
        expectedValue: '18V – 30V AC (إشارة نصف موجة)',
        tool: 'ملتيميتر (AC V)',
      },
    ],
    measurementsFr: [
      {
        label: 'Signal communication (N ↔ Comm)',
        expectedValue: '18 – 30 V AC (demi-onde)',
        tool: 'Multimètre (AC V)',
      },
    ],
    measurementsEn: [
      {
        label: 'Zero line to comm. line',
        expectedValue: '18V–30AC half-wave signal',
        tool: 'Multimeter (AC V)',
      },
    ],
  },
  {
    code: 'F2',
    group: 'fault',
    runningFlickers: 2,
    category: 'sensors',
    severity: 'warning',
    componentId: 'room_sensor',
    ar: 'عطل حساس درجة حرارة الغرفة (المحيط)',
    fr: 'Défaut sonde température ambiante',
    en: 'Ambient temp. sensor fault',
    summaryAr: 'خلل في مقاومة أو سلك أو دائرة قراءة حساس درجة حرارة الجو المحيط.',
    summaryFr: 'Anomalie sur la résistance, le fil ou la détection de la sonde ambiante.',
    summaryEn: 'Abnormal reading, wiring, or PCB circuit for the ambient temperature sensor.',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس درجة حرارة الغرفة / لوحة التحكم الإلكترونية',
    partFr: 'Sonde ambiante / carte électronique',
    partEn: 'Ambient temp. sensor / electric control board',
  },
  {
    code: 'F3',
    group: 'fault',
    runningFlickers: 3,
    category: 'sensors',
    severity: 'warning',
    componentId: 'evap_sensor',
    ar: 'عطل حساس أنبوب ملف الوحدة الداخلية (الدخول، الوسط، الخروج)',
    fr: 'Défaut sonde batterie intérieure (entrée, milieu, sortie)',
    en: 'Coil pipe temp. sensor of indoor unit fault (inlet, middle, outlet)',
    summaryAr: 'خلل في حساس ملف المبخر الداخلي (نقطة الدخول أو الوسط أو الخروج).',
    summaryFr: 'Défaut d’une sonde d’échangeur intérieur (entrée, milieu ou sortie).',
    summaryEn: 'Fault on indoor unit coil pipe temperature sensor (inlet, middle, or outlet).',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس ملف المبخر الداخلي / لوحة التحكم الإلكترونية',
    partFr: 'Sonde batterie intérieure / carte électronique',
    partEn: 'Indoor coil pipe sensor / electric control board',
  },
  {
    code: 'F4',
    group: 'fault',
    runningFlickers: 4,
    category: 'fan',
    severity: 'warning',
    componentId: 'indoor_fan',
    ar: 'عطل محرك مروحة الوحدة الداخلية',
    fr: 'Défaut moteur ventilateur unité intérieure',
    en: 'Fan motor of indoor unit fault',
    summaryAr: 'ضعف توصيل قابس المحرك أو تلف محرك المروحة الداخلية أو تلف الترياك/مكونات اللوحة.',
    summaryFr: 'Mauvais contact connecteur, moteur intérieur endommagé ou triac/composants de carte HS.',
    summaryEn: 'Loose motor plug, damaged indoor fan motor, or damaged controllable silicon/PCB components.',
    causesAr: [
      'ضعف اتصال قابس سلك المحرك بالمقبس.',
      'تلف محرك المروحة الداخلية.',
      'تلف السيليكون المتحكم (ترياك) أو مكونات أخرى على لوحة التحكم الإلكترونية.',
    ],
    causesFr: [
      'Mauvais contact entre la fiche du moteur et le connecteur.',
      'Moteur de ventilateur intérieur endommagé.',
      'Triac (silicium commandé) ou composants de la carte électronique endommagés.',
    ],
    causesEn: [
      'Poor contact of motor wire plug and socket.',
      'Damaged indoor fan motor.',
      'Damaged controllable silicon or other components on electric control board.',
    ],
    stepsAr: [
      'تحقق من إحكام اتصال قابس سلك المحرك بالمقبس.',
      'تحقق مما إذا كان المحرك الداخلي تالفاً، واستبدله إذا كان تالفاً.',
      'تحقق مما إذا كان السيليكون المتحكم (ترياك) والمكونات الأخرى على اللوحة تالفة، واستبدل الترياك أو لوحة التحكم الإلكترونية عند التلف.',
    ],
    stepsFr: [
      'Vérifier que la fiche du moteur et la prise sont bien en contact.',
      'Vérifier si le moteur intérieur est endommagé et le remplacer si besoin.',
      'Vérifier le triac et les autres composants sur la carte électronique ; remplacer le triac ou la carte si endommagés.',
    ],
    stepsEn: [
      'Check whether the contact of the plug of the motor wire and socket is well.',
      'Check whether the indoor motor is damaged; replace it if damaged.',
      'Check whether the controllable silicon and other components on the electric control board are damaged; replace the controllable silicon or board if damaged.',
    ],
    partAr: 'محرك المروحة الداخلية / الترياك / لوحة التحكم',
    partFr: 'Moteur ventilateur intérieur / triac / carte électronique',
    partEn: 'Indoor fan motor / controllable silicon / electric control board',
  },
  {
    code: 'F5',
    group: 'fault',
    runningFlickers: 5,
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل موديول الوحدة الخارجية (IPM)',
    fr: 'Défaut module unité extérieure (IPM)',
    en: 'Module of outdoor unit fault',
    summaryAr: 'خلل في توصيل الضاغط أو تثبيت وحدة IPM على المبدد الحراري أو تلف الضاغط/IPM.',
    summaryFr: 'Défaut connexion compresseur, fixation IPM/radiateur, compresseur ou module IPM hors service.',
    summaryEn: 'Outdoor IPM module fault involving compressor wiring, heatsink mounting, compressor, or IPM.',
    causesAr: [
      'توصيل غير محكم للضاغط.',
      'تثبيت غير محكم بين موديول IPM والمبدد الحراري.',
      'تلف الضاغط.',
      'خلل في موديول القدرة IPM.',
    ],
    causesFr: [
      'Connexion du compresseur non fiable.',
      'Fixation insuffisante entre le module IPM et le radiateur.',
      'Compresseur défectueux.',
      'Module IPM anormal.',
    ],
    causesEn: [
      'Unreliable compressor connection.',
      'Loose fixation between IPM module and radiator.',
      'Faulty compressor.',
      'Abnormal IPM module.',
    ],
    stepsAr: [
      'تحقق من أن توصيل الضاغط محكم وموثوق، وإلا فأعد توصيله بإحكام.',
      'تحقق من أن التثبيت بين موديول IPM والمبدد الحراري محكم.',
      'تحقق من سلامة الضاغط، وإلا فاستبدله.',
      'تحقق مما إذا كان موديول IPM غير طبيعي، وإلا فاستبدله.',
    ],
    stepsFr: [
      'Vérifier la fiabilité de la connexion du compresseur et la resserrer si nécessaire.',
      'Vérifier que la fixation entre le module IPM et le radiateur est ferme.',
      'Vérifier l’état du compresseur ; le remplacer si défectueux.',
      'Vérifier si le module IPM est anormal ; le remplacer si nécessaire.',
    ],
    stepsEn: [
      'Check whether the connection of the compressor is reliable, otherwise connect firmly again.',
      'Check whether the fixation between the IPM module and the radiator is firm.',
      'Check whether the compressor is well, otherwise replace it.',
      'Check whether the IPM module is abnormal, otherwise replace it.',
    ],
    partAr: 'موديول IPM / الضاغط / كابل الضاغط',
    partFr: 'Module IPM / compresseur / câblage compresseur',
    partEn: 'IPM module / compressor / compressor harness',
  },
  {
    code: 'F6',
    group: 'fault',
    runningFlickers: 6,
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس درجة الحرارة الخارجية',
    fr: 'Défaut sonde température ambiante extérieure',
    en: 'Ambient temp. sensor of outdoor fault',
    summaryAr: 'خلل في مقاومة أو سلك أو دائرة قراءة حساس حرارة الجو الخارجي.',
    summaryFr: 'Défaut de résistance, câblage ou circuit de mesure de la sonde ambiante extérieure.',
    summaryEn: 'Outdoor ambient temperature sensor fault.',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس الجو الخارجي / لوحة التحكم',
    partFr: 'Sonde ambiante extérieure / carte électronique',
    partEn: 'Outdoor ambient sensor / electric control board',
  },
  {
    code: 'F7',
    group: 'fault',
    runningFlickers: 7,
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس أنبوب ملف الوحدة الخارجية',
    fr: 'Défaut sonde batterie unité extérieure',
    en: 'Coil pipe temp. sensor of outdoor unit fault',
    summaryAr: 'خلل في حساس ملف المكثف بالوحدة الخارجية أو توصيله أو لوحة التحكم.',
    summaryFr: 'Défaut de la sonde batterie extérieure, de son câblage ou de la carte.',
    summaryEn: 'Outdoor unit coil pipe temperature sensor fault.',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس ملف المكثف الخارجي / لوحة التحكم',
    partFr: 'Sonde batterie extérieure / carte électronique',
    partEn: 'Outdoor coil pipe sensor / electric control board',
  },
  {
    code: 'F8',
    group: 'fault',
    runningFlickers: 8,
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس حرارة سحب الضاغط',
    fr: 'Défaut sonde aspiration compresseur',
    en: 'Suction temp. sensor of compressor fault',
    summaryAr: 'خلل في حساس درجة حرارة ماسورة سحب الضاغط أو أسلاكه أو دائرة القراءة.',
    summaryFr: 'Défaut de la sonde de température d’aspiration du compresseur.',
    summaryEn: 'Compressor suction temperature sensor fault.',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس سحب الضاغط / لوحة التحكم',
    partFr: 'Sonde aspiration compresseur / carte électronique',
    partEn: 'Compressor suction sensor / electric control board',
  },
  {
    code: 'F9',
    group: 'fault',
    runningFlickers: 9,
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس حرارة طرد الضاغط',
    fr: 'Défaut sonde refoulement compresseur',
    en: 'Discharge temp. sensor of compressor fault',
    summaryAr: 'خلل في حساس درجة حرارة ماسورة طرد الضاغط أو أسلاكه أو لوحة التحكم.',
    summaryFr: 'Défaut de la sonde de température de refoulement du compresseur.',
    summaryEn: 'Compressor discharge temperature sensor fault.',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس طرد الضاغط / لوحة التحكم',
    partFr: 'Sonde refoulement compresseur / carte électronique',
    partEn: 'Compressor discharge sensor / electric control board',
  },
  {
    code: 'FA',
    group: 'fault',
    runningFlickers: 10,
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل ملف حث (محث) التيار أو الجهد',
    fr: 'Défaut inductance de courant ou de tension',
    en: 'Inductor of current or voltage fault',
    summaryAr: 'تلف محث قياس/تصفية التيار أو الجهد على الوحدة الخارجية.',
    summaryFr: 'Inductance (self/réactance) de courant ou de tension endommagée.',
    summaryEn: 'Current or voltage inductor is damaged.',
    causesAr: ['تلف ملف حث التيار أو الجهد.'],
    causesFr: ['Inductance de courant ou de tension endommagée.'],
    causesEn: ['Current or voltage inductor has been damaged.'],
    stepsAr: [
      'تحقق مما إذا كان محث التيار أو الجهد تالفاً، ويجب استبداله في حال وجود عطل.',
    ],
    stepsFr: [
      'Vérifier si l’inductance de courant ou de tension est endommagée ; la remplacer en cas de défaut.',
    ],
    stepsEn: [
      'Check whether inductor of current or voltage has been damaged; replace if faulty.',
    ],
    partAr: 'محث التيار / محث الجهد (Reactor / Inductor)',
    partFr: 'Inductance de courant ou de tension',
    partEn: 'Current or voltage inductor',
  },
  {
    code: 'FC',
    group: 'fault',
    runningFlickers: 11,
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل قيادة (تشغيل) الضاغط',
    fr: 'Défaut commande (drive) compresseur',
    en: 'Compressor drive fault',
    summaryAr: 'فشل أو خلل في تشغيل الضاغط أو توصيله أو مكونات لوحة التحكم.',
    summaryFr: 'Anomalie de démarrage/commande du compresseur, de sa connexion ou de la carte.',
    summaryEn: 'Compressor drive abnormality involving connection or PCB components.',
    causesAr: [
      'خلل في تشغيل الضاغط.',
      'توصيل غير موثوق للضاغط.',
      'تلف مكونات على لوحة التحكم الإلكترونية.',
    ],
    causesFr: [
      'Fonctionnement anormal du compresseur.',
      'Connexion compresseur non fiable.',
      'Composants endommagés sur la carte électronique.',
    ],
    causesEn: [
      'Abnormal compressor operation.',
      'Unreliable compressor connection.',
      'Damaged components on the electric control board.',
    ],
    stepsAr: [
      'أعد تشغيل الطاقة وتحقق من أن عمل الضاغط طبيعي.',
      'تحقق من موثوقية توصيل الضاغط وأصلحه إن لزم الأمر.',
      'تحقق من عدم تلف مكونات لوحة التحكم الإلكترونية، واستبدل المكونات أو اللوحة إذا كانت تالفة.',
    ],
    stepsFr: [
      'Remettre sous tension et vérifier que le compresseur fonctionne normalement.',
      'Vérifier la fiabilité de la connexion du compresseur et réparer si nécessaire.',
      'Vérifier si des composants sur la carte électronique sont endommagés ; remplacer les composants ou la carte.',
    ],
    stepsEn: [
      'Power on again and check that operation of the compressor is normal.',
      'Check whether the connection of the compressor is reliable, otherwise repair.',
      'Check whether components on the electric control board are damaged; replace components or board if damaged.',
    ],
    partAr: 'لوحة التحكم الخارجية / كابل الضاغط',
    partFr: 'Carte électronique extérieure / connexion compresseur',
    partEn: 'Electric control board / compressor connection',
  },
  {
    code: 'FD',
    group: 'fault',
    runningFlickers: 12,
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'عطل فقدان طور أو ترتيب الأطوار (فازات)',
    fr: 'Défaut manque de phase ou ordre des phases',
    en: 'Phase lacking or phase sequence fault',
    summaryAr: 'نقص في أحد أطوار التغذية أو عكس ترتيب الفازات الكهربائية.',
    summaryFr: 'Phase manquante ou inversion de l’ordre des phases sur l’alimentation.',
    summaryEn: 'Missing power phase or reversed phase sequence.',
    causesAr: ['خلل في جهد كابل التغذية أو فقدان فاز أو عكس ترتيب فازتين.'],
    causesFr: ['Tension d’alimentation anormale, phase manquante ou ordre des phases inversé.'],
    causesEn: ['Power wire voltage fault, missing phase, or reversed phase sequence.'],
    stepsAr: [
      'تحقق من جهد كابل التغذية الكهربائية أو بدّل بين سلكي طور (فازتين).',
    ],
    stepsFr: [
      'Vérifier la tension d’alimentation ou inverser deux fils de phase.',
    ],
    stepsEn: [
      'Check power wire voltage or change two power wires.',
    ],
    partAr: 'كابل التغذية الكهربائية / القاطع',
    partFr: 'Alimentation électrique / câblage phases',
    partEn: 'Power supply wiring',
  },
  {
    code: 'FE',
    group: 'fault',
    runningFlickers: 13,
    category: 'sensors',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'عطل حساس عودة الغاز (يشمل A و B و C و D)',
    fr: 'Défaut sonde retour gaz (inclut A, B, C, D)',
    en: 'Gas return sensor fault (include A, B, C, D)',
    summaryAr: 'خلل في حساس خط رجوع الغاز (المنافذ A أو B أو C أو D).',
    summaryFr: 'Anomalie sur la sonde de retour gaz (circuits A, B, C ou D).',
    summaryEn: 'Gas return sensor fault (including A, B, C, D).',
    causesAr: SENSOR_CAUSES_AR,
    causesFr: SENSOR_CAUSES_FR,
    causesEn: SENSOR_CAUSES_EN,
    stepsAr: SENSOR_STEPS_AR,
    stepsFr: SENSOR_STEPS_FR,
    stepsEn: SENSOR_STEPS_EN,
    partAr: 'حساس عودة الغاز (A/B/C/D) / لوحة التحكم',
    partFr: 'Sonde retour gaz (A/B/C/D) / carte électronique',
    partEn: 'Gas return sensor (A, B, C, D) / electric control board',
  },
  {
    code: 'FF',
    group: 'fault',
    runningFlickers: 14,
    category: 'pcb',
    severity: 'info',
    componentId: 'outdoor_pcb',
    ar: 'عطل آخر',
    fr: 'Autre défaut',
    en: 'Other fault',
    summaryAr: 'مصنف في الدليل الأصلي كـ "عطل آخر" دون تفاصيل إضافية.',
    summaryFr: 'Répertorié dans le manuel d’origine comme « autre défaut » sans détail supplémentaire.',
    summaryEn: 'Listed in the original manual as "other fault" with no further details.',
    causesAr: [],
    causesFr: [],
    causesEn: [],
    stepsAr: ['غير محدد في الدليل الأصلي.'],
    stepsFr: ['Non précisé dans le manuel d’origine.'],
    stepsEn: ['Not specified in the original manual.'],
    partAr: 'غير محدد في الدليل الأصلي',
    partFr: 'Non précisé',
    partEn: 'Not specified',
  },
  // ===================== PROTECTIONS (P1 – PF) =====================
  {
    code: 'P1',
    group: 'protection',
    runningFlickers: 1,
    category: 'refrigerant',
    severity: 'warning',
    componentId: 'evap_sensor',
    ar: 'حماية درجة حرارة المبخر',
    fr: 'Protection température évaporateur',
    en: 'Temp. of evaporator protection',
    summaryAr: 'حماية ناتجة عن اتساخ فلتر الداخل أو وجود عائق أمام الوحدة الداخلية أو تلف مروحة الداخل.',
    summaryFr: 'Protection liée à un filtre encrassé, un obstacle autour de l’unité ou un moteur intérieur HS.',
    summaryEn: 'Evaporator temperature protection caused by dirty filter, obstruction, or indoor fan failure.',
    causesAr: [
      'اتساخ فلتر الوحدة الداخلية بشكل كبير.',
      'وجود عائق يمنع تدفق الهواء حول الوحدة الداخلية.',
      'تلف محرك المروحة الداخلية أو لوحة التحكم.',
    ],
    causesFr: [
      'Filtre de l’unité intérieure trop sale.',
      'Obstacle autour de l’unité intérieure.',
      'Moteur intérieur ou carte électronique endommagé.',
    ],
    causesEn: [
      'Indoor unit filter is too dirty.',
      'Barrier obstructing airflow around indoor unit.',
      'Damaged indoor motor or electric control board.',
    ],
    stepsAr: [
      'تحقق مما إذا كان فلتر الوحدة الداخلية متسخاً جداً، ونظفه إذا كان كذلك.',
      'تحقق من وجود عائق حول الوحدة الداخلية وأزله إن وُجد.',
      'تحقق من سلامة المحرك الداخلي، واستبدل المحرك أو لوحة التحكم الإلكترونية إذا كان تالفاً.',
    ],
    stepsFr: [
      'Vérifier si le filtre de l’unité intérieure est trop sale et le nettoyer.',
      'Vérifier la présence d’un obstacle autour de l’unité intérieure et le retirer.',
      'Vérifier si le moteur intérieur est endommagé ; remplacer le moteur ou la carte électronique.',
    ],
    stepsEn: [
      'Check whether the filter of indoor unit is too dirty, and clean it if so.',
      'Check whether there is a barrier around the indoor unit, and remove it if present.',
      'Check whether the indoor motor is damaged; replace the motor or electric control board when damaged.',
    ],
    partAr: 'فلتر الوحدة الداخلية / محرك المروحة الداخلية / اللوحة',
    partFr: 'Filtre intérieur / moteur intérieur / carte électronique',
    partEn: 'Indoor filter / indoor motor / electric control board',
  },
  {
    code: 'P2',
    group: 'protection',
    runningFlickers: 2,
    category: 'compressor',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'حماية ارتفاع حرارة أو زيادة تيار موديول الإنفرتر (IPM)',
    fr: 'Protection surchauffe / surintensité module Inverter (IPM)',
    en: 'Overheat, over current protection of inverter module',
    summaryAr: 'سخونة أو سحب تيار زائد في موديول القدرة IPM.',
    summaryFr: 'Surchauffe ou surintensité détectée sur le module Inverter (IPM).',
    summaryEn: 'Inverter module overheat or overcurrent protection.',
    causesAr: [
      'تثبيت غير محكم بين موديول IPM والمبدد الحراري.',
      'خلل في الضاغط.',
      'خلل في موديول IPM.',
    ],
    causesFr: [
      'Fixation insuffisante entre le module IPM et le radiateur.',
      'Compresseur défectueux.',
      'Module IPM anormal.',
    ],
    causesEn: [
      'Loose fixation between IPM module and radiator.',
      'Compressor fault.',
      'Abnormal IPM module.',
    ],
    stepsAr: [
      'تحقق من أن التثبيت بين موديول IPM والمبدد الحراري محكم.',
      'تحقق من سلامة الضاغط، وإلا فاستبدله.',
      'تحقق مما إذا كان موديول IPM غير طبيعي، وإلا فاستبدله.',
    ],
    stepsFr: [
      'Vérifier que la fixation entre le module IPM et le radiateur est ferme.',
      'Vérifier l’état du compresseur ; le remplacer si défectueux.',
      'Vérifier si le module IPM est anormal ; le remplacer si nécessaire.',
    ],
    stepsEn: [
      'Check whether the fixation between the IPM module and the radiator is firm.',
      'Check whether the compressor is well, otherwise replace it.',
      'Check whether the IPM module is abnormal, otherwise replace it.',
    ],
    partAr: 'موديول IPM / المبدد الحراري / الضاغط',
    partFr: 'Module IPM / radiateur / compresseur',
    partEn: 'IPM module / radiator / compressor',
  },
  {
    code: 'P3',
    group: 'protection',
    runningFlickers: 3,
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'حماية زيادة التيار',
    fr: 'Protection surintensité',
    en: 'Over current protection',
    summaryAr: 'تجاوز درجة الحرارة المحيطة نطاق التشغيل أو خلل في دائرة كشف التيار.',
    summaryFr: 'Température ambiante hors plage de fonctionnement ou défaut du circuit de détection de courant.',
    summaryEn: 'Ambient temperature outside operating range or abnormal current detection circuit.',
    causesAr: [
      'تجاوز درجة الحرارة المحيطة لنطاق تشغيل المكيف.',
      'خلل في دائرة كشف التيار على لوحة التحكم.',
    ],
    causesFr: [
      'Température ambiante dépassant la plage de fonctionnement du climatiseur.',
      'Circuit de détection de courant anormal.',
    ],
    causesEn: [
      'Ambient temperature exceeds the operation range for the air conditioner.',
      'Abnormal current detection circuit.',
    ],
    stepsAr: [
      'تحقق مما إذا كانت درجة الحرارة المحيطة تتجاوز نطاق تشغيل المكيف.',
      'تحقق مما إذا كانت دائرة كشف التيار غير طبيعية، ويجب استبدال لوحة التحكم الإلكترونية عند تلفها.',
    ],
    stepsFr: [
      'Vérifier si la température ambiante dépasse la plage de fonctionnement du climatiseur.',
      'Vérifier si le circuit de détection de courant est anormal ; remplacer la carte électronique le cas échéant.',
    ],
    stepsEn: [
      'Check whether the ambient temperature exceeds the operation range for the air conditioner.',
      'Check whether the current detection circuit is abnormal; replace the electric control board if abnormal.',
    ],
    partAr: 'لوحة التحكم الإلكترونية / دائرة كشف التيار',
    partFr: 'Carte électronique / circuit de détection de courant',
    partEn: 'Electric control board / current detection circuit',
  },
  {
    code: 'P4',
    group: 'protection',
    runningFlickers: 4,
    category: 'compressor',
    severity: 'critical',
    componentId: 'cond_sensor',
    ar: 'حماية درجة حرارة طرد الضاغط',
    fr: 'Protection température refoulement compresseur',
    en: 'Discharge temp. of compressor protection',
    summaryAr: 'ارتفاع أو خلل في قراءة درجة حرارة طرد الضاغط.',
    summaryFr: 'Protection liée à la température de refoulement du compresseur.',
    summaryEn: 'Compressor discharge temperature protection.',
    causesAr: [
      'خلل في نظام التكييف أو الضغط.',
      'خلل في حساس الطرد أو سلكه أو دائرة الكشف.',
    ],
    causesFr: [
      'Anomalie du circuit frigorifique ou de la pression.',
      'Sonde, câble ou circuit de détection anormal.',
    ],
    causesEn: [
      'Abnormal air conditioning system or pressure.',
      'Abnormal sensor, connecting wire, or detection circuit.',
    ],
    stepsAr: PROT_TEMP_STEPS_AR,
    stepsFr: PROT_TEMP_STEPS_FR,
    stepsEn: PROT_TEMP_STEPS_EN,
    partAr: 'حساس طرد الضاغط / دائرة التبريد',
    partFr: 'Sonde refoulement / circuit frigorifique',
    partEn: 'Discharge sensor / refrigeration system',
  },
  {
    code: 'P5',
    group: 'protection',
    runningFlickers: 5,
    category: 'compressor',
    severity: 'critical',
    componentId: 'compressor',
    ar: 'حماية ارتفاع حرارة أعلى الضاغط',
    fr: 'Protection surchauffe sommet compresseur',
    en: 'Over heat of compressor top protection',
    summaryAr: 'ارتفاع حرارة قمة/غطاء الضاغط أو خلل في الحساس ودائرة الكشف.',
    summaryFr: 'Surchauffe du haut du compresseur ou défaut de sonde/détection.',
    summaryEn: 'Overheat protection at the top of the compressor.',
    causesAr: [
      'خلل في نظام التكييف أو الضغط.',
      'خلل في الحساس أو سلك توصيله أو دائرة الكشف.',
    ],
    causesFr: [
      'Anomalie du circuit frigorifique ou de la pression.',
      'Sonde, câble ou circuit de détection anormal.',
    ],
    causesEn: [
      'Abnormal air conditioning system or pressure.',
      'Abnormal sensor, connecting wire, or detection circuit.',
    ],
    stepsAr: PROT_TEMP_STEPS_AR,
    stepsFr: PROT_TEMP_STEPS_FR,
    stepsEn: PROT_TEMP_STEPS_EN,
    partAr: 'الضاغط / حساس أو مبدل حرارة قمة الضاغط',
    partFr: 'Compresseur / sonde sommet compresseur',
    partEn: 'Compressor / top temperature sensor & circuit',
  },
  {
    code: 'P6',
    group: 'protection',
    runningFlickers: 6,
    category: 'compressor',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'حماية درجة حرارة سحب الضاغط',
    fr: 'Protection température aspiration compresseur',
    en: 'Suction temp. of compressor protection',
    summaryAr: 'خلل في درجة حرارة سحب الضاغط أو الحساس ودائرة الكشف.',
    summaryFr: 'Protection liée à la température d’aspiration du compresseur.',
    summaryEn: 'Compressor suction temperature protection.',
    causesAr: [
      'خلل في نظام التكييف أو الضغط.',
      'خلل في الحساس أو سلك توصيله أو دائرة الكشف.',
    ],
    causesFr: [
      'Anomalie du circuit frigorifique ou de la pression.',
      'Sonde, câble ou circuit de détection anormal.',
    ],
    causesEn: [
      'Abnormal air conditioning system or pressure.',
      'Abnormal sensor, connecting wire, or detection circuit.',
    ],
    stepsAr: PROT_TEMP_STEPS_AR,
    stepsFr: PROT_TEMP_STEPS_FR,
    stepsEn: PROT_TEMP_STEPS_EN,
    partAr: 'حساس سحب الضاغط / دائرة التبريد',
    partFr: 'Sonde aspiration / circuit frigorifique',
    partEn: 'Suction sensor / refrigeration system',
  },
  {
    code: 'P7',
    group: 'protection',
    runningFlickers: 7,
    category: 'electrical',
    severity: 'critical',
    componentId: 'outdoor_pcb',
    ar: 'حماية انخفاض أو ارتفاع الجهد الكهربائي',
    fr: 'Protection basse ou haute tension',
    en: 'Low or high voltage protection',
    summaryAr: 'خروج جهد التغذية عن النطاق (150V إلى 270V) أو خلل في دائرة كشف الجهد بلوحة IPM.',
    summaryFr: 'Tension d’alimentation hors plage (150 à 270 V) ou défaut du circuit de détection sur la carte IPM.',
    summaryEn: 'Supply voltage outside 150 to 270V range or abnormal IPM base board voltage detection circuit.',
    causesAr: [
      'جهد التغذية خارج النطاق 150V إلى 270V.',
      'خلل في دائرة كشف الجهد على لوحة قاعدة IPM.',
    ],
    causesFr: [
      'Tension d’alimentation hors plage 150 à 270 V.',
      'Circuit de détection de tension de la carte IPM anormal.',
    ],
    causesEn: [
      'Supply voltage out of range (150 to 270V).',
      'Abnormal voltage detection circuit on IPM base board.',
    ],
    stepsAr: [
      'تحقق مما إذا كان جهد التغذية خارج النطاق من 150V إلى 270V.',
      'تحقق مما إذا كانت دائرة كشف الجهد على لوحة قاعدة IPM غير طبيعية، واستبدل لوحة قاعدة IPM أو لوحة التحكم الإلكترونية إذا كانت تالفة.',
    ],
    stepsFr: [
      'Vérifier si la tension d’alimentation est hors plage (150 à 270 V).',
      'Vérifier le circuit de détection de tension de la carte de base IPM ; remplacer la carte IPM ou la carte électronique si anormale.',
    ],
    stepsEn: [
      'Check whether the supply voltage is out of range from 150 to 270V.',
      'Check whether the voltage detection circuit of the IPM base board is abnormal; replace IPM base board or electric control board if abnormal.',
    ],
    partAr: 'التغذية الكهربائية / لوحة قاعدة IPM / لوحة التحكم',
    partFr: 'Alimentation / carte base IPM / carte électronique',
    partEn: 'Power supply / IPM base board / electric control board',
    measurementsAr: [
      {
        label: 'جهد التغذية المسموح',
        expectedValue: '150V – 270V',
        tool: 'ملتيميتر (AC V)',
      },
    ],
    measurementsFr: [
      {
        label: 'Tension secteur autorisée',
        expectedValue: '150 – 270 V',
        tool: 'Multimètre (AC V)',
      },
    ],
    measurementsEn: [
      {
        label: 'Supply voltage range',
        expectedValue: '150 to 270V',
        tool: 'Multimeter (AC V)',
      },
    ],
  },
  {
    code: 'P8',
    group: 'protection',
    runningFlickers: 8,
    category: 'refrigerant',
    severity: 'critical',
    componentId: 'refrigerant_pipes',
    ar: 'حماية انخفاض ضغط عودة الغاز',
    fr: 'Protection basse pression de retour gaz',
    en: 'Low pressure of gas return protection',
    summaryAr: 'انخفاض ضغط السحب/رجوع الغاز أثناء التشغيل نتيجة تسريب أو نقص فريون.',
    summaryFr: 'Basse pression de retour gaz en fonctionnement (fuite ou manque de fluide).',
    summaryEn: 'Low gas return pressure during operation; check for leakage and add refrigerant.',
    causesAr: ['انخفاض ضغط الغاز أو تسريب في الدائرة أثناء التشغيل.'],
    causesFr: ['Pression de retour gaz anormale ou fuite dans le circuit.'],
    causesEn: ['Abnormal system pressure or refrigerant leakage.'],
    stepsAr: [
      'تحقق مما إذا كان الضغط طبيعياً أثناء عمل الوحدة، وإذا كان غير طبيعي فافحص التسريب وأعد اللحام وأضف غاز التبريد.',
    ],
    stepsFr: [
      'Vérifier si la pression est normale en fonctionnement ; si anormale, détecter la fuite, souder et recharger en réfrigérant.',
    ],
    stepsEn: [
      'Check whether the pressure is normal when the unit is running; if abnormal, detect leakage, weld, and add refrigerant.',
    ],
    partAr: 'دائرة الفريون / مواسير التبريد',
    partFr: 'Circuit frigorifique / tuyauterie',
    partEn: 'Refrigerant circuit / piping',
  },
  {
    code: 'P9',
    group: 'protection',
    runningFlickers: 9,
    category: 'refrigerant',
    severity: 'critical',
    componentId: 'refrigerant_pipes',
    ar: 'حماية ارتفاع ضغط الطرد',
    fr: 'Protection haute pression de refoulement',
    en: 'High pressure of discharge protection',
    summaryAr: 'ضغط طرد غير طبيعي أثناء التشغيل.',
    summaryFr: 'Haute pression de refoulement anormale en fonctionnement.',
    summaryEn: 'High discharge pressure protection during operation.',
    causesAr: ['ضغط نظام التبريد غير طبيعي أثناء التشغيل.'],
    causesFr: ['Pression frigorifique anormale pendant le fonctionnement.'],
    causesEn: ['Abnormal discharge pressure while running.'],
    stepsAr: [
      'تحقق مما إذا كان الضغط طبيعياً أثناء عمل الوحدة، وإذا كان غير طبيعي فافحص التسريب وأعد اللحام وأضف غاز التبريد.',
    ],
    stepsFr: [
      'Vérifier si la pression est normale en fonctionnement ; si anormale, détecter la fuite, souder et recharger en réfrigérant.',
    ],
    stepsEn: [
      'Check whether the pressure is normal when the unit is running; if abnormal, detect leakage, weld, and add refrigerant.',
    ],
    partAr: 'دائرة الفريون / مواسير الطرد',
    partFr: 'Circuit frigorifique / ligne refoulement',
    partEn: 'Refrigerant circuit / discharge line',
  },
  {
    code: 'PA',
    group: 'protection',
    runningFlickers: 10,
    category: 'refrigerant',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'حماية ارتفاع درجة حرارة المكثف',
    fr: 'Protection haute température condenseur',
    en: 'High temp. of condenser protection',
    summaryAr: 'سخونة المكثف الخارجي بسبب اتساخه أو التشغيل الطويل بظروف قاسية أو خلل الحساس.',
    summaryFr: 'Condenseur extérieur encrassé, fonctionnement prolongé en conditions sévères ou sonde HS.',
    summaryEn: 'Condenser overheat from dirt, prolonged harsh operation, or sensor/wire fault.',
    causesAr: [
      'اتساخ مكثف الوحدة الخارجية بشكل كبير.',
      'التشغيل لفترات طويلة في ظروف بيئية قاسية.',
      'خلل في الحساس أو سلكه.',
    ],
    causesFr: [
      'Condenseur extérieur trop sale.',
      'Fonctionnement prolongé en mauvaises conditions.',
      'Anomalie sur la sonde ou son câblage.',
    ],
    causesEn: [
      'Outdoor condenser is too dirty.',
      'Running under bad condition for a long time.',
      'Abnormal sensor or sensor wire.',
    ],
    stepsAr: [
      'تحقق مما إذا كان مكثف الوحدة الخارجية متسخاً جداً، ونظفه إذا كان كذلك.',
      'تحقق مما إذا كان المكيف يعمل في ظروف سيئة لفترة طويلة.',
      'تحقق من سلامة الحساس والسلك.',
    ],
    stepsFr: [
      'Vérifier si le condenseur extérieur est trop sale et le nettoyer.',
      'Vérifier s’il fonctionne longtemps dans de mauvaises conditions.',
      'Vérifier que la sonde et son câble sont normaux.',
    ],
    stepsEn: [
      'Check whether the condenser of outdoor unit is too dirty, and clean it if so.',
      'Check whether it is running at bad condition for a long time.',
      'Check whether sensor and wire are normal.',
    ],
    partAr: 'المكثف الخارجي / حساس المكثف',
    partFr: 'Condenseur extérieur / sonde condenseur',
    partEn: 'Outdoor condenser / condenser sensor',
  },
  {
    code: 'PC',
    group: 'protection',
    runningFlickers: 11,
    category: 'electrical',
    severity: 'warning',
    componentId: 'cond_sensor',
    ar: 'حماية ارتفاع درجة حرارة الجو الخارجي',
    fr: 'Protection haute température ambiante extérieure',
    en: 'High temp. of outdoor ambient protection',
    summaryAr: 'ارتفاع شديد في حرارة الجو المحيط أو وجود مصدر حرارة قرب الوحدة الخارجية أو خلل الحساس.',
    summaryFr: 'Température ambiante extérieure excessive, source de chaleur à proximité ou défaut de sonde.',
    summaryEn: 'Excessive outdoor ambient temperature, nearby heat source, or faulty sensor/wire.',
    causesAr: [
      'درجة الحرارة الخارجية مرتفعة جداً أو وجود مصدر حرارة حول الوحدة الخارجية.',
      'خلل في الحساس أو سلك الحساس.',
    ],
    causesFr: [
      'Température ambiante extérieure trop élevée ou source de chaleur autour de l’unité extérieure.',
      'Sonde ou fil de sonde anormal.',
    ],
    causesEn: [
      'Outdoor ambient temperature too high or heat source near outdoor unit.',
      'Abnormal sensor or sensor wire.',
    ],
    stepsAr: [
      'تحقق مما إذا كانت درجة الحرارة الخارجية مرتفعة جداً أو يوجد مصدر حرارة حول الوحدة الخارجية.',
      'تحقق من سلامة الحساس وسلك الحساس.',
    ],
    stepsFr: [
      'Vérifier si la température ambiante extérieure est trop élevée ou s’il existe une source de chaleur près de l’unité.',
      'Vérifier que la sonde et son fil sont normaux.',
    ],
    stepsEn: [
      'Check if outdoor ambient temperature is too high or there is a heat source around the outdoor unit.',
      'Check whether the sensor and sensor wire are normal.',
    ],
    partAr: 'حساس الجو الخارجي / موقع الوحدة الخارجية',
    partFr: 'Sonde ambiante extérieure / emplacement unité extérieure',
    partEn: 'Outdoor ambient sensor / outdoor unit placement',
  },
  {
    code: 'PF',
    group: 'protection',
    runningFlickers: 12,
    category: 'pcb',
    severity: 'info',
    componentId: 'outdoor_pcb',
    ar: 'حماية أخرى',
    fr: 'Autre protection',
    en: 'Other protection',
    summaryAr: 'مصنفة في الدليل الأصلي كـ "حماية أخرى" دون تفاصيل إضافية.',
    summaryFr: 'Répertoriée dans le manuel d’origine comme « autre protection » sans détail supplémentaire.',
    summaryEn: 'Listed in the original manual as "other protection" with no further details.',
    causesAr: [],
    causesFr: [],
    causesEn: [],
    stepsAr: ['غير محدد في الدليل الأصلي.'],
    stepsFr: ['Non précisé dans le manuel d’origine.'],
    stepsEn: ['Not specified in the original manual.'],
    partAr: 'غير محدد في الدليل الأصلي',
    partFr: 'Non précisé',
    partEn: 'Not specified',
  },
];

export const TRIBOSS_INVERTER2_CODES: ErrorCode[] = RAW_TRIBOSS_INV2_ENTRIES.map((e) => ({
  id: `triboss-inv2-${e.code.toLowerCase()}`,
  code: e.code,
  brandId: 'triboss',
  systemType: 'split',
  series: 'Inverter 2',
  model: 'DC Inverter Single Split',
  category: e.category,
  severity: e.severity,
  componentId: e.componentId,
  title: e.ar,
  summary: e.summaryAr,
  causes: e.causesAr,
  checkSteps: e.stepsAr,
  safetyNote: SAFETY_AR,
  commonPart: e.partAr,
  ledBlink: `لمبة التشغيل (Running): ${e.runningFlickers} ${
    e.runningFlickers === 1 ? 'ومضة' : e.runningFlickers <= 10 ? 'ومضات' : 'ومضة'
  } · لمبة المؤقت (Timer): مضاءة`,
  measurements: e.measurementsAr ?? [],
  unitTypes: ['DC Inverter Single Split'],
}));

export const TRIBOSS_INVERTER2_FR: Record<string, TribossInv2TextPack> = Object.fromEntries(
  RAW_TRIBOSS_INV2_ENTRIES.map((e) => [
    `triboss-inv2-${e.code.toLowerCase()}`,
    {
      title: e.fr,
      summary: e.summaryFr,
      causes: e.causesFr,
      checkSteps: e.stepsFr,
      safetyNote: SAFETY_FR,
      commonPart: e.partFr,
      ledBlink: `Voyant Running : ${e.runningFlickers} ${
        e.runningFlickers === 1 ? 'clignotement' : 'clignotements'
      } · Voyant Timer : allumé`,
      measurements: e.measurementsFr,
    },
  ])
);

export const TRIBOSS_INVERTER2_EN: Record<string, TribossInv2TextPack> = Object.fromEntries(
  RAW_TRIBOSS_INV2_ENTRIES.map((e) => [
    `triboss-inv2-${e.code.toLowerCase()}`,
    {
      title: e.en,
      summary: e.summaryEn,
      causes: e.causesEn,
      checkSteps: e.stepsEn,
      safetyNote: SAFETY_EN,
      commonPart: e.partEn,
      ledBlink: `Running lamp: ${e.runningFlickers} ${
        e.runningFlickers === 1 ? 'flicker' : 'flickers'
      } · Timer lamp: light`,
      measurements: e.measurementsEn,
    },
  ])
);

/** Section 5 table: DC Inverter Single Split running/timer lamp indications */
export const TRIBOSS_INV2_LED_TABLE: TribossInv2LedRow[] = RAW_TRIBOSS_INV2_ENTRIES.map((e) => ({
  code: e.code,
  group: e.group,
  runningFlickers: e.runningFlickers,
  timerState: 'light',
  ar: e.ar,
  fr: e.fr,
  en: e.en,
}));

/**
 * Section 6 table: DC Inverter Multi-Split series (pages 10–12).
 * Note: The original PDF has NO running/timer LED blink column for Multi-Split,
 * so no LED data is added here.
 */
export const TRIBOSS_INV2_MULTI_SPLIT_TABLE: TribossInv2MultiSplitRow[] = [
  {
    key: 'ms-f1',
    code: 'F1',
    ar: 'عطل اتصال',
    fr: 'Défaut de communication',
    en: 'Communicate fault',
    notesAr: [
      'تحقق من أن ربط الوحدة الخارجية والداخلية واحد لواحد.',
      'تحقق من عدم وجود تداخل خارجي وأزل مصدره إن وُجد.',
      'تحقق من سلامة لوحة التحكم الإلكترونية واستبدلها عند التلف.',
    ],
    notesFr: [
      'Vérifier que la connexion entre unité extérieure et intérieure est un-à-un.',
      'Vérifier l’absence d’interférence externe et supprimer la source.',
      'Vérifier la carte électronique et la remplacer si endommagée.',
    ],
    notesEn: [
      'Check whether the connection of outdoor and indoor unit is one to one.',
      'Check for external interference and remove the interfering source if any.',
      'Check whether electrical control board is damaged; replace if so.',
    ],
  },
  {
    key: 'ms-f2',
    code: 'F2',
    ar: 'عطل حساس حرارة الغرفة الداخلية',
    fr: 'Défaut sonde température intérieure',
    en: 'Indoor temp. sensor fault',
    notesAr: SENSOR_STEPS_AR,
    notesFr: SENSOR_STEPS_FR,
    notesEn: SENSOR_STEPS_EN,
  },
  {
    key: 'ms-f3-outlet',
    code: 'F3',
    ar: 'عطل حساس خروج أنبوب ملف الوحدة الداخلية',
    fr: 'Défaut sonde sortie batterie intérieure',
    en: 'Outlet temp. sensor of indoor unit coil pipe fault',
    notesAr: SENSOR_STEPS_AR,
    notesFr: SENSOR_STEPS_FR,
    notesEn: SENSOR_STEPS_EN,
  },
  {
    key: 'ms-f3-suction',
    code: 'F3',
    ar: 'عطل حساس سحب أنبوب ملف الوحدة الداخلية',
    fr: 'Défaut sonde aspiration batterie intérieure',
    en: 'Suction temp. sensor of indoor unit coil pipe fault',
    notesAr: SENSOR_STEPS_AR,
    notesFr: SENSOR_STEPS_FR,
    notesEn: SENSOR_STEPS_EN,
  },
  {
    key: 'ms-f3-middle',
    code: 'F3',
    ar: 'عطل حساس وسط أنبوب ملف الوحدة الداخلية',
    fr: 'Défaut sonde milieu batterie intérieure',
    en: 'Middle temp. sensor of indoor unit coil pipe fault',
    notesAr: SENSOR_STEPS_AR,
    notesFr: SENSOR_STEPS_FR,
    notesEn: SENSOR_STEPS_EN,
  },
  {
    key: 'ms-f4',
    code: 'F4',
    ar: 'عطل محرك PG (المروحة الداخلية)',
    fr: 'Défaut moteur PG',
    en: 'PG motor fault',
    notesAr: [
      'تحقق من إحكام اتصال قابس سلك المحرك بالمقبس.',
      'تحقق من سلامة المحرك الداخلي واستبدله عند التلف.',
      'تحقق من الترياك والمكونات على اللوحة واستبدلها عند التلف.',
    ],
    notesFr: [
      'Vérifier le bon contact de la fiche moteur et de la prise.',
      'Vérifier le moteur intérieur et le remplacer si endommagé.',
      'Vérifier le triac et les composants de la carte ; remplacer si endommagés.',
    ],
    notesEn: [
      'Check contact of motor wire plug and socket.',
      'Check if indoor motor is damaged; replace if so.',
      'Check controllable silicon and components on PCB; replace if damaged.',
    ],
  },
  {
    key: 'ms-p2',
    code: 'P2',
    ar: 'حماية عطل الموديول (IPM)',
    fr: 'Protection défaut module (IPM)',
    en: 'Protection of module fault',
    notesAr: [
      'تحقق من موثوقية توصيل الضاغط.',
      'تحقق من إحكام التثبيت بين موديول IPM والمبدد الحراري.',
      'تحقق من سلامة الضاغط وإلا فاستبدله.',
      'تحقق من سلامة موديول IPM وإلا فاستبدله.',
    ],
    notesFr: [
      'Vérifier la fiabilité de la connexion du compresseur.',
      'Vérifier la fixation ferme entre le module IPM et le radiateur.',
      'Vérifier le compresseur ; le remplacer si défectueux.',
      'Vérifier le module IPM ; le remplacer si anormal.',
    ],
    notesEn: [
      'Check whether connection of compressor is reliable.',
      'Check whether fixation between IPM module and radiator is firm.',
      'Check whether compressor is well, otherwise replace it.',
      'Check whether IPM module is abnormal, otherwise replace it.',
    ],
  },
  {
    key: 'ms-p3',
    code: 'P3',
    ar: 'زيادة تيار الوحدة الخارجية',
    fr: 'Surintensité unité extérieure',
    en: 'Over current of outdoor unit',
    notesAr: [
      'تحقق مما إذا كانت الحرارة المحيطة تتجاوز نطاق تشغيل المكيف.',
      'تحقق من دائرة كشف التيار واستبدل لوحة التحكم عند تلفها.',
    ],
    notesFr: [
      'Vérifier si la température ambiante dépasse la plage de fonctionnement.',
      'Vérifier le circuit de détection de courant ; remplacer la carte si anormal.',
    ],
    notesEn: [
      'Check if ambient temperature exceeds operation range.',
      'Check if current detection circuit is abnormal; replace PCB if so.',
    ],
  },
  {
    key: 'ms-p4',
    code: 'P4',
    ar: 'ارتفاع حرارة طرد الضاغط / الحرارة الخارجية / فصل قاطع حرارة غلاف الضاغط / ارتفاع حرارة الموديول',
    fr: 'Temp. refoulement / ambiante ext. / interrupteur thermique compresseur / module trop élevée',
    en: 'Discharge temp., outside ambient temp., compressor crust temp. switch cut off, or module temp. too high',
    notesAr: [
      'تحقق من الضغط أثناء التشغيل؛ افحص التسريب وأعد اللحام وأضف الغاز عند اللزوم.',
      'تحقق من الحرارة المحيطة (تختفي تلقائياً بين -20°C و 55°C).',
      'تداخل الاتصال: لا يجوز وضع سلك التأريض وسلك الاتصال في كابل واحد.',
      'تحقق من قاطع حرارة غلاف الضاغط واستبدله إذا كان تالفاً.',
    ],
    notesFr: [
      'Vérifier la pression en fonctionnement (fuite/soudure/recharge si anormale).',
      'Vérifier la température ambiante (réarmement auto entre −20 °C et 55 °C).',
      'Interférence com. : ne pas passer fil de terre et fil de communication dans le même câble.',
      'Vérifier l’interrupteur thermique du compresseur ; remplacer si endommagé.',
    ],
    notesEn: [
      'Check pressure while running; detect leakage, weld, and add refrigerant if abnormal.',
      'Check ambient temp. (auto-clears when between −20°C and 55°C).',
      'Communication interference: earth wire and communication wire cannot share one cable.',
      'Check compressor temp. switch and replace if damaged.',
    ],
  },
  {
    key: 'ms-p7',
    code: 'P7',
    ar: 'خلل جهد DC بالوحدة الخارجية',
    fr: 'Tension DC unité extérieure anormale',
    en: 'DC voltage abnormal of outdoor unit',
    notesAr: [
      'تحقق مما إذا كان جهد التغذية خارج النطاق 150V إلى 270V.',
      'تحقق من دائرة كشف الجهد بلوحة قاعدة IPM واستبدلها أو استبدل اللوحة الإلكترونية عند التلف.',
    ],
    notesFr: [
      'Vérifier si la tension d’alimentation est hors plage 150 à 270 V.',
      'Vérifier le circuit de détection de tension de la carte base IPM ; remplacer la carte si anormal.',
    ],
    notesEn: [
      'Check whether supply voltage is out of range from 150 to 270V.',
      'Check voltage detection circuit of IPM base board; replace IPM base board or PCB if abnormal.',
    ],
  },
  {
    key: 'ms-p8',
    code: 'P8',
    ar: 'نقص غاز التبريد أو عطل الصمام العاكس',
    fr: 'Manque de réfrigérant ou défaut vanne 4 voies',
    en: 'Lack refrigerant or reverse valve fault',
    notesAr: [
      'تحقق من فتح صمامي الضغط العالي والمنخفض، وإلا فافتحهما.',
      'تحقق من سلامة حساس ملف الوحدة الداخلية واستبدله إن كان تالفاً.',
      'تحقق من ضغط النظام؛ افحص التسريب وأعد اللحام وأضف الغاز عند اللزوم.',
    ],
    notesFr: [
      'Vérifier que les vannes HP et BP sont ouvertes.',
      'Vérifier la sonde batterie intérieure ; la remplacer si anormale.',
      'Vérifier la pression du circuit (fuite/soudure/recharge si anormale).',
    ],
    notesEn: [
      'Check whether high and low pressure valves are open, otherwise open them.',
      'Check indoor coil pipe temperature sensor; replace if abnormal.',
      'Check system pressure; detect leakage, weld, and add refrigerant if abnormal.',
    ],
  },
  {
    key: 'ms-f6',
    code: 'F6',
    ar: 'عطل الحساس الخارجي',
    fr: 'Défaut sonde extérieure',
    en: 'Outside sensor fault',
    notesAr: SENSOR_STEPS_AR,
    notesFr: SENSOR_STEPS_FR,
    notesEn: SENSOR_STEPS_EN,
  },
  {
    key: 'ms-fc',
    code: 'FC',
    ar: 'عطل قيادة الوحدة الخارجية وفشل بدء تشغيل الضاغط',
    fr: 'Défaut drive unité extérieure / échec démarrage compresseur',
    en: 'Outdoor unit drive fault, start compressor failure',
    notesAr: [
      'أعد تشغيل الطاقة وتحقق من أن عمل الضاغط طبيعي.',
      'تحقق من موثوقية توصيل الضاغط وأصلحه إن لزم.',
      'تحقق من مكونات اللوحة الإلكترونية واستبدل المكونات أو اللوحة عند التلف.',
    ],
    notesFr: [
      'Remettre sous tension et vérifier le fonctionnement du compresseur.',
      'Vérifier la connexion du compresseur et réparer si besoin.',
      'Vérifier les composants de la carte électronique ; remplacer les composants ou la carte.',
    ],
    notesEn: [
      'Power on again and check that compressor operation is normal.',
      'Check whether compressor connection is reliable, otherwise repair.',
      'Check PCB components; replace components or PCB if damaged.',
    ],
  },
];
