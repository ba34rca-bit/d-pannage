import type { AcComponentId, ErrorCode, FaultCategory, MeasurementCheck } from '../types';

export interface GeantArticoLocaleEntry {
  title: string;
  summary: string;
  causes?: string[];
  checkSteps?: string[];
  safetyNote?: string;
  commonPart?: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

export type GeantOduLedState = 'OFF' | 'ON' | 'FLASH';

export interface GeantOduLedRow {
  iduCode: string;
  led1: GeantOduLedState;
  led2: GeantOduLedState;
  led3: GeantOduLedState;
  labelAr: string;
  labelFr: string;
  labelEn: string;
}

export interface GeantSensorRow {
  code: string;
  labelAr: string;
  labelFr: string;
  labelEn: string;
  resistance25C: string;
}

export interface GeantIdCompatRow {
  code: string;
  ledAr: string;
  ledFr: string;
  ledEn: string;
  wallOnOff: boolean;
  wallInverter: boolean;
  floorOnOff: boolean;
  floorInverter: boolean;
}

const DEFAULT_SAFETY_AR =
  'افصل التيار الكهربائي الرئيسي قبل فك اللوحات الإلكترونية أو قياس المقاومات، واستخدم الملتيميتر وبنسة الأمبير بأمان.';
const DEFAULT_SAFETY_FR =
  'Coupez l’alimentation principale avant d’intervenir sur les cartes électroniques ou de mesurer les résistances (multimètre / pince ampèremétrique).';
const DEFAULT_SAFETY_EN =
  'Disconnect main power before accessing PCBs or measuring resistance; use a multimeter and clamp meter safely.';

interface RawGeantArticoEntry {
  code: string;
  category: FaultCategory;
  componentId: AcComponentId;
  severity: 'critical' | 'warning' | 'info';
  ledAr: string;
  ledFr: string;
  ledEn: string;
  modelNote?: string;
  titleAr: string;
  titleFr: string;
  titleEn: string;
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
}

const RAW_GEANT_ARTICO_ENTRIES: RawGeantArticoEntry[] = [
  {
    code: 'E0',
    category: 'electrical',
    componentId: 'indoor_pcb',
    severity: 'critical',
    ledAr: 'لمبة Cooling: 8 ومضات',
    ledFr: 'LED Cooling : 8 clignotements',
    ledEn: 'Cooling LED: Flash 8 times',
    titleAr: 'حماية زيادة التيار للوحدة الداخلية (IDU Overcurrent)',
    titleFr: 'Protection surintensité unité intérieure (IDU)',
    titleEn: 'IDU overcurrent protection',
    summaryAr: 'تُفعَّل الحماية عند ارتفاع تيار الوحدة الداخلية أو عطل محوّل التيار على اللوحة الداخلية أو انخفاض جهد التغذية عن 120V أو اتساخ الوحدة الخارجية.',
    summaryFr: 'Protection déclenchée en cas de courant excessif dans l’unité intérieure, défaut du transformateur de courant sur la carte IDU, tension < 120 V ou condenseur encrassé.',
    summaryEn: 'Triggered by excessive indoor unit current, a faulty current transformer on the IDU PCB, low supply voltage (< 120 V), or a dirty outdoor unit.',
    causesAr: [
      'تلف محوّل التيار (Current Transformer) على اللوحة الداخلية.',
      'انخفاض جهد التغذية الكهربائية عن 120V.',
      'اتساخ المكثف الخارجي أو انسداد مسار الهواء.',
    ],
    causesFr: [
      'Transformateur de courant défectueux sur la carte électronique intérieure (IDU PCB).',
      'Tension d’alimentation trop basse (< 120 V).',
      'Condenseur extérieur encrassé ou circulation d’air obstruée.',
    ],
    causesEn: [
      'Faulty current transformer on the indoor PCB.',
      'Supply voltage too low (< 120 V).',
      'Dirty outdoor condenser or obstructed airflow.',
    ],
    stepsAr: [
      'قس تيار الوحدة الداخلية ببنسة الأمبير (سلك أحادي الطور داخل الفك): إذا كان التيار طبيعياً فالمحوّل تالف ← استبدل لوحة IDU.',
      'تحقق من جهد التغذية: إذا كان أقل من 120V فأعد التشغيل واستخدم منظّم جهد.',
      'افحص نظافة المكثف الخارجي وتأكد من خلو مدخل ومخرج الهواء من العوائق واضبط موقع التركيب.',
    ],
    stepsFr: [
      'Mesurez le courant de l’IDU à la pince ampèremétrique (fil unipolaire dans la pince) : s’il est normal, le transformateur de courant est HS → remplacez la carte IDU.',
      'Contrôlez la tension secteur : si elle est < 120 V, redémarrez l’appareil et installez un régulateur de tension.',
      'Nettoyez le condenseur extérieur, dégagez les entrées/sorties d’air et ajustez la position d’installation si nécessaire.',
    ],
    stepsEn: [
      'Measure IDU current with a clamp meter (single-core wire inside jaws): if normal, the current transformer is faulty → replace IDU PCB.',
      'Check supply voltage: if < 120 V, power cycle and install a voltage regulator.',
      'Clean the outdoor condenser, remove airflow obstructions, and adjust installation clearance.',
    ],
    partAr: 'لوحة الوحدة الداخلية (IDU PCB) / منظّم جهد',
    partFr: 'Carte électronique intérieure (IDU PCB) / Régulateur de tension',
    partEn: 'IDU PCB / Voltage regulator',
    measurementsAr: [
      { label: 'حد الجهد الأدنى', expectedValue: '≥ 120V AC', tool: 'ملتيميتر (V AC)' },
      { label: 'فحص تيار IDU', expectedValue: 'ضمن القيمة الاسمية للموديل', tool: 'بنسة أمبير (A AC)' },
    ],
    measurementsFr: [
      { label: 'Seuil tension minimale', expectedValue: '≥ 120 V AC', tool: 'Multimètre (V AC)' },
      { label: 'Courant unité intérieure', expectedValue: 'Conforme à la plaque signalétique', tool: 'Pince ampèremétrique' },
    ],
    measurementsEn: [
      { label: 'Minimum voltage threshold', expectedValue: '≥ 120 V AC', tool: 'Multimeter (V AC)' },
      { label: 'IDU current check', expectedValue: 'Within rated nameplate value', tool: 'Clamp meter (A AC)' },
    ],
  },
  {
    code: 'E1',
    category: 'sensors',
    componentId: 'room_sensor',
    severity: 'warning',
    ledAr: 'لمبة Heating: ومضة واحدة | ODU: LED1 ON · LED2 FLASH · LED3 ON',
    ledFr: 'LED Heating : 1 clignotement | ODU : LED1 ON · LED2 FLASH · LED3 ON',
    ledEn: 'Heating LED: Flash once | ODU: LED1 ON · LED2 FLASH · LED3 ON',
    titleAr: 'عطل حساس درجة حرارة الغرفة (IDU Room Sensor - 15 kΩ)',
    titleFr: 'Défaut sonde d’ambiance intérieure (IDU Room Sensor - 15 kΩ)',
    titleEn: 'IDU room temperature sensor error (15 kΩ)',
    summaryAr: 'فتح أو قصر أو انفصال في حساس هواء الغرفة بالوحدة الداخلية (قيمته القياسية 15 kΩ عند 25°م).',
    summaryFr: 'Connecteur débranché, circuit ouvert ou court-circuit sur la sonde d’ambiance intérieure (valeur nominale 15 kΩ à 25 °C).',
    summaryEn: 'Loose connector, open circuit, or short circuit on the indoor room temperature sensor (nominal 15 kΩ at 25°C).',
    causesAr: [
      'رخاوة أو تلف موصّل الحساس على اللوحة.',
      'تلف أو قطع في الحساس نفسه (خارج قيمة 15 kΩ عند 25°م).',
      'عطل دائرة قراءة الحساس في لوحة الوحدة الداخلية.',
    ],
    causesFr: [
      'Connecteur de sonde mal enfiché ou oxydé.',
      'Sonde NTC 15 kΩ coupée, écrasée ou hors tolérance.',
      'Défaut du circuit d’entrée sonde sur la carte IDU.',
    ],
    causesEn: [
      'Loose or oxidized sensor connector on the PCB.',
      'Damaged or broken 15 kΩ NTC room sensor.',
      'Faulty sensor input circuit on the IDU PCB.',
    ],
    stepsAr: [
      'افحص موصّل حساس الغرفة على اللوحة الداخلية وأعد تثبيته بإحكام إذا كان مرتخياً.',
      'قس مقاومة الحساس بالملتيميتر (الطبيعي نحو 15 kΩ عند 25°م): إذا كان تالفاً فاستبدله.',
      'إذا كان التوصيل والحساس سليمين فاستبدل اللوحة الإلكترونية (IDU PCB).',
    ],
    stepsFr: [
      'Vérifiez le connecteur de la sonde d’ambiance sur la carte IDU et rebranchez-le fermement.',
      'Mesurez la résistance de la sonde au multimètre (≈ 15 kΩ à 25 °C) : si elle est défectueuse, remplacez-la.',
      'Si la sonde et le connecteur sont bons, remplacez la carte électronique intérieure.',
    ],
    stepsEn: [
      'Check the room sensor connector on the IDU PCB and reconnect firmly if loose.',
      'Measure resistance with a multimeter (≈ 15 kΩ at 25°C): replace sensor if open/drifted.',
      'If both connector and sensor are normal, replace the IDU PCB.',
    ],
    partAr: 'حساس هواء الغرفة NTC 15 kΩ / لوحة IDU',
    partFr: 'Sonde d’ambiance NTC 15 kΩ / Carte IDU',
    partEn: '15 kΩ NTC room sensor / IDU PCB',
    measurementsAr: [
      { label: 'مقاومة الحساس عند 25°م', expectedValue: '15 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    measurementsFr: [
      { label: 'Résistance sonde à 25 °C', expectedValue: '15 kΩ', tool: 'Multimètre (Ω)' },
    ],
    measurementsEn: [
      { label: 'Sensor resistance at 25°C', expectedValue: '15 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'E2',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    ledAr: 'لمبة Timing: ومضتان | ODU: LED1 ON · LED2 FLASH · LED3 FLASH',
    ledFr: 'LED Timing : 2 clignotements | ODU : LED1 ON · LED2 FLASH · LED3 FLASH',
    ledEn: 'Timing LED: Flash twice | ODU: LED1 ON · LED2 FLASH · LED3 FLASH',
    titleAr: 'عطل حساس ملف المكثف الخارجي (ODU Condenser Sensor - 20 kΩ)',
    titleFr: 'Défaut sonde condenseur extérieur (ODU Condenser Sensor - 20 kΩ)',
    titleEn: 'ODU condenser sensor error (20 kΩ)',
    summaryAr: 'فتح أو قصر أو انفصال في حساس ملف المكثف بالوحدة الخارجية (قيمته القياسية 20 kΩ عند 25°م).',
    summaryFr: 'Connecteur desserré, coupure ou court-circuit sur la sonde du condenseur extérieur (valeur nominale 20 kΩ à 25 °C).',
    summaryEn: 'Loose connector, open circuit, or short circuit on the outdoor condenser coil sensor (nominal 20 kΩ at 25°C).',
    causesAr: [
      'رخاوة أو تلف موصّل حساس المكثف على اللوحة الخارجية.',
      'تلف حساس 20 kΩ أو تآكل سلكه.',
      'عطل دائرة قراءة الحساس في لوحة الوحدة الخارجية.',
    ],
    causesFr: [
      'Connecteur de sonde condenseur mal branché.',
      'Sonde 20 kΩ cassée, coupée ou hors plage.',
      'Défaut de la carte électronique extérieure (ODU PCB).',
    ],
    causesEn: [
      'Loose condenser sensor connector on the ODU PCB.',
      'Broken or drifted 20 kΩ condenser sensor.',
      'Faulty sensor input circuit on the ODU PCB.',
    ],
    stepsAr: [
      'افحص موصّل حساس المكثف الخارجي وأعد توصيله بإحكام.',
      'قس مقاومة الحساس عند 25°م (الطبيعي 20 kΩ): استبدل الحساس إذا كان مقطوعاً أو منحرفاً.',
      'إذا كان الحساس والتوصيل سليمين فاستبدل لوحة الوحدة الخارجية.',
    ],
    stepsFr: [
      'Vérifiez le connecteur de la sonde condenseur sur la carte extérieure.',
      'Mesurez sa résistance (≈ 20 kΩ à 25 °C) : remplacez la sonde si elle est hors valeur.',
      'Si la sonde et le câblage sont bons, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check and firmly reseat the outdoor condenser sensor connector.',
      'Measure resistance at 25°C (≈ 20 kΩ): replace the sensor if broken or out of spec.',
      'If sensor and wiring are normal, replace the ODU PCB.',
    ],
    partAr: 'حساس ملف المكثف NTC 20 kΩ / لوحة ODU',
    partFr: 'Sonde condenseur NTC 20 kΩ / Carte ODU',
    partEn: '20 kΩ NTC condenser sensor / ODU PCB',
    measurementsAr: [
      { label: 'مقاومة الحساس عند 25°م', expectedValue: '20 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    measurementsFr: [
      { label: 'Résistance sonde à 25 °C', expectedValue: '20 kΩ', tool: 'Multimètre (Ω)' },
    ],
    measurementsEn: [
      { label: 'Sensor resistance at 25°C', expectedValue: '20 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'E3',
    category: 'sensors',
    componentId: 'evap_sensor',
    severity: 'warning',
    ledAr: 'لمبة Heating: 3 ومضات | ODU: LED1 ON · LED2 FLASH · LED3 OFF',
    ledFr: 'LED Heating : 3 clignotements | ODU : LED1 ON · LED2 FLASH · LED3 OFF',
    ledEn: 'Heating LED: Flash 3 times | ODU: LED1 ON · LED2 FLASH · LED3 OFF',
    titleAr: 'عطل حساس ملف المبخر الداخلي (IDU Evaporator Sensor - 20 kΩ)',
    titleFr: 'Défaut sonde évaporateur intérieur (IDU Evaporator Sensor - 20 kΩ)',
    titleEn: 'IDU evaporator sensor error (20 kΩ)',
    summaryAr: 'فتح أو قصر أو انفصال في حساس ملف المبخر داخل الوحدة الداخلية (قيمته القياسية 20 kΩ عند 25°م).',
    summaryFr: 'Connecteur desserré, coupure ou court-circuit sur la sonde du serpentin évaporateur intérieur (valeur nominale 20 kΩ à 25 °C).',
    summaryEn: 'Loose connector, open circuit, or short circuit on the indoor evaporator coil sensor (nominal 20 kΩ at 25°C).',
    causesAr: [
      'رخاوة موصّل الحساس على لوحة الوحدة الداخلية.',
      'تلف حساس المبخر 20 kΩ أو تلف سلكه.',
      'عطل في لوحة الوحدة الداخلية.',
    ],
    causesFr: [
      'Connecteur de sonde évaporateur mal enfiché.',
      'Sonde NTC 20 kΩ coupée, écrasée ou défectueuse.',
      'Défaut de la carte électronique intérieure (IDU PCB).',
    ],
    causesEn: [
      'Loose evaporator sensor connector on the IDU PCB.',
      'Broken or drifted 20 kΩ evaporator NTC sensor.',
      'Faulty IDU PCB sensor input.',
    ],
    stepsAr: [
      'افحص موصّل حساس المبخر وأعد تركيبه بإحكام.',
      'قس مقاومة الحساس بالملتيميتر (≈ 20 kΩ عند 25°م): استبدل الحساس إذا كان تالفاً.',
      'إذا كان الحساس والتوصيل سليمين فاستبدل اللوحة الإلكترونية الداخلية.',
    ],
    stepsFr: [
      'Vérifiez le connecteur de la sonde évaporateur et rebranchez-le fermement.',
      'Mesurez la résistance (≈ 20 kΩ à 25 °C) : remplacez la sonde si elle est défectueuse.',
      'Si la sonde et le connecteur sont OK, remplacez la carte IDU PCB.',
    ],
    stepsEn: [
      'Inspect and reseat the evaporator sensor connector.',
      'Measure resistance (≈ 20 kΩ at 25°C): replace sensor if faulty.',
      'If sensor and connector are good, replace the IDU PCB.',
    ],
    partAr: 'حساس مبخر NTC 20 kΩ / لوحة IDU',
    partFr: 'Sonde évaporateur NTC 20 kΩ / Carte IDU',
    partEn: '20 kΩ NTC evaporator sensor / IDU PCB',
    measurementsAr: [
      { label: 'مقاومة الحساس عند 25°م', expectedValue: '20 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    measurementsFr: [
      { label: 'Résistance sonde à 25 °C', expectedValue: '20 kΩ', tool: 'Multimètre (Ω)' },
    ],
    measurementsEn: [
      { label: 'Sensor resistance at 25°C', expectedValue: '20 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'E4',
    category: 'fan',
    componentId: 'indoor_fan',
    severity: 'warning',
    modelNote: 'Wall-Mounted',
    ledAr: 'لمبة Heating: 4 ومضات | ODU: LED1 OFF · LED2 FLASH · LED3 ON',
    ledFr: 'LED Heating : 4 clignotements | ODU : LED1 OFF · LED2 FLASH · LED3 ON',
    ledEn: 'Heating LED: Flash 4 times | ODU: LED1 OFF · LED2 FLASH · LED3 ON',
    titleAr: 'عطل محرك مروحة الوحدة الداخلية (AC أو DC)',
    titleFr: 'Défaut moteur ventilateur intérieur (AC ou DC)',
    titleEn: 'IDU AC or DC fan motor error',
    summaryAr: 'توقف أو انخفاض سرعة محرك المروحة الداخلية بسبب عائق ميكانيكي أو تلف المكثف أو ملفات المحرك أو اللوحة (للوحدات الجدارية).',
    summaryFr: 'Blocage ou vitesse anormale du moteur de soufflage intérieur (AC ou DC) — unités murales.',
    summaryEn: 'Indoor fan motor failure (AC or DC) caused by blockage, tight bearings, loose connector, bad capacitor, or PCB fault (wall-mounted units).',
    causesAr: [
      'وجود عائق يمنع دوران الريشة أو ثقل في المحامل (رولمان).',
      'رخاوة موصّل المحرك على اللوحة الداخلية.',
      'تلف مكثف المروحة أو قطع/قصر في ملفات المحرك.',
      'عطل في لوحة الوحدة الداخلية.',
    ],
    causesFr: [
      'Turbine bloquée par un obstacle ou roulement grippé.',
      'Connecteur moteur mal branché sur la carte.',
      'Condensateur de ventilateur HS ou enroulements moteur coupés/en court-circuit.',
      'Défaut sur la carte de commande IDU.',
    ],
    causesEn: [
      'Fan wheel jammed by an obstruction or stiff bearings.',
      'Loose motor connector on the PCB.',
      'Failed fan capacitor or open/shorted motor windings.',
      'Faulty indoor PCB.',
    ],
    stepsAr: [
      'افصل الكهرباء وتأكد من عدم وجود عائق يمنع دوران المروحة.',
      'أدر الريشة باليد: إذا كان هناك ثقل كبير في الدوران فالمحمل تالف ← استبدل المحرك.',
      'افحص موصّل المحرك وأعد توصيله بإحكام.',
      'قس مقاومة مكثف المروحة (إذا كانت ما لا نهاية ∞ أو 0 فاستبدله).',
      'قس المقاومة بين أي سلكين من ملفات المحرك (إذا كانت ∞ أو 0 فاستبدل المحرك)، وإلا فاستبدل اللوحة.',
    ],
    stepsFr: [
      'Hors tension, vérifiez qu’aucun obstacle ne bloque la turbine.',
      'Tournez la turbine à la main : si la résistance est importante (roulement grippé), remplacez le moteur.',
      'Vérifiez et rebranchez fermement le connecteur moteur.',
      'Contrôlez le condensateur du ventilateur (résistance infinie ou nulle → remplacez le condensateur).',
      'Mesurez la résistance entre deux fils du moteur (∞ ou 0 → remplacez le moteur), sinon remplacez la carte PCB.',
    ],
    stepsEn: [
      'With power off, remove any barrier blocking the fan.',
      'Spin fan blades by hand: high turning resistance (tight bearing) → replace motor.',
      'Reconnect the motor connector firmly if loose.',
      'Check fan capacitor resistance (infinite or zero → replace capacitor).',
      'Check resistance between any two motor core wires (infinite or zero → replace motor); otherwise replace PCB.',
    ],
    partAr: 'محرك مروحة IDU / مكثف مروحة / لوحة IDU',
    partFr: 'Moteur ventilateur IDU / Condensateur / Carte IDU',
    partEn: 'IDU fan motor / Capacitor / IDU PCB',
  },
  {
    code: 'E5',
    category: 'communication',
    componentId: 'comm_cable',
    severity: 'critical',
    ledAr: 'لمبة Heating: 5 ومضات | ODU: LED1 FLASH · LED2 ON · LED3 ON',
    ledFr: 'LED Heating : 5 clignotements | ODU : LED1 FLASH · LED2 ON · LED3 ON',
    ledEn: 'Heating LED: Flash 5 times | ODU: LED1 FLASH · LED2 ON · LED3 ON',
    titleAr: 'عطل اتصال بين الوحدة الداخلية والخارجية (E5 / 5E)',
    titleFr: 'Erreur de communication IDU / ODU (E5 / 5E)',
    titleEn: 'ODU and IDU communication error (E5 / 5E)',
    summaryAr: 'فقدان الاتصال بين الوحدة الداخلية والخارجية بسبب قطع كابل الربط أو خطأ في توصيل الأطراف أو عطل إحدى اللوحتين.',
    summaryFr: 'Perte de communication entre l’unité intérieure et l’unité extérieure (câble coupé, inversé ou carte défectueuse).',
    summaryEn: 'Communication lost between indoor and outdoor units due to a broken/miswired interconnecting cable or faulty PCB.',
    causesAr: [
      'قطع أو تلف في كابل الربط الكهربائي بين الوحدتين.',
      'توصيل خاطئ لأسلاك الربط على روزيتة الوحدتين.',
      'تلف لوحة الوحدة الخارجية (ODU PCB) أو الداخلية (IDU PCB).',
    ],
    causesFr: [
      'Câble d’interconnexion coupé ou détérioré.',
      'Câblage incorrect sur les borniers intérieur / extérieur.',
      'Carte électronique extérieure (ODU PCB) ou intérieure (IDU PCB) hors service.',
    ],
    causesEn: [
      'Broken interconnecting power/signal cable.',
      'Incorrect wiring order on IDU/ODU terminal blocks.',
      'Faulty ODU PCB or IDU PCB.',
    ],
    stepsAr: [
      'افحص كابل التوصيل بين الوحدتين للتأكد من عدم وجود قطع ← استبدله إذا كان مقطوعاً.',
      'تحقق من مطابقة ترتيب الأسلاك على روزيتة الداخلية والخارجية مع مخطط التوصيل.',
      'إذا كانت الأسلاك سليمة فاستبدل لوحة الوحدة الخارجية (ODU PCB)، وإذا استمر العطل فاستبدل لوحة الداخلية (IDU PCB).',
    ],
    stepsFr: [
      'Vérifiez la continuité du câble de liaison : s’il est coupé, remplacez-le.',
      'Contrôlez la correspondance des fils entre les borniers IDU et ODU selon le schéma électrique.',
      'Remplacez la carte ODU PCB ; si le défaut persiste, remplacez la carte IDU PCB.',
    ],
    stepsEn: [
      'Check if the interconnecting cable is broken → replace if faulty.',
      'Verify terminal wiring between IDU and ODU matches the wiring diagram.',
      'Replace ODU PCB; if the fault remains, replace IDU PCB.',
    ],
    partAr: 'كابل الربط / لوحة ODU / لوحة IDU',
    partFr: 'Câble de liaison / Carte ODU / Carte IDU',
    partEn: 'Interconnecting cable / ODU PCB / IDU PCB',
  },
  {
    code: 'E8',
    category: 'communication',
    componentId: 'indoor_pcb',
    severity: 'warning',
    modelNote: 'Floor Standing Inverter',
    ledAr: 'بدون وميض محدد على الليدات (شاشة رقمية)',
    ledFr: 'Sans clignotement LED spécifique (afficheur)',
    ledEn: 'No specific LED blink pattern (display code)',
    titleAr: 'عطل اتصال بين لوحة الشاشة واللوحة الرئيسية (IDU)',
    titleFr: 'Défaut communication entre carte afficheur et carte PCB',
    titleEn: 'Communication fault between display board and PCB board',
    summaryAr: 'انقطاع الإشارة بين لوحة العرض (Display Board) واللوحة الإلكترونية الرئيسية في موديلات العمودي إنفرتر (Floor Standing).',
    summaryFr: 'Absence de liaison entre la carte d’affichage et la carte principale (modèles colonne / Floor Standing Inverter).',
    summaryEn: 'Broken communication between the display board and the main indoor PCB (Floor Standing Inverter models).',
    causesAr: [
      'ارتخاء أو قطع أو تركيب خاطئ لكابل الشاشة.',
      'عطل في لوحة الشاشة (Display Board).',
      'عطل في اللوحة الإلكترونية الرئيسية (IDU PCB).',
    ],
    causesFr: [
      'Nappe/câble entre afficheur et carte principale desserré, coupé ou mal branché.',
      'Carte d’affichage défectueuse.',
      'Carte électronique principale défectueuse.',
    ],
    causesEn: [
      'Loose, broken, or miswired cable between display board and PCB.',
      'Faulty display board.',
      'Faulty main PCB.',
    ],
    stepsAr: [
      'افحص كابل التوصيل بين لوحة الشاشة واللوحة الرئيسية وأعد تركيبه أو استبدله إذا كان تالفاً.',
      'إذا كان الكابل سليماً فاستبدل لوحة الشاشة أو اللوحة الرئيسية بشكل منفصل لتحديد الجزء المعطل.',
    ],
    stepsFr: [
      'Reconnectez ou remplacez le câble reliant la carte d’affichage à la carte principale.',
      'Si le câble est bon, remplacez la carte d’affichage ou la carte principale séparément.',
    ],
    stepsEn: [
      'Reconnect or replace the cable between the display board and the PCB.',
      'If the cable is good, replace the display board or PCB separately.',
    ],
    partAr: 'كابل الشاشة / لوحة العرض / لوحة IDU',
    partFr: 'Câble afficheur / Carte d’affichage / Carte PCB',
    partEn: 'Display cable / Display board / PCB',
  },
  {
    code: 'Eb',
    category: 'pcb',
    componentId: 'indoor_pcb',
    severity: 'critical',
    ledAr: 'بدون وميض محدد على الليدات',
    ledFr: 'Sans clignotement LED spécifique',
    ledEn: 'No specific LED blink pattern',
    titleAr: 'عطل ذاكرة EEPROM للوحة الداخلية (IDU PCB EE Error)',
    titleFr: 'Erreur mémoire EEPROM carte intérieure (IDU PCB EE)',
    titleEn: 'IDU PCB EE (EEPROM) error',
    summaryAr: 'تلف شريحة الذاكرة EEPROM على اللوحة الإلكترونية الداخلية؛ يوصى باستبدال اللوحة الداخلية.',
    summaryFr: 'La mémoire EEPROM de la carte intérieure est défectueuse ; le remplacement de la carte IDU PCB est recommandé.',
    summaryEn: 'The EEPROM memory chip on the indoor PCB is damaged; replacing the indoor PCB is recommended.',
    causesAr: ['تلف شريحة الذاكرة EEPROM بسبب تذبذب كهربائي أو تلف داخلي باللوحة.'],
    causesFr: ['EEPROM endommagée ou corrompue sur la carte intérieure.'],
    causesEn: ['Damaged or corrupted EEPROM chip on the indoor PCB.'],
    stepsAr: [
      'افصل الكهرباء لمدة دقيقتين ثم أعد التشغيل للتأكد من استمرار العطل.',
      'إذا استمر ظهور Eb فهذا يعني تلف الـ EEPROM ← استبدل اللوحة الإلكترونية الداخلية (IDU PCB).',
    ],
    stepsFr: [
      'Coupez l’alimentation puis redémarrez pour confirmer la persistance du défaut.',
      'Si Eb persiste, l’EEPROM est HS : remplacez la carte électronique intérieure (IDU PCB).',
    ],
    stepsEn: [
      'Power off and restart to confirm the error persists.',
      'Because the EEPROM is broken, replace the IDU PCB.',
    ],
    partAr: 'لوحة الوحدة الداخلية (IDU PCB)',
    partFr: 'Carte électronique intérieure (IDU PCB)',
    partEn: 'IDU PCB',
  },
  {
    code: 'F0',
    category: 'fan',
    componentId: 'outdoor_fan',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Heating: 11 ومضة | ODU: LED1 FLASH · LED2 OFF · LED3 OFF',
    ledFr: 'LED Heating : 11 clignotements | ODU : LED1 FLASH · LED2 OFF · LED3 OFF',
    ledEn: 'Heating LED: Flash 11 times | ODU: LED1 FLASH · LED2 OFF · LED3 OFF',
    titleAr: 'عطل محرك مروحة الوحدة الخارجية (ODU Fan Motor)',
    titleFr: 'Défaut moteur ventilateur extérieur (ODU Fan Motor)',
    titleEn: 'ODU fan motor error',
    summaryAr: 'توقف أو بطء غير طبيعي في مروحة الوحدة الخارجية بسبب عائق ميكانيكي أو تلف المكثف أو ملفات المحرك أو لوحة ODU.',
    summaryFr: 'Blocage ou défaut du moteur ventilateur condenseur (modèles Inverter).',
    summaryEn: 'Outdoor condenser fan motor error (Inverter models).',
    causesAr: [
      'عائق يمنع دوران المروحة الخارجية أو تلف المحامل.',
      'رخاوة موصّل المحرك على اللوحة الخارجية.',
      'تلف مكثف المروحة أو قصر/قطع بملفات المحرك.',
      'عطل في لوحة الوحدة الخارجية (ODU PCB).',
    ],
    causesFr: [
      'Hélice bloquée par un obstacle ou roulement grippé.',
      'Connecteur moteur desserré.',
      'Condensateur HS ou enroulements moteur coupés/en court-circuit.',
      'Défaut de la carte ODU PCB.',
    ],
    causesEn: [
      'Fan blade jammed or stiff motor bearing.',
      'Loose motor connector.',
      'Failed capacitor or open/shorted motor winding.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'افصل الكهرباء وتأكد من خلو المروحة الخارجية من أي عائق.',
      'أدر الريشة يدوياً: إذا كان الدوران ثقيلاً فاستبدل المحرك.',
      'أعد تثبيت موصّل المحرك بإحكام.',
      'قس مكثف المروحة وملفات المحرك (∞ أو 0 ← استبدل القطعة التالفة)، وإلا فاستبدل لوحة ODU.',
    ],
    stepsFr: [
      'Hors tension, vérifiez l’absence d’obstacle bloquant l’hélice.',
      'Tournez l’hélice à la main : forte résistance → remplacez le moteur.',
      'Rebranchez fermement le connecteur moteur.',
      'Contrôlez le condensateur et les enroulements du moteur (∞ ou 0 → remplacez), sinon remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Power off and remove any obstruction around the fan.',
      'Spin fan by hand: high resistance → replace motor.',
      'Reconnect the motor connector securely.',
      'Test fan capacitor and motor windings (∞ or 0 → replace); otherwise replace ODU PCB.',
    ],
    partAr: 'محرك مروحة خارجي / مكثف / لوحة ODU',
    partFr: 'Moteur ventilateur ODU / Condensateur / Carte ODU',
    partEn: 'ODU fan motor / Capacitor / ODU PCB',
  },
  {
    code: 'F1',
    category: 'compressor',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    ledAr: 'لمبة Timing: ومضة واحدة | ODU: LED1 FLASH · LED2 FLASH · LED3 ON',
    ledFr: 'LED Timing : 1 clignotement | ODU : LED1 FLASH · LED2 FLASH · LED3 ON',
    ledEn: 'Timing LED: Flash once | ODU: LED1 FLASH · LED2 FLASH · LED3 ON',
    titleAr: 'حماية وحدة القدرة الخارجية (ODU Module / IPM Protection)',
    titleFr: 'Protection module de puissance extérieur (IPM / ODU Module)',
    titleEn: 'ODU Module protection error',
    summaryAr: 'تُفعَّل الحماية عند انخفاض الجهد عن 120V أو عطل المفاعل الكهربائي (Reactor) أو اتساخ المكثف الخارجي أو تلف الضاغط أو لوحة ODU.',
    summaryFr: 'Protection du module de puissance IPM déclenchée (tension < 120 V, self/réacteur HS, condenseur encrassé, compresseur ou carte ODU).',
    summaryEn: 'ODU power module protection triggered by low voltage (< 120 V), loose/bad reactor, dirty condenser, damaged compressor, or faulty ODU PCB.',
    causesAr: [
      'انخفاض جهد التغذية الكهربائية أقل من 120V.',
      'رخاوة موصّل المفاعل الكهربائي (Reactor) أو تلفه (مقاومة ∞ أو 0).',
      'اتساخ المكثف الخارجي أو انسداد مدخل/مخرج الهواء.',
      'عطل الضاغط أو لوحة الوحدة الخارجية (ODU PCB).',
    ],
    causesFr: [
      'Tension d’alimentation inférieure à 120 V.',
      'Connecteur de self/réacteur desserré ou résistance infinie/nulle.',
      'Condenseur extérieur sale ou flux d’air bloqué.',
      'Compresseur défectueux ou carte ODU PCB hors service.',
    ],
    causesEn: [
      'Power supply too low (< 120 V).',
      'Loose reactor connector or infinite/zero resistance.',
      'Dirty outdoor condenser or obstructed airflow.',
      'Defective compressor or ODU PCB.',
    ],
    stepsAr: [
      'تحقق من جهد التغذية: إذا كان أقل من 120V فأعد التشغيل واستخدم منظّم جهد.',
      'افحص موصّل ومقاومة المفاعل الكهربائي (Reactor): أعد التوصيل أو استبدل المفاعل إذا كانت مقاومته ∞ أو 0.',
      'نظّف المكثف الخارجي وأزل أي عائق أمام الهواء وعدّل مكان التركيب.',
      'افحص الضاغط (استبدله إن كان تالفاً)، وإلا فاستبدل لوحة الوحدة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Vérifiez la tension secteur : si < 120 V, redémarrez l’appareil et installez un régulateur.',
      'Contrôlez le connecteur et la résistance du réacteur électrique : rebranchez ou remplacez-le si ∞ ou 0.',
      'Nettoyez le condenseur extérieur, dégagez les entrées/sorties d’air et ajustez l’emplacement.',
      'Vérifiez le compresseur (remplacez si HS), sinon remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check supply voltage: if < 120 V, restart and add a voltage regulator.',
      'Check electric reactor connector and resistance (∞ or 0 → reconnect/replace reactor).',
      'Clean the outdoor condenser, clear airflow obstructions, and adjust installation position.',
      'Check compressor (replace if damaged); otherwise replace ODU PCB.',
    ],
    partAr: 'مفاعل كهربائي (Reactor) / لوحة ODU / الضاغط',
    partFr: 'Réacteur / Carte ODU / Compresseur',
    partEn: 'Electric reactor / ODU PCB / Compressor',
  },
  {
    code: 'F2',
    category: 'electrical',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    ledAr: 'لمبة Cooling: ومضتان | ODU: LED1 FLASH · LED2 FLASH · LED3 OFF',
    ledFr: 'LED Cooling : 2 clignotements | ODU : LED1 FLASH · LED2 FLASH · LED3 OFF',
    ledEn: 'Cooling LED: Flash twice | ODU: LED1 FLASH · LED2 FLASH · LED3 OFF',
    titleAr: 'حماية دائرة PFC للوحدة الخارجية (ODU PFC Protection)',
    titleFr: 'Protection PFC unité extérieure (ODU PFC Protection)',
    titleEn: 'ODU PFC Protection Error',
    summaryAr: 'عطل في دائرة تصحيح معامل القدرة (PFC) على اللوحة الخارجية أو هبوط حاد في جهد التغذية (< 120V).',
    summaryFr: 'Déclenchement de la protection PFC sur la carte extérieure ou tension secteur trop basse (< 120 V).',
    summaryEn: 'Power Factor Correction (PFC) protection triggered on the outdoor PCB or by low mains voltage (< 120 V).',
    causesAr: [
      'ظهور F2 فور تشغيل الجهاز يدل على تلف مباشر في لوحة ODU.',
      'انخفاض جهد التغذية الكهربائية عن 120V.',
      'عطل في دائرة PFC على لوحة الوحدة الخارجية.',
    ],
    causesFr: [
      'Apparition immédiate de F2 à la mise sous tension (carte ODU HS).',
      'Tension d’alimentation inférieure à 120 V.',
      'Défaut interne de l’étage PFC sur la carte extérieure.',
    ],
    causesEn: [
      'Immediate F2 on startup indicates a failed ODU PCB.',
      'Supply voltage below 120 V.',
      'Internal PFC circuit fault on the ODU PCB.',
    ],
    stepsAr: [
      'إذا ظهر F2 فوراً بمجرد تشغيل المكيف ← استبدل لوحة الوحدة الخارجية (ODU PCB).',
      'إذا لم يظهر فوراً فتحقق من الجهد: إذا كان < 120V فأعد التشغيل واستخدم منظّم جهد.',
      'إذا كان الجهد طبيعياً فاستبدل لوحة الوحدة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Si F2 s’affiche dès l’allumage du climatiseur → remplacez directement la carte ODU PCB.',
      'Sinon, mesurez la tension secteur : si < 120 V, redémarrez et ajoutez un régulateur de tension.',
      'Si la tension est correcte, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'If F2 appears immediately when powered on → replace ODU PCB.',
      'Check supply voltage: if < 120 V, power cycle and install a voltage regulator.',
      'If voltage is normal, replace ODU PCB.',
    ],
    partAr: 'لوحة الوحدة الخارجية (ODU PCB) / منظّم جهد',
    partFr: 'Carte électronique extérieure (ODU PCB) / Régulateur',
    partEn: 'ODU PCB / Voltage regulator',
  },
  {
    code: 'F3',
    category: 'compressor',
    componentId: 'compressor',
    severity: 'critical',
    modelNote: 'Inverter',
    ledAr: 'لمبة Timing: 3 ومضات | ODU: LED1 FLASH · LED2 ON · LED3 FLASH',
    ledFr: 'LED Timing : 3 clignotements | ODU : LED1 FLASH · LED2 ON · LED3 FLASH',
    ledEn: 'Timing LED: Flash 3 times | ODU: LED1 FLASH · LED2 ON · LED3 FLASH',
    titleAr: 'فشل بدء تشغيل الضاغط أو فقدان التزامن (Out-of-step)',
    titleFr: 'Échec démarrage compresseur ou perte de pas (Out-of-step)',
    titleEn: 'Compressor start failure or out-of-step Error',
    summaryAr: 'فشل الضاغط الإنفرتر في الإقلاع أو فقدان التزامن بسبب عطل اللوحة أو انخفاض الجهد أو اتساخ المكثف أو تلف ملفات الضاغط.',
    summaryFr: 'Le compresseur Inverter échoue au démarrage ou décroche (carte ODU, tension < 120 V, condenseur sale ou compresseur HS).',
    summaryEn: 'Inverter compressor fails to start or goes out-of-step due to ODU PCB fault, low voltage, dirty condenser, or damaged compressor.',
    causesAr: [
      'ظهور F3 فوراً عند تشغيل الوحدة الخارجية يشير لعطل لوحة ODU.',
      'انخفاض جهد التغذية عن 120V.',
      'اتساخ المكثف الخارجي أو انسداد التهوية.',
      'تلف ملفات الضاغط (مقاومة ∞ أو 0 بين أي طرفين).',
    ],
    causesFr: [
      'Apparition immédiate de F3 au démarrage de l’ODU (carte ODU HS).',
      'Tension d’alimentation < 120 V.',
      'Condenseur extérieur encrassé ou mal ventilé.',
      'Enroulements du compresseur coupés ou en court-circuit (∞ ou 0 Ω).',
    ],
    causesEn: [
      'Immediate F3 on ODU startup indicates faulty ODU PCB.',
      'Low supply voltage (< 120 V).',
      'Dirty outdoor condenser or poor airflow.',
      'Damaged compressor winding (∞ or 0 Ω between any 2 terminals).',
    ],
    stepsAr: [
      'إذا ظهر F3 فوراً عند تشغيل الوحدة الخارجية ← استبدل لوحة ODU PCB.',
      'افحص الجهد: إذا كان < 120V فأعد التشغيل واستخدم منظّم جهد.',
      'نظّف المكثف الخارجي وأزل أي عائق عن مدخل ومخرج الهواء.',
      'قس المقاومة بين أي طرفين من أطراف الضاغط (U, V, W): إذا كانت ∞ أو 0 فاستبدل الضاغط، وإلا فاستبدل لوحة ODU.',
    ],
    stepsFr: [
      'Si F3 s’affiche dès le démarrage de l’ODU → remplacez la carte ODU PCB.',
      'Contrôlez la tension : si < 120 V, redémarrez et installez un régulateur.',
      'Nettoyez le condenseur extérieur et dégagez le flux d’air.',
      'Mesurez la résistance entre deux bornes du compresseur : si ∞ ou 0 → remplacez le compresseur ; sinon remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'If F3 appears as soon as ODU turns on → replace ODU PCB.',
      'Check supply voltage: if < 120 V, power cycle and add a voltage regulator.',
      'Clean the outdoor condenser and clear airflow obstructions.',
      'Measure resistance between any 2 compressor terminals (∞ or 0 → replace compressor); otherwise replace ODU PCB.',
    ],
    partAr: 'لوحة الوحدة الخارجية (ODU PCB) / الضاغط',
    partFr: 'Carte ODU PCB / Compresseur',
    partEn: 'ODU PCB / Compressor',
  },
  {
    code: 'F4',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Timing: 4 ومضات | ODU: LED1 FLASH · LED2 OFF · LED3 FLASH',
    ledFr: 'LED Timing : 4 clignotements | ODU : LED1 FLASH · LED2 OFF · LED3 FLASH',
    ledEn: 'Timing LED: Flash 4 times | ODU: LED1 FLASH · LED2 OFF · LED3 FLASH',
    titleAr: 'عطل حساس طرد الضاغط (ODU Discharge Sensor - 50 kΩ)',
    titleFr: 'Défaut sonde de refoulement compresseur (50 kΩ)',
    titleEn: 'ODU discharge sensor error (50 kΩ)',
    summaryAr: 'فتح أو قصر أو انفصال في حساس حرارة خط طرد الضاغط بالوحدة الخارجية (قيمته القياسية 50 kΩ عند 25°م).',
    summaryFr: 'Connecteur desserré, coupure ou court-circuit sur la sonde de refoulement compresseur (50 kΩ à 25 °C).',
    summaryEn: 'Loose connector, open circuit, or short circuit on the compressor discharge temperature sensor (nominal 50 kΩ at 25°C).',
    causesAr: [
      'رخاوة موصّل حساس الطرد.',
      'تلف حساس 50 kΩ بسبب الحرارة العالية.',
      'عطل في لوحة الوحدة الخارجية.',
    ],
    causesFr: [
      'Connecteur de sonde de refoulement mal branché.',
      'Sonde NTC 50 kΩ cassée ou dérivée sous la chaleur.',
      'Défaut de la carte électronique extérieure.',
    ],
    causesEn: [
      'Loose discharge sensor connector.',
      'Broken or drifted 50 kΩ NTC discharge sensor.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'افحص موصّل حساس الطرد وأعد توصيله بإحكام.',
      'قس مقاومة الحساس عند 25°م (الطبيعي 50 kΩ): استبدل الحساس إن كان تالفاً.',
      'إذا كان الحساس والتوصيل سليمين فاستبدل لوحة الوحدة الخارجية.',
    ],
    stepsFr: [
      'Vérifiez et rebranchez fermement le connecteur de la sonde de refoulement.',
      'Mesurez sa résistance (≈ 50 kΩ à 25 °C) : remplacez la sonde si elle est hors norme.',
      'Sinon, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check and reseat the discharge sensor connector.',
      'Measure resistance at 25°C (≈ 50 kΩ): replace sensor if faulty.',
      'Otherwise, replace the ODU PCB.',
    ],
    partAr: 'حساس طرد الضاغط NTC 50 kΩ / لوحة ODU',
    partFr: 'Sonde de refoulement NTC 50 kΩ / Carte ODU',
    partEn: '50 kΩ NTC discharge sensor / ODU PCB',
    measurementsAr: [
      { label: 'مقاومة الحساس عند 25°م', expectedValue: '50 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    measurementsFr: [
      { label: 'Résistance sonde à 25 °C', expectedValue: '50 kΩ', tool: 'Multimètre (Ω)' },
    ],
    measurementsEn: [
      { label: 'Sensor resistance at 25°C', expectedValue: '50 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'F6',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Timing: 6 ومضات | ODU: LED1 OFF · LED2 FLASH · LED3 FLASH',
    ledFr: 'LED Timing : 6 clignotements | ODU : LED1 OFF · LED2 FLASH · LED3 FLASH',
    ledEn: 'Timing LED: Flash 6 times | ODU: LED1 OFF · LED2 FLASH · LED3 FLASH',
    titleAr: 'عطل حساس درجة حرارة الجو الخارجي (ODU Room Sensor - 15 kΩ)',
    titleFr: 'Défaut sonde d’ambiance extérieure (ODU Room Sensor - 15 kΩ)',
    titleEn: 'ODU room (ambient) sensor error (15 kΩ)',
    summaryAr: 'فتح أو قصر أو انفصال في حساس الهواء الخارجي (قيمته القياسية 15 kΩ عند 25°م).',
    summaryFr: 'Connecteur desserré, coupure ou court-circuit sur la sonde de température ambiante extérieure (15 kΩ à 25 °C).',
    summaryEn: 'Loose connector, open circuit, or short circuit on the outdoor ambient sensor (nominal 15 kΩ at 25°C).',
    causesAr: [
      'رخاوة موصّل حساس الجو الخارجي.',
      'تلف حساس 15 kΩ أو سلكه.',
      'عطل في لوحة الوحدة الخارجية.',
    ],
    causesFr: [
      'Connecteur de sonde ambiante extérieure desserré.',
      'Sonde NTC 15 kΩ défectueuse ou coupée.',
      'Défaut de la carte électronique extérieure.',
    ],
    causesEn: [
      'Loose outdoor ambient sensor connector.',
      'Damaged 15 kΩ NTC outdoor sensor.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'افحص موصّل الحساس الخارجي وأعد توصيله بإحكام.',
      'قس مقاومة الحساس (≈ 15 kΩ عند 25°م): استبدل الحساس إن كان خارج القيمة.',
      'إذا كان الحساس سليماً فاستبدل لوحة الوحدة الخارجية.',
    ],
    stepsFr: [
      'Vérifiez et rebranchez le connecteur de la sonde extérieure.',
      'Mesurez sa résistance (≈ 15 kΩ à 25 °C) : remplacez la sonde si défectueuse.',
      'Sinon, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check and reseat the outdoor ambient sensor connector.',
      'Measure resistance (≈ 15 kΩ at 25°C): replace sensor if faulty.',
      'Otherwise, replace the ODU PCB.',
    ],
    partAr: 'حساس هواء خارجي NTC 15 kΩ / لوحة ODU',
    partFr: 'Sonde extérieure NTC 15 kΩ / Carte ODU',
    partEn: '15 kΩ NTC outdoor ambient sensor / ODU PCB',
    measurementsAr: [
      { label: 'مقاومة الحساس عند 25°م', expectedValue: '15 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    measurementsFr: [
      { label: 'Résistance sonde à 25 °C', expectedValue: '15 kΩ', tool: 'Multimètre (Ω)' },
    ],
    measurementsEn: [
      { label: 'Sensor resistance at 25°C', expectedValue: '15 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'F7',
    category: 'electrical',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    modelNote: 'Inverter (ODU LED)',
    ledAr: 'ODU: LED1 OFF · LED2 OFF · LED3 ON',
    ledFr: 'ODU : LED1 OFF · LED2 OFF · LED3 ON',
    ledEn: 'ODU: LED1 OFF · LED2 OFF · LED3 ON',
    titleAr: 'حماية عتبة الجهد الكهربائي (Voltage Threshold Protection)',
    titleFr: 'Protection seuil de tension (Voltage Threshold Protection)',
    titleEn: 'Voltage threshold protection error',
    summaryAr: 'ارتفاع أو انخفاض جهد التغذية خارج الحد المسموح به للوحدة الخارجية الإنفرتر (يظهر في جدول ليدات ODU).',
    summaryFr: 'Protection déclenchée lorsque la tension d’alimentation sort de la plage admise (référencé sur les LEDs de la carte ODU).',
    summaryEn: 'Supply voltage exceeded or dropped below the allowed threshold (listed on the inverter ODU LED table).',
    causesAr: [
      'انخفاض أو ارتفاع جهد الشبكة الكهربائية.',
      'ارتخاء توصيلات التغذية أو القاطع.',
      'عطل في دائرة استشعار الجهد على لوحة ODU.',
    ],
    causesFr: [
      'Tension secteur trop haute ou trop basse.',
      'Mauvais serrage du disjoncteur ou du câble d’alimentation.',
      'Défaut du circuit de mesure de tension sur la carte ODU PCB.',
    ],
    causesEn: [
      'Mains overvoltage or undervoltage.',
      'Loose breaker or power supply wiring.',
      'Faulty voltage sensing circuit on the ODU PCB.',
    ],
    stepsAr: [
      'قس جهد التغذية الكهربائية وتأكد من استقراره.',
      'ركّب منظّم جهد عند تذبذب الكهرباء.',
      'تحقق من سلامة كابل التغذية واللوحة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Mesurez la tension secteur et vérifiez sa stabilité.',
      'Installez un régulateur de tension si le réseau est instable.',
      'Contrôlez les serrages électriques et la carte ODU PCB.',
    ],
    stepsEn: [
      'Measure mains voltage and confirm stability.',
      'Install a voltage regulator if supply fluctuates.',
      'Inspect power wiring and ODU PCB.',
    ],
    partAr: 'منظّم جهد / لوحة ODU PCB',
    partFr: 'Régulateur de tension / Carte ODU PCB',
    partEn: 'Voltage regulator / ODU PCB',
  },
  {
    code: 'F8',
    category: 'communication',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    modelNote: 'Inverter',
    ledAr: 'ODU: LED1 FLASH · LED2 ON · LED3 OFF',
    ledFr: 'ODU : LED1 FLASH · LED2 ON · LED3 OFF',
    ledEn: 'ODU: LED1 FLASH · LED2 ON · LED3 OFF',
    titleAr: 'عطل اتصال بين اللوحة الرئيسية ووحدة الموديول بالوحدة الخارجية',
    titleFr: 'Erreur communication ODU entre carte principale et carte module',
    titleEn: 'ODU communication error between main PCB board and module board',
    summaryAr: 'فقدان الاتصال الداخلي بين اللوحة الرئيسية (Main PCB) ولوحة القدرة/الموديول (Module Board) داخل الوحدة الخارجية.',
    summaryFr: 'Perte de dialogue interne entre la carte principale et la carte module dans l’unité extérieure.',
    summaryEn: 'Lost internal communication between the outdoor main PCB and power module board.',
    causesAr: [
      'ارتخاء أو تلف كابل/شريط الربط بين اللوحتين.',
      'عطل في اللوحة الرئيسية أو لوحة الموديول بالوحدة الخارجية.',
    ],
    causesFr: [
      'Câble ou nappe interne desserré ou endommagé.',
      'Défaut sur la carte principale ODU ou la carte module.',
    ],
    causesEn: [
      'Loose or damaged internal ribbon/wire between boards.',
      'Faulty outdoor main PCB or module board.',
    ],
    stepsAr: [
      'افصل الكهرباء وانتظر تفريغ المكثفات.',
      'افحص كابل الاتصال بين اللوحة الرئيسية ولوحة الموديول وأعد تثبيته أو استبدله.',
      'إذا استمر العطل فاستبدل لوحة الموديول أو اللوحة الرئيسية للوحدة الخارجية.',
    ],
    stepsFr: [
      'Coupez l’alimentation et attendez la décharge des condensateurs.',
      'Contrôlez et rebranchez le câble reliant la carte principale et la carte module.',
      'Si le défaut persiste, remplacez la carte module ou la carte principale ODU.',
    ],
    stepsEn: [
      'Disconnect power and wait for capacitors to discharge.',
      'Inspect and reseat/replace the internal cable between main PCB and module board.',
      'If persistent, replace the module board or outdoor main PCB.',
    ],
    partAr: 'كابل الربط الداخلي / لوحة الموديول / لوحة ODU الرئيسية',
    partFr: 'Câble interne / Carte module / Carte principale ODU',
    partEn: 'Internal harness / Module board / ODU main PCB',
  },
  {
    code: 'F9',
    category: 'pcb',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    modelNote: 'Inverter',
    ledAr: 'لمبة Timing: 9 ومضات | ODU: LED1 FLASH · LED2 OFF · LED3 ON',
    ledFr: 'LED Timing : 9 clignotements | ODU : LED1 FLASH · LED2 OFF · LED3 ON',
    ledEn: 'Timing LED: Flash 9 times | ODU: LED1 FLASH · LED2 OFF · LED3 ON',
    titleAr: 'عطل ذاكرة EEPROM للوحة الخارجية (ODU PCB EE Error)',
    titleFr: 'Erreur mémoire EEPROM carte extérieure (ODU PCB EE)',
    titleEn: 'ODU PCB EE (EEPROM) error',
    summaryAr: 'تلف شريحة الذاكرة EEPROM على اللوحة الإلكترونية الخارجية؛ يوصى باستبدال اللوحة الخارجية.',
    summaryFr: 'La mémoire EEPROM de la carte extérieure est endommagée ; remplacez la carte ODU PCB.',
    summaryEn: 'The EEPROM memory chip on the outdoor PCB is damaged; replacing the outdoor PCB is recommended.',
    causesAr: ['تلف شريحة الذاكرة EEPROM على لوحة الوحدة الخارجية.'],
    causesFr: ['Puce EEPROM défectueuse ou corrompue sur la carte extérieure.'],
    causesEn: ['Damaged or corrupted EEPROM chip on the ODU PCB.'],
    stepsAr: [
      'افصل الكهرباء لمدة دقيقتين ثم أعد التشغيل للتأكد من ثبات العطل.',
      'عند استمرار F9 استبدل اللوحة الإلكترونية الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Coupez l’alimentation puis redémarrez pour confirmer la panne.',
      'Si F9 persiste, remplacez la carte électronique extérieure (ODU PCB).',
    ],
    stepsEn: [
      'Power cycle to verify the fault persists.',
      'Because the EEPROM is broken, replace the ODU PCB.',
    ],
    partAr: 'لوحة الوحدة الخارجية (ODU PCB)',
    partFr: 'Carte électronique extérieure (ODU PCB)',
    partEn: 'ODU PCB',
  },
  {
    code: 'FA',
    category: 'sensors',
    componentId: 'cond_sensor',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Timing: 10 ومضات',
    ledFr: 'LED Timing : 10 clignotements',
    ledEn: 'Timing LED: Flash 10 times',
    titleAr: 'عطل حساس خط السحب (Suction Sensor - 20 kΩ)',
    titleFr: 'Défaut sonde d’aspiration (Suction Sensor - 20 kΩ)',
    titleEn: 'Suction sensor error (20 kΩ)',
    summaryAr: 'فتح أو قصر أو انفصال في حساس خط السحب بالوحدة الخارجية (قيمته القياسية 20 kΩ عند 25°م).',
    summaryFr: 'Connecteur desserré, coupure ou court-circuit sur la sonde d’aspiration (20 kΩ à 25 °C).',
    summaryEn: 'Loose connector, open circuit, or short circuit on the suction temperature sensor (nominal 20 kΩ at 25°C).',
    causesAr: [
      'رخاوة موصّل حساس السحب.',
      'تلف حساس 20 kΩ أو سلكه.',
      'عطل في لوحة الوحدة الخارجية.',
    ],
    causesFr: [
      'Connecteur de sonde d’aspiration mal branché.',
      'Sonde NTC 20 kΩ coupée ou hors tolérance.',
      'Défaut de la carte électronique extérieure.',
    ],
    causesEn: [
      'Loose suction sensor connector.',
      'Damaged or drifted 20 kΩ NTC suction sensor.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'افحص موصّل حساس السحب وأعد توصيله بإحكام.',
      'قس مقاومة الحساس عند 25°م (≈ 20 kΩ): استبدل الحساس إن كان تالفاً.',
      'إذا كان الحساس والتوصيل سليمين فاستبدل اللوحة الإلكترونية.',
    ],
    stepsFr: [
      'Vérifiez et rebranchez le connecteur de la sonde d’aspiration.',
      'Mesurez sa résistance (≈ 20 kΩ à 25 °C) : remplacez-la si elle est hors norme.',
      'Sinon, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check and reseat the suction sensor connector.',
      'Measure resistance (≈ 20 kΩ at 25°C): replace sensor if faulty.',
      'Otherwise, replace the ODU PCB.',
    ],
    partAr: 'حساس السحب NTC 20 kΩ / لوحة ODU',
    partFr: 'Sonde d’aspiration NTC 20 kΩ / Carte ODU',
    partEn: '20 kΩ NTC suction sensor / ODU PCB',
    measurementsAr: [
      { label: 'مقاومة الحساس عند 25°م', expectedValue: '20 kΩ', tool: 'ملتيميتر (Ω)' },
    ],
    measurementsFr: [
      { label: 'Résistance sonde à 25 °C', expectedValue: '20 kΩ', tool: 'Multimètre (Ω)' },
    ],
    measurementsEn: [
      { label: 'Sensor resistance at 25°C', expectedValue: '20 kΩ', tool: 'Multimeter (Ω)' },
    ],
  },
  {
    code: 'Fb',
    category: 'fan',
    componentId: 'indoor_fan',
    severity: 'warning',
    modelNote: 'Floor Standing',
    ledAr: 'لمبة Heating: 4 ومضات',
    ledFr: 'LED Heating : 4 clignotements',
    ledEn: 'Heating LED: Flash 4 times',
    titleAr: 'عطل محرك مروحة DC للوحدة الداخلية (عمودي / Floor Standing)',
    titleFr: 'Défaut moteur ventilateur DC intérieur (Floor Standing)',
    titleEn: 'IDU DC motor error (Floor Standing)',
    summaryAr: 'توقف أو عطل محرك المروحة الداخلية DC في موديلات العمودي (Floor Standing) بسبب عائق ميكانيكي أو تلف المحرك أو اللوحة.',
    summaryFr: 'Défaut du moteur ventilateur DC intérieur sur unités colonne / Floor Standing.',
    summaryEn: 'Indoor DC fan motor fault on Floor Standing units.',
    causesAr: [
      'انسداد المروحة أو ثقل في دوران المحامل.',
      'رخاوة موصّل المحرك على اللوحة الداخلية.',
      'تلف محرك DC أو مكثفه/دائرته أو لوحة IDU.',
    ],
    causesFr: [
      'Turbine bloquée ou roulement grippé.',
      'Connecteur moteur desserré.',
      'Moteur DC ou carte électronique intérieure défectueuse.',
    ],
    causesEn: [
      'Blocked fan wheel or stiff bearings.',
      'Loose motor connector.',
      'Failed DC motor or faulty indoor PCB.',
    ],
    stepsAr: [
      'افصل الكهرباء وتأكد من خلو المروحة من العوائق ومن سلاسة الدوران يدوياً.',
      'أعد تثبيت موصّل المحرك بإحكام.',
      'افحص المحرك ومقاومات أسلاكه واستبدله إن كان تالفاً، وإلا فاستبدل اللوحة الداخلية.',
    ],
    stepsFr: [
      'Hors tension, vérifiez l’absence d’obstacle et la rotation libre de la turbine.',
      'Rebranchez fermement le connecteur moteur.',
      'Contrôlez le moteur et ses enroulements (remplacez si HS), sinon remplacez la carte IDU PCB.',
    ],
    stepsEn: [
      'Power off, clear obstructions, and check smooth blade rotation.',
      'Reconnect the motor plug firmly.',
      'Test motor resistance/windings (replace if faulty); otherwise replace IDU PCB.',
    ],
    partAr: 'محرك مروحة DC داخلي / لوحة IDU',
    partFr: 'Moteur ventilateur DC intérieur / Carte IDU',
    partEn: 'IDU DC fan motor / IDU PCB',
  },
  {
    code: 'P2',
    category: 'refrigerant',
    componentId: 'refrigerant_pipes',
    severity: 'critical',
    ledAr: 'لمبة Timing: 5 ومضات',
    ledFr: 'LED Timing : 5 clignotements',
    ledEn: 'Timing LED: Flash 5 times',
    titleAr: 'حماية مفتاح الضغط العالي (High-Pressure Switch Protection)',
    titleFr: 'Protection pressostat haute pression (High-Pressure Switch)',
    titleEn: 'High-pressure switch protection',
    summaryAr: 'فتح مفتاح الضغط العالي بسبب ارتخاء توصيله أو تلفه أو ارتفاع الضغط نتيجة اتساخ المكثف الخارجي أو عطل اللوحة.',
    summaryFr: 'Déclenchement du pressostat HP (connecteur desserré, pressostat HS, condenseur encrassé ou carte ODU).',
    summaryEn: 'High-pressure switch protection triggered by a loose/failed switch, dirty outdoor condenser, or faulty ODU PCB.',
    causesAr: [
      'رخاوة موصّل مفتاح الضغط العالي.',
      'تلف مفتاح الضغط العالي (مقاومة ∞ أو 0).',
      'اتساخ المكثف الخارجي أو انسداد مسار الهواء.',
      'عطل في لوحة الوحدة الخارجية (ODU PCB).',
    ],
    causesFr: [
      'Connecteur du pressostat HP desserré.',
      'Pressostat haute pression HS (résistance ∞ ou 0).',
      'Condenseur extérieur sale ou mal ventilé.',
      'Carte ODU PCB défectueuse.',
    ],
    causesEn: [
      'Loose high-pressure switch connector.',
      'Failed HP switch (resistance ∞ or 0).',
      'Dirty outdoor condenser or blocked airflow.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'افحص موصّل مفتاح الضغط العالي وأعد تثبيته بإحكام.',
      'قس مقاومة مفتاح الضغط العالي: إذا كانت ∞ أو 0 فاستبدله.',
      'نظّف المكثف الخارجي وأزل أي عوائق واضبط موقع الوحدة.',
      'إذا كانت جميع الخطوات سليمة فاستبدل لوحة الوحدة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Rebranchez fermement le câble du pressostat haute pression.',
      'Mesurez la résistance du pressostat : si ∞ ou 0 → remplacez le pressostat.',
      'Nettoyez le condenseur extérieur, dégagez les obstacles et ajustez l’installation.',
      'Si tout est conforme, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Reconnect the high-pressure switch cable if loose.',
      'Measure HP switch resistance (infinite or zero → replace pressure switch).',
      'Clean outdoor condenser, remove obstructions, and adjust installation position.',
      'If normal, replace the ODU PCB.',
    ],
    partAr: 'مفتاح الضغط العالي (HP Switch) / لوحة ODU',
    partFr: 'Pressostat HP / Carte ODU',
    partEn: 'High-pressure switch / ODU PCB',
  },
  {
    code: 'P3',
    category: 'refrigerant',
    componentId: 'refrigerant_pipes',
    severity: 'warning',
    ledAr: 'لمبة Heating: 6 ومضات',
    ledFr: 'LED Heating : 6 clignotements',
    ledEn: 'Heating LED: Flash 6 times',
    titleAr: 'حماية نقص غاز التبريد (Lack of Refrigerant Protection)',
    titleFr: 'Protection manque de réfrigérant (Lack of Refrigerant)',
    titleEn: 'Lack of refrigerant Protection',
    summaryAr: 'اكتشاف نقص شحنة الفريون أو عدم فتح صمام الخدمة بالكامل أو وجود تسريب في المواسير أو المبادل الحراري.',
    summaryFr: 'Manque de gaz réfrigérant, vanne de service partiellement fermée ou fuite sur tuyauterie / échangeur.',
    summaryEn: 'Triggered by partially closed stop valve, pipe/coil leak, or insufficient refrigerant charge.',
    causesAr: [
      'صمام الخدمة (Stop Valve) غير مفتوح بالكامل.',
      'تسريب أو كسر في مواسير الربط أو المبادل الحراري.',
      'نقص في كمية غاز التبريد.',
    ],
    causesFr: [
      'Vanne de service partiellement fermée.',
      'Tuyauterie de liaison ou échangeur percé / en fuite.',
      'Charge en réfrigérant insuffisante.',
    ],
    causesEn: [
      'Service stop valve not fully open.',
      'Broken/leaking connecting pipe or heat exchanger.',
      'Insufficient refrigerant charge.',
    ],
    stepsAr: [
      'تأكد من فتح صمامات الخدمة بالكامل.',
      'افحص مواسير الربط والمبادل الحراري بحثاً عن تسريب ← أصلح/استبدل الأجزاء التالفة وأعد الشحن.',
      'إذا لم يوجد كسر ظاهر فقم بإضافة شحنة غاز التبريد المناسبة.',
    ],
    stepsFr: [
      'Ouvrez complètement les vannes de service.',
      'Contrôlez l’étanchéité des liaisons et échangeurs → réparez/remplacez les pièces abîmées et rechargez.',
      'En cas de sous-charge simple, complétez la charge en réfrigérant.',
    ],
    stepsEn: [
      'Open service stop valves fully.',
      'Check connecting pipes and heat exchangers for leaks → replace broken parts and refill.',
      'If short on refrigerant, recharge to specification.',
    ],
    partAr: 'صمام الخدمة / مواسير التبريد / غاز الفريون',
    partFr: 'Vanne de service / Tuyauterie / Réfrigérant',
    partEn: 'Stop valve / Connecting pipe / Refrigerant',
  },
  {
    code: 'P4',
    category: 'refrigerant',
    componentId: 'cond_sensor',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Cooling: 4 ومضات',
    ledFr: 'LED Cooling : 4 clignotements',
    ledEn: 'Cooling LED: Flash 4 times',
    titleAr: 'حماية زيادة حمل المكثف (وضع التبريد)',
    titleFr: 'Protection surcharge condenseur (mode refroidissement)',
    titleEn: 'Condenser overload Protection (Cooling mode)',
    summaryAr: 'ارتفاع حرارة ملف المكثف في وضع التبريد بسبب تلف حساس 20 kΩ أو بطء مروحة المكثف أو اتساخ الوحدة الخارجية.',
    summaryFr: 'Surchauffe du condenseur en mode froid (sonde 20 kΩ, ventilateur ODU lent, condenseur sale ou carte ODU).',
    summaryEn: 'Condenser overheating in cooling mode due to abnormal 20 kΩ sensor, slow ODU fan, dirty condenser, or ODU PCB.',
    causesAr: [
      'انحراف مقاومة حساس المكثف (20 kΩ).',
      'انخفاض سرعة مروحة الوحدة الخارجية (ضعف المكثف أو المحرك).',
      'اتساخ المكثف الخارجي أو انسداد مسار الهواء.',
      'عطل في لوحة الوحدة الخارجية.',
    ],
    causesFr: [
      'Résistance de la sonde condenseur (20 kΩ) anormale.',
      'Vitesse du ventilateur extérieur trop faible (condensateur ou moteur HS).',
      'Condenseur encrassé ou circulation d’air bloquée.',
      'Défaut sur la carte ODU PCB.',
    ],
    causesEn: [
      'Abnormal condenser sensor resistance (20 kΩ).',
      'ODU fan motor speed too low (weak capacitor or motor).',
      'Dirty outdoor condenser or blocked airflow.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'قس مقاومة حساس المكثف (≈ 20 kΩ عند 25°م) واستبدله إذا كان منحرفاً.',
      'افحص سرعة المروحة الخارجية ← استبدل مكثف المحرك ثم المحرك إذا لزم.',
      'نظّف المكثف الخارجي وأزل أي عوائق واضبط موقع التركيب.',
      'إذا كانت كل الفحوصات سليمة فاستبدل لوحة ODU PCB.',
    ],
    stepsFr: [
      'Vérifiez la sonde condenseur : remplacez la sonde 20 kΩ si hors valeur.',
      'Contrôlez la vitesse du ventilateur extérieur : remplacez le condensateur moteur / le moteur.',
      'Nettoyez le condenseur extérieur, dégagez les obstacles et ajustez l’emplacement.',
      'Sinon, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check condenser sensor resistance → replace 20 kΩ sensor if abnormal.',
      'If ODU fan speed is too low → replace ODU motor capacitor / motor.',
      'Clean outdoor condenser, remove obstructions, and adjust installation position.',
      'Otherwise, replace ODU PCB.',
    ],
    partAr: 'حساس مكثف 20 kΩ / مكثف ومحرك مروحة ODU / لوحة ODU',
    partFr: 'Sonde 20 kΩ / Condensateur & moteur ODU / Carte ODU',
    partEn: '20 kΩ sensor / ODU fan capacitor & motor / ODU PCB',
  },
  {
    code: 'P5',
    category: 'compressor',
    componentId: 'compressor',
    severity: 'critical',
    modelNote: 'Inverter',
    ledAr: 'لمبة Cooling: 5 ومضات | ODU: LED1 ON · LED2 ON · LED3 OFF',
    ledFr: 'LED Cooling : 5 clignotements | ODU : LED1 ON · LED2 ON · LED3 OFF',
    ledEn: 'Cooling LED: Flash 5 times | ODU: LED1 ON · LED2 ON · LED3 OFF',
    titleAr: 'حماية ارتفاع درجة حرارة طرد الضاغط',
    titleFr: 'Protection température de refoulement compresseur',
    titleEn: 'Discharge temperature protection',
    summaryAr: 'تُفعَّل عند ارتفاع حرارة خط الطرد بسبب عطل حساس 50 kΩ أو اتساخ المكثف/المبخر/الفلتر أو بطء المروحة أو نقص الفريون.',
    summaryFr: 'Protection surchauffe au refoulement (sonde 50 kΩ, échangeurs/filtres sales, ventilateur lent ou manque de gaz).',
    summaryEn: 'High discharge temperature protection due to 50 kΩ sensor fault, dirty coils/filters, slow ODU fan, or low refrigerant.',
    causesAr: [
      'انحراف مقاومة حساس طرد الضاغط (50 kΩ).',
      'اتساخ المكثف أو المبخر أو فلتر الوحدة الداخلية أو انسداد الهواء.',
      'بطء سرعة مروحة الوحدة الخارجية.',
      'نقص غاز التبريد.',
    ],
    causesFr: [
      'Résistance anormale de la sonde de refoulement (50 kΩ).',
      'Condenseur, évaporateur ou filtre IDU encrassé / flux d’air bloqué.',
      'Vitesse du ventilateur extérieur trop faible.',
      'Manque de gaz réfrigérant.',
    ],
    causesEn: [
      'Abnormal discharge temperature sensor resistance (50 kΩ).',
      'Dirty condenser, evaporator, or IDU filter / blocked airflow.',
      'ODU fan motor speed too low.',
      'Lack of refrigerant.',
    ],
    stepsAr: [
      'افحص حساس خط الطرد ← استبدل حساس 50 kΩ إذا كانت مقاومته غير طبيعية.',
      'نظّف المكثف والمبخر وفلتر الوحدة الداخلية وأزل أي عائق أمام الهواء.',
      'إذا كانت المروحة بطيئة فاستبدل مكثف محرك المروحة الخارجية أو المحرك.',
      'افحص الشحنة وأضف غاز التبريد عند وجود نقص.',
    ],
    stepsFr: [
      'Contrôlez la sonde de refoulement → remplacez la sonde 50 kΩ si anormale.',
      'Nettoyez condenseur, évaporateur et filtre IDU, puis dégagez la circulation d’air.',
      'Si la vitesse du ventilateur est faible → remplacez condensateur / moteur ODU.',
      'Vérifiez la charge et complétez en réfrigérant si nécessaire.',
    ],
    stepsEn: [
      'Check discharge sensor resistance → replace 50 kΩ sensor if abnormal.',
      'Clean condenser, evaporator, and IDU filter; remove airflow obstructions.',
      'If fan speed is low → replace ODU motor capacitor / motor.',
      'Check for refrigerant shortage and add refrigerant if needed.',
    ],
    partAr: 'حساس طرد 50 kΩ / مروحة ODU / غاز التبريد',
    partFr: 'Sonde 50 kΩ / Ventilateur ODU / Réfrigérant',
    partEn: '50 kΩ discharge sensor / ODU fan / Refrigerant',
  },
  {
    code: 'P6',
    category: 'refrigerant',
    componentId: 'evap_sensor',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Cooling: 6 ومضات | ODU: LED1 OFF · LED2 ON · LED3 ON',
    ledFr: 'LED Cooling : 6 clignotements | ODU : LED1 OFF · LED2 ON · LED3 ON',
    ledEn: 'Cooling LED: Flash 6 times | ODU: LED1 OFF · LED2 ON · LED3 ON',
    titleAr: 'حماية زيادة حمل المبخر (وضع التدفئة)',
    titleFr: 'Protection surcharge évaporateur (mode chauffage)',
    titleEn: 'Evaporator overload Protection (Heating mode)',
    summaryAr: 'ارتفاع حرارة المبخر الداخلي في وضع التدفئة بسبب تلف حساس 20 kΩ أو اتساخ الفلتر/المبخر/المكثف أو انسداد الهواء.',
    summaryFr: 'Surchauffe batterie intérieure en chauffage (sonde évaporateur 20 kΩ ou encrassement / air bloqué).',
    summaryEn: 'Indoor evaporator overload in heating mode caused by abnormal 20 kΩ sensor or dirty coils/filter/blocked airflow.',
    causesAr: [
      'انحراف مقاومة حساس المبخر (20 kΩ).',
      'اتساخ المكثف أو المبخر أو فلتر الوحدة الداخلية.',
      'انسداد مدخل أو مخرج الهواء بالوحدة الداخلية أو الخارجية.',
    ],
    causesFr: [
      'Résistance anormale de la sonde évaporateur (20 kΩ).',
      'Condenseur, évaporateur ou filtre IDU encrassé.',
      'Entrée ou sortie d’air obstruée (IDU/ODU).',
    ],
    causesEn: [
      'Abnormal evaporator sensor resistance (20 kΩ).',
      'Dirty condenser, evaporator, or IDU air filter.',
      'Blocked air inlet or outlet.',
    ],
    stepsAr: [
      'قس مقاومة حساس المبخر ← استبدل حساس 20 kΩ إن كان غير طبيعي.',
      'نظّف المكثف والمبخر وفلتر الوحدة الداخلية وأزل أي عائق واضبط موقع التركيب.',
    ],
    stepsFr: [
      'Contrôlez la sonde évaporateur → remplacez la sonde 20 kΩ si hors valeur.',
      'Nettoyez condenseur, évaporateur et filtre IDU, dégagez les obstacles et ajustez l’installation.',
    ],
    stepsEn: [
      'Check evaporator sensor resistance → replace 20 kΩ sensor if abnormal.',
      'Clean condenser, evaporator, and IDU filter; remove obstructions and adjust position.',
    ],
    partAr: 'حساس مبخر 20 kΩ / فلتر الهواء',
    partFr: 'Sonde évaporateur 20 kΩ / Filtre à air',
    partEn: '20 kΩ evaporator sensor / Air filter',
  },
  {
    code: 'P7',
    category: 'refrigerant',
    componentId: 'evap_sensor',
    severity: 'warning',
    modelNote: 'Inverter',
    ledAr: 'لمبة Cooling: 7 ومضات | ODU: LED1 ON · LED2 OFF · LED3 OFF',
    ledFr: 'LED Cooling : 7 clignotements | ODU : LED1 ON · LED2 OFF · LED3 OFF',
    ledEn: 'Cooling LED: Flash 7 times | ODU: LED1 ON · LED2 OFF · LED3 OFF',
    titleAr: 'حماية منع التجمد للوحدة الداخلية (وضع التبريد)',
    titleFr: 'Protection antigel unité intérieure (mode refroidissement)',
    titleEn: 'IDU anti-freezing protection (Cooling mode)',
    summaryAr: 'انخفاض حرارة ملف المبخر لمنع تجمد الوحدة الداخلية في وضع التبريد (نفس خطوات فحص P6: حساس 20 kΩ ونظافة الفلاتر والملفات).',
    summaryFr: 'Protection antigel de la batterie intérieure en froid (contrôle sonde 20 kΩ, filtres et échangeurs).',
    summaryEn: 'Indoor evaporator anti-freeze protection in cooling mode (same procedure as P6: check 20 kΩ sensor and clean coils/filters).',
    causesAr: [
      'انحراف مقاومة حساس المبخر (20 kΩ).',
      'اتساخ فلتر الهواء أو المبخر أو المكثف.',
      'انسداد مسار الهواء في الوحدة الداخلية أو الخارجية.',
    ],
    causesFr: [
      'Résistance anormale de la sonde évaporateur (20 kΩ).',
      'Filtre IDU, évaporateur ou condenseur sale.',
      'Entrée ou sortie d’air obstruée.',
    ],
    causesEn: [
      'Abnormal evaporator sensor resistance (20 kΩ).',
      'Dirty IDU filter, evaporator, or condenser.',
      'Obstructed air inlet or outlet.',
    ],
    stepsAr: [
      'قس مقاومة حساس المبخر ← استبدل حساس 20 kΩ إن كان غير طبيعي.',
      'نظّف المبخر والفلتر والمكثف وأزل أي عائق أمام تدفق الهواء.',
    ],
    stepsFr: [
      'Contrôlez la sonde évaporateur → remplacez la sonde 20 kΩ si anormale.',
      'Nettoyez évaporateur, filtre IDU et condenseur, puis dégagez les obstacles.',
    ],
    stepsEn: [
      'Check evaporator sensor resistance → replace 20 kΩ sensor if abnormal.',
      'Clean evaporator, IDU filter, and condenser; remove airflow obstructions.',
    ],
    partAr: 'حساس مبخر 20 kΩ / فلتر الهواء',
    partFr: 'Sonde évaporateur 20 kΩ / Filtre à air',
    partEn: '20 kΩ evaporator sensor / Air filter',
  },
  {
    code: 'P8',
    category: 'electrical',
    componentId: 'outdoor_pcb',
    severity: 'critical',
    modelNote: 'Inverter',
    ledAr: 'لمبة Cooling: 8 ومضات',
    ledFr: 'LED Cooling : 8 clignotements',
    ledEn: 'Cooling LED: Flash 8 times',
    titleAr: 'حماية زيادة التيار للوحدة الخارجية (ODU Overcurrent)',
    titleFr: 'Protection surintensité unité extérieure (ODU Overcurrent)',
    titleEn: 'ODU overcurrent protection',
    summaryAr: 'ارتفاع تيار الوحدة الخارجية عن الحد الآمن بسبب انخفاض جهد التغذية (< 120V) أو اتساخ المكثف الخارجي أو عطل لوحة ODU.',
    summaryFr: 'Surintensité sur l’unité extérieure (tension < 120 V, condenseur encrassé ou carte ODU défectueuse).',
    summaryEn: 'Outdoor unit overcurrent protection caused by low supply voltage (< 120 V), dirty condenser, or faulty ODU PCB.',
    causesAr: [
      'انخفاض جهد التغذية الكهربائية عن 120V.',
      'اتساخ المكثف الخارجي أو انسداد مسار الهواء.',
      'عطل في لوحة الوحدة الخارجية (ODU PCB).',
    ],
    causesFr: [
      'Tension d’alimentation inférieure à 120 V.',
      'Condenseur extérieur sale ou mal ventilé.',
      'Carte ODU PCB hors service.',
    ],
    causesEn: [
      'Supply voltage too low (< 120 V).',
      'Dirty outdoor condenser or obstructed airflow.',
      'Faulty ODU PCB.',
    ],
    stepsAr: [
      'افحص الجهد: إذا كان أقل من 120V فأعد التشغيل واستخدم منظّم جهد.',
      'نظّف المكثف الخارجي وأزل العوائق واضبط موقع تركيب الوحدة.',
      'إذا استمر العطل فاستبدل لوحة الوحدة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Mesurez la tension : si < 120 V, redémarrez l’appareil et ajoutez un régulateur.',
      'Nettoyez le condenseur extérieur, dégagez les obstacles et ajustez la position.',
      'Sinon, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check supply voltage: if < 120 V, power cycle and install a voltage regulator.',
      'Clean outdoor condenser, remove obstructions, and adjust installation position.',
      'Otherwise, replace the ODU PCB.',
    ],
    partAr: 'لوحة الوحدة الخارجية (ODU PCB) / منظّم جهد',
    partFr: 'Carte ODU PCB / Régulateur de tension',
    partEn: 'ODU PCB / Voltage regulator',
  },
  {
    code: 'L1',
    category: 'compressor',
    componentId: 'compressor',
    severity: 'critical',
    modelNote: 'Inverter (ODU LED)',
    ledAr: 'ODU: LED1 OFF · LED2 OFF · LED3 FLASH',
    ledFr: 'ODU : LED1 OFF · LED2 OFF · LED3 FLASH',
    ledEn: 'ODU: LED1 OFF · LED2 OFF · LED3 FLASH',
    titleAr: 'حماية زيادة تيار طور الضاغط (Phase Current Overcurrent)',
    titleFr: 'Protection surintensité de phase compresseur (Phase Current)',
    titleEn: 'Compressor overcurrent protection on Phase Current',
    summaryAr: 'ارتفاع تيار أحد أطوار الضاغط الإنفرتر (يظهر عبر وميض LED3 على لوحة الوحدة الخارجية).',
    summaryFr: 'Protection déclenchée par surcourant sur l’un des enroulements/phases du compresseur Inverter (LED3 clignotante sur ODU).',
    summaryEn: 'Inverter compressor phase overcurrent protection (indicated by blinking LED3 on the outdoor PCB).',
    causesAr: [
      'تلف أو عدم اتزان في ملفات الضاغط (U, V, W).',
      'ضعف تبريد المكثف أو انسداد في دائرة الفريون.',
      'عطل في موديول القدرة أو لوحة الوحدة الخارجية (ODU PCB).',
    ],
    causesFr: [
      'Enroulements compresseur (U, V, W) déséquilibrés ou en court-circuit.',
      'Condenseur encrassé ou obstruction dans le circuit frigorifique.',
      'Défaut module IPM ou carte ODU PCB.',
    ],
    causesEn: [
      'Imbalanced or shorted compressor windings (U, V, W).',
      'Dirty condenser or refrigerant circuit restriction.',
      'Faulty IPM module or ODU PCB.',
    ],
    stepsAr: [
      'قس تيار الضاغط ببنسة الأمبير وتحقق من استقرار جهد التغذية.',
      'افحص نظافة المكثف الخارجي وعمل مروحة التبريد.',
      'قس مقاومة أطوار الضاغط (U, V, W) للتأكد من تماثلها وعدم وجود قصر.',
      'إذا كانت الملفات والتبريد سليمين فاستبدل لوحة الوحدة الخارجية (ODU PCB).',
    ],
    stepsFr: [
      'Contrôlez l’intensité à la pince ampèremétrique et la stabilité de la tension secteur.',
      'Vérifiez la propreté du condenseur et le bon fonctionnement du ventilateur extérieur.',
      'Mesurez la résistance entre les phases U, V et W du compresseur.',
      'Si les enroulements sont bons, remplacez la carte ODU PCB.',
    ],
    stepsEn: [
      'Check compressor current with a clamp meter and confirm supply voltage stability.',
      'Inspect condenser cleanliness and outdoor fan operation.',
      'Measure winding resistance across compressor phases U, V, and W.',
      'If windings and cooling are normal, replace ODU PCB.',
    ],
    partAr: 'الضاغط / لوحة ODU (IPM)',
    partFr: 'Compresseur / Carte ODU (IPM)',
    partEn: 'Compressor / ODU PCB (IPM)',
  },
];

export const GEANT_ARTICO_CODES: ErrorCode[] = RAW_GEANT_ARTICO_ENTRIES.map((entry) => ({
  id: `gea-art-${entry.code.toLowerCase()}`,
  code: entry.code,
  brandId: 'geant',
  systemType: 'split',
  series: 'Artico',
  model: entry.modelNote,
  category: entry.category,
  severity: entry.severity,
  componentId: entry.componentId,
  title: entry.titleAr,
  summary: entry.summaryAr,
  causes: entry.causesAr,
  checkSteps: entry.stepsAr,
  safetyNote: DEFAULT_SAFETY_AR,
  commonPart: entry.partAr,
  ledBlink: entry.ledAr,
  measurements: entry.measurementsAr ?? [],
  unitTypes: ['سبليت (Wall-Mounted)', 'دولابي (Floor Standing)'],
}));

export const GEANT_ARTICO_FR: Record<string, GeantArticoLocaleEntry> = Object.fromEntries(
  RAW_GEANT_ARTICO_ENTRIES.map((entry) => [
    `gea-art-${entry.code.toLowerCase()}`,
    {
      title: entry.titleFr,
      summary: entry.summaryFr,
      causes: entry.causesFr,
      checkSteps: entry.stepsFr,
      safetyNote: DEFAULT_SAFETY_FR,
      commonPart: entry.partFr,
      ledBlink: entry.ledFr,
      measurements: entry.measurementsFr,
    },
  ])
);

export const GEANT_ARTICO_EN: Record<string, GeantArticoLocaleEntry> = Object.fromEntries(
  RAW_GEANT_ARTICO_ENTRIES.map((entry) => [
    `gea-art-${entry.code.toLowerCase()}`,
    {
      title: entry.titleEn,
      summary: entry.summaryEn,
      causes: entry.causesEn,
      checkSteps: entry.stepsEn,
      safetyNote: DEFAULT_SAFETY_EN,
      commonPart: entry.partEn,
      ledBlink: entry.ledEn,
      measurements: entry.measurementsEn,
    },
  ])
);

export const IRIS_AZAO_CODES: ErrorCode[] = RAW_GEANT_ARTICO_ENTRIES.map((entry) => ({
  id: `iris-azao-${entry.code.toLowerCase()}`,
  code: entry.code,
  brandId: 'iris',
  systemType: 'split',
  series: 'AZAO',
  model: entry.modelNote,
  category: entry.category,
  severity: entry.severity,
  componentId: entry.componentId,
  title: entry.titleAr,
  summary: entry.summaryAr,
  causes: entry.causesAr,
  checkSteps: entry.stepsAr,
  safetyNote: DEFAULT_SAFETY_AR,
  commonPart: entry.partAr,
  ledBlink: entry.ledAr,
  measurements: entry.measurementsAr ?? [],
  unitTypes: ['سبليت (Wall-Mounted)', 'دولابي (Floor Standing)'],
}));

export const IRIS_AZAO_FR: Record<string, GeantArticoLocaleEntry> = Object.fromEntries(
  RAW_GEANT_ARTICO_ENTRIES.map((entry) => [
    `iris-azao-${entry.code.toLowerCase()}`,
    {
      title: entry.titleFr,
      summary: entry.summaryFr,
      causes: entry.causesFr,
      checkSteps: entry.stepsFr,
      safetyNote: DEFAULT_SAFETY_FR,
      commonPart: entry.partFr,
      ledBlink: entry.ledFr,
      measurements: entry.measurementsFr,
    },
  ])
);

export const IRIS_AZAO_EN: Record<string, GeantArticoLocaleEntry> = Object.fromEntries(
  RAW_GEANT_ARTICO_ENTRIES.map((entry) => [
    `iris-azao-${entry.code.toLowerCase()}`,
    {
      title: entry.titleEn,
      summary: entry.summaryEn,
      causes: entry.causesEn,
      checkSteps: entry.stepsEn,
      safetyNote: DEFAULT_SAFETY_EN,
      commonPart: entry.partEn,
      ledBlink: entry.ledEn,
      measurements: entry.measurementsEn,
    },
  ])
);

export const TRIBOSS_INVERTER1_CODES: ErrorCode[] = RAW_GEANT_ARTICO_ENTRIES.map((entry) => ({
  id: `triboss-inv1-${entry.code.toLowerCase()}`,
  code: entry.code,
  brandId: 'triboss',
  systemType: 'split',
  series: 'Inverter 1',
  model: entry.modelNote,
  category: entry.category,
  severity: entry.severity,
  componentId: entry.componentId,
  title: entry.titleAr,
  summary: entry.summaryAr,
  causes: entry.causesAr,
  checkSteps: entry.stepsAr,
  safetyNote: DEFAULT_SAFETY_AR,
  commonPart: entry.partAr,
  ledBlink: entry.ledAr,
  measurements: entry.measurementsAr ?? [],
  unitTypes: ['سبليت (Wall-Mounted)', 'دولابي (Floor Standing)'],
}));

export const TRIBOSS_INVERTER1_FR: Record<string, GeantArticoLocaleEntry> = Object.fromEntries(
  RAW_GEANT_ARTICO_ENTRIES.map((entry) => [
    `triboss-inv1-${entry.code.toLowerCase()}`,
    {
      title: entry.titleFr,
      summary: entry.summaryFr,
      causes: entry.causesFr,
      checkSteps: entry.stepsFr,
      safetyNote: DEFAULT_SAFETY_FR,
      commonPart: entry.partFr,
      ledBlink: entry.ledFr,
      measurements: entry.measurementsFr,
    },
  ])
);

export const TRIBOSS_INVERTER1_EN: Record<string, GeantArticoLocaleEntry> = Object.fromEntries(
  RAW_GEANT_ARTICO_ENTRIES.map((entry) => [
    `triboss-inv1-${entry.code.toLowerCase()}`,
    {
      title: entry.titleEn,
      summary: entry.summaryEn,
      causes: entry.causesEn,
      checkSteps: entry.stepsEn,
      safetyNote: DEFAULT_SAFETY_EN,
      commonPart: entry.partEn,
      ledBlink: entry.ledEn,
      measurements: entry.measurementsEn,
    },
  ])
);

/**
 * Exact 18-row Inverter ODU LED fault table (LED1, LED2, LED3)
 * Legend: OFF = O, ON = ●, FLASH = ★ (twinkle)
 */
export const GEANT_ARTICO_ODU_LED_TABLE: GeantOduLedRow[] = [
  { iduCode: 'F0', led1: 'FLASH', led2: 'OFF', led3: 'OFF', labelAr: 'عطل محرك مروحة الوحدة الخارجية', labelFr: 'Défaut moteur ventilateur ODU', labelEn: 'ODU fan motor error' },
  { iduCode: 'F1', led1: 'FLASH', led2: 'FLASH', led3: 'ON', labelAr: 'حماية موديول القدرة الخارجي (IPM)', labelFr: 'Protection module de puissance ODU', labelEn: 'ODU Module protection error' },
  { iduCode: 'F2', led1: 'FLASH', led2: 'FLASH', led3: 'OFF', labelAr: 'حماية دائرة PFC', labelFr: 'Protection PFC', labelEn: 'PFC protection error' },
  { iduCode: 'F3', led1: 'FLASH', led2: 'ON', led3: 'FLASH', labelAr: 'فشل بدء تشغيل الضاغط أو فقدان التزامن', labelFr: 'Échec démarrage compresseur / out-of-step', labelEn: 'Compressor start failure or out-of-step Error' },
  { iduCode: 'F4', led1: 'FLASH', led2: 'OFF', led3: 'FLASH', labelAr: 'عطل حساس خط الطرد (50 kΩ)', labelFr: 'Défaut sonde refoulement (50 kΩ)', labelEn: 'ODU discharge sensor error' },
  { iduCode: 'F6', led1: 'OFF', led2: 'FLASH', led3: 'FLASH', labelAr: 'عطل حساس الجو الخارجي (15 kΩ)', labelFr: 'Défaut sonde ambiante extérieure (15 kΩ)', labelEn: 'ODU room sensor error' },
  { iduCode: 'F7', led1: 'OFF', led2: 'OFF', led3: 'ON', labelAr: 'حماية عتبة الجهد الكهربائي', labelFr: 'Protection seuil de tension', labelEn: 'Voltage threshold protection error' },
  { iduCode: 'F8', led1: 'FLASH', led2: 'ON', led3: 'OFF', labelAr: 'عطل اتصال بين اللوحة الرئيسية والموديول (ODU)', labelFr: 'Erreur com. carte principale / module ODU', labelEn: 'ODU communication error between main PCB and module board' },
  { iduCode: 'F9', led1: 'FLASH', led2: 'OFF', led3: 'ON', labelAr: 'عطل ذاكرة EEPROM للوحة الخارجية', labelFr: 'Erreur EEPROM carte ODU', labelEn: 'ODU PCB EE error' },
  { iduCode: 'E1', led1: 'ON', led2: 'FLASH', led3: 'ON', labelAr: 'عطل حساس هواء الغرفة (15 kΩ)', labelFr: 'Défaut sonde ambiance IDU (15 kΩ)', labelEn: 'IDU room sensor error' },
  { iduCode: 'E2', led1: 'ON', led2: 'FLASH', led3: 'FLASH', labelAr: 'عطل حساس المكثف الخارجي (20 kΩ)', labelFr: 'Défaut sonde condenseur ODU (20 kΩ)', labelEn: 'ODU condenser sensor error' },
  { iduCode: 'E3', led1: 'ON', led2: 'FLASH', led3: 'OFF', labelAr: 'عطل حساس المبخر الداخلي (20 kΩ)', labelFr: 'Défaut sonde évaporateur IDU (20 kΩ)', labelEn: 'IDU evaporator sensor error' },
  { iduCode: 'E4', led1: 'OFF', led2: 'FLASH', led3: 'ON', labelAr: 'عطل محرك المروحة الداخلية (AC أو DC)', labelFr: 'Défaut moteur ventilateur IDU (AC/DC)', labelEn: 'AC or DC motor error' },
  { iduCode: 'E5', led1: 'FLASH', led2: 'ON', led3: 'ON', labelAr: 'عطل اتصال بين الداخلية والخارجية', labelFr: 'Erreur communication IDU / ODU', labelEn: 'ODU and IDU communication error' },
  { iduCode: 'P5', led1: 'ON', led2: 'ON', led3: 'OFF', labelAr: 'حماية ارتفاع حرارة الطرد', labelFr: 'Protection température refoulement', labelEn: 'Discharge temperature protection' },
  { iduCode: 'P6', led1: 'OFF', led2: 'ON', led3: 'ON', labelAr: 'حماية زيادة حمل المبخر (تدفئة)', labelFr: 'Protection surcharge évaporateur (chauffage)', labelEn: 'Evaporator overload Protection (Heating mode)' },
  { iduCode: 'P7', led1: 'ON', led2: 'OFF', led3: 'OFF', labelAr: 'حماية منع التجمد للمبخر (تبريد)', labelFr: 'Protection antigel IDU (refroidissement)', labelEn: 'IDU anti-freezing protection (Cooling mode)' },
  { iduCode: 'L1', led1: 'OFF', led2: 'OFF', led3: 'FLASH', labelAr: 'حماية زيادة تيار طور الضاغط', labelFr: 'Surintensité phase compresseur', labelEn: 'Compressor overcurrent Protection on Phase Current' },
];

export const GEANT_ARTICO_SENSOR_TABLE: GeantSensorRow[] = [
  { code: 'E1', labelAr: 'حساس هواء الغرفة (IDU Room)', labelFr: 'Sonde d’ambiance intérieure (IDU)', labelEn: 'IDU room sensor', resistance25C: '15 kΩ' },
  { code: 'E2', labelAr: 'حساس ملف المكثف (ODU Condenser)', labelFr: 'Sonde condenseur extérieur (ODU)', labelEn: 'ODU condenser sensor', resistance25C: '20 kΩ' },
  { code: 'E3', labelAr: 'حساس ملف المبخر (IDU Evaporator)', labelFr: 'Sonde évaporateur intérieur (IDU)', labelEn: 'IDU evaporator sensor', resistance25C: '20 kΩ' },
  { code: 'F4', labelAr: 'حساس خط الطرد (ODU Discharge)', labelFr: 'Sonde de refoulement (ODU)', labelEn: 'ODU discharge sensor', resistance25C: '50 kΩ' },
  { code: 'F6', labelAr: 'حساس الجو الخارجي (ODU Room)', labelFr: 'Sonde d’ambiance extérieure (ODU)', labelEn: 'ODU room sensor', resistance25C: '15 kΩ' },
  { code: 'FA', labelAr: 'حساس خط السحب (Suction)', labelFr: 'Sonde d’aspiration (Suction)', labelEn: 'Suction sensor', resistance25C: '20 kΩ' },
];

export const GEANT_ARTICO_COMPAT_TABLE: GeantIdCompatRow[] = [
  { code: 'E0', ledAr: 'Cooling: 8 ومضات', ledFr: 'Cooling : 8×', ledEn: 'Cooling: 8×', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'E1', ledAr: 'Heating: 1 ومضة', ledFr: 'Heating : 1×', ledEn: 'Heating: 1×', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'E2', ledAr: 'Timing: 2 ومضات', ledFr: 'Timing : 2×', ledEn: 'Timing: 2×', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'E3', ledAr: 'Heating: 3 ومضات', ledFr: 'Heating : 3×', ledEn: 'Heating: 3×', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'E4', ledAr: 'Heating: 4 ومضات', ledFr: 'Heating : 4×', ledEn: 'Heating: 4×', wallOnOff: true, wallInverter: true, floorOnOff: false, floorInverter: false },
  { code: 'E5', ledAr: 'Heating: 5 ومضات', ledFr: 'Heating : 5×', ledEn: 'Heating: 5×', wallOnOff: false, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'E8', ledAr: '/', ledFr: '/', ledEn: '/', wallOnOff: false, wallInverter: false, floorOnOff: false, floorInverter: true },
  { code: 'Eb', ledAr: '/', ledFr: '/', ledEn: '/', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'F0', ledAr: 'Heating: 11 ومضة', ledFr: 'Heating : 11×', ledEn: 'Heating: 11×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'F1', ledAr: 'Timing: 1 ومضة', ledFr: 'Timing : 1×', ledEn: 'Timing: 1×', wallOnOff: false, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'F2', ledAr: 'Cooling: 2 ومضات', ledFr: 'Cooling : 2×', ledEn: 'Cooling: 2×', wallOnOff: false, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'F3', ledAr: 'Timing: 3 ومضات', ledFr: 'Timing : 3×', ledEn: 'Timing: 3×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'F4', ledAr: 'Timing: 4 ومضات', ledFr: 'Timing : 4×', ledEn: 'Timing: 4×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'F6', ledAr: 'Timing: 6 ومضات', ledFr: 'Timing : 6×', ledEn: 'Timing: 6×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'F8', ledAr: '/', ledFr: '/', ledEn: '/', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'F9', ledAr: 'Timing: 9 ومضات', ledFr: 'Timing : 9×', ledEn: 'Timing: 9×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'FA', ledAr: 'Timing: 10 ومضات', ledFr: 'Timing : 10×', ledEn: 'Timing: 10×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'Fb', ledAr: 'Heating: 4 ومضات', ledFr: 'Heating : 4×', ledEn: 'Heating: 4×', wallOnOff: false, wallInverter: false, floorOnOff: true, floorInverter: true },
  { code: 'P2', ledAr: 'Timing: 5 ومضات', ledFr: 'Timing : 5×', ledEn: 'Timing: 5×', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'P3', ledAr: 'Heating: 6 ومضات', ledFr: 'Heating : 6×', ledEn: 'Heating: 6×', wallOnOff: true, wallInverter: true, floorOnOff: true, floorInverter: true },
  { code: 'P4', ledAr: 'Cooling: 4 ومضات', ledFr: 'Cooling : 4×', ledEn: 'Cooling: 4×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'P5', ledAr: 'Cooling: 5 ومضات', ledFr: 'Cooling : 5×', ledEn: 'Cooling: 5×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'P6', ledAr: 'Cooling: 6 ومضات', ledFr: 'Cooling : 6×', ledEn: 'Cooling: 6×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'P7', ledAr: 'Cooling: 7 ومضات', ledFr: 'Cooling : 7×', ledEn: 'Cooling: 7×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
  { code: 'P8', ledAr: 'Cooling: 8 ومضات', ledFr: 'Cooling : 8×', ledEn: 'Cooling: 8×', wallOnOff: false, wallInverter: true, floorOnOff: false, floorInverter: true },
];
