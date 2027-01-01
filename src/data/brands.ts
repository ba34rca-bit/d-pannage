import type { Brand, CategoryMeta, ComponentMeta, SeverityLevel } from '../types';

export const BRANDS: Brand[] = [
  {
    id: 'condor',
    nameAr: 'كوندور',
    nameEn: 'Condor',
    origin: 'الجزائر',
    commonTypes: ['إنفرتر', 'سبليت'],
    codeFormatHint: 'E0–P6 / F0–F5 / EH / EC / EL / PC',
    series: ['Alpha'],
  },
  {
    id: 'geant',
    nameAr: 'جيون',
    nameEn: 'Géant',
    origin: 'الجزائر',
    commonTypes: ['سبليت', 'إنفرتر', 'Armoire'],
    codeFormatHint: 'E0–EU / F0–Fb / P0–P9 / L1 / EC / EE / EP / EH',
    series: ['Artico', 'Frostine'],
  },
  {
    id: 'iris',
    nameAr: 'إيريس',
    nameEn: 'iRIS',
    origin: 'الجزائر',
    commonTypes: ['سبليت', 'إنفرتر', 'دولابي'],
    codeFormatHint: 'E0–Eb / F0–Fb / P2–P8 / L0–L9',
    series: ['AZAO', 'Armoire ON/OFF'],
  },
  {
    id: 'triboss',
    nameAr: 'تريبوس',
    nameEn: 'TRIBOSS',
    origin: '',
    commonTypes: ['سبليت', 'إنفرتر', 'دولابي'],
    codeFormatHint: 'E0–Eb / F0–FF / P1–PF / L1',
    series: ['Inverter 1', 'Inverter 2'],
  },
  {
    id: 'kiowa',
    nameAr: 'كيووا',
    nameEn: 'KIOWA',
    origin: '',
    commonTypes: ['سبليت', 'إنفرتر'],
    codeFormatHint: 'E0–P6 / F0–F5 / EA / EC / EE / EF / EH / EL / PC',
    series: ['Inverter', 'SAA-WKB23'],
    models: ['24-KW12-INV-T3', 'SAA-WKB23'],
    seriesModels: {
      inverter: ['24-KW12-INV-T3'],
      'saa-wkb23': ['SAA-WKB23'],
    },
  },
  {
    id: 'tcl',
    nameAr: 'تي سي إل',
    nameEn: 'TCL',
    origin: 'الصين',
    commonTypes: ['سبليت', 'إنفرتر'],
    codeFormatHint: 'E0–EU / EC / EE / EP / EH / P0–P9',
    series: ['Inverter'],
  },
  {
    id: 'maxwell',
    nameAr: 'ماكسويل',
    nameEn: 'Maxwell',
    origin: 'الصين / الجزائر',
    commonTypes: ['سبليت', 'إنفرتر'],
    codeFormatHint: 'E0–EE / EF / F0–F9 / P0–PE / L1–L5',
    series: ['Inverter'],
    models: ['KS12-M4JT3'],
    seriesModels: {
      inverter: ['KS12-M4JT3'],
    },
  },
  {
    id: 'lg',
    nameAr: 'إل جي',
    nameEn: 'LG',
    origin: 'كوريا الجنوبية',
    commonTypes: ['إنفرتر', 'سبليت', 'كاسيت', 'VRF'],
    codeFormatHint: 'CH01–CH10 / CH21–CH73',
    series: ['Multi Inverter'],
    models: ['MU2M17~MU3M21', 'MU4M27~FM56AH', 'FM41AH~FM57AH'],
    seriesModels: {
      'multi inverter': ['MU2M17~MU3M21', 'MU4M27~FM56AH', 'FM41AH~FM57AH'],
    },
  },
  {
    id: 'samsung',
    nameAr: 'سامسونج',
    nameEn: 'Samsung',
    origin: 'كوريا الجنوبية',
    commonTypes: ['إنفرتر', 'سبليت', 'DVM'],
    codeFormatHint: 'E101 – E554 / Er',
  },
  {
    id: 'daikin',
    nameAr: 'دايكن',
    nameEn: 'Daikin',
    origin: 'اليابان',
    commonTypes: ['إنفرتر', 'RA', 'SkyAir', 'VRV', 'Package', 'HRV', 'Chiller', 'Fan Coil'],
    codeFormatHint: 'A0–AJ / C1–CJ / E0–EJ / F3–FJ / H0–HJ / J1–JF / L0–LC / P0–PJ / U0–UJ / M1–MC / 60–99',
    series: ['SM-TS3 (RA / SkyAir / VRV)', 'Chiller (70–99)'],
  },
  {
    id: 'carrier',
    nameAr: 'كاريير',
    nameEn: 'Carrier',
    origin: 'الولايات المتحدة',
    commonTypes: ['سبليت', 'إنفرتر', 'كونسيلد', 'مركزي'],
    codeFormatHint: 'E0 – E8 / P0 – P4 / F1',
  },
  {
    id: 'midea',
    nameAr: 'ميديا',
    nameEn: 'Midea',
    origin: 'الصين',
    commonTypes: ['سبليت', 'إنفرتر', 'كاسيت', 'كونسيلد', 'Armoire'],
    codeFormatHint: 'E0–E14 / F0–F5 / P0–P12 / EH / EC / EL / PC',
    series: ['Armoire Midea', 'Midea Inverter'],
    models: ['24K', '36K', '48K', '60K'],
    seriesModels: {
      'armoire midea': ['24K', '36K', '48K', '60K'],
    },
  },
  {
    id: 'gree',
    nameAr: 'جري',
    nameEn: 'Gree',
    origin: 'الصين',
    commonTypes: ['سبليت', 'إنفرتر', 'مركزي', 'VRF'],
    codeFormatHint: 'E1–E8 / F1–F9 / H0–H7 / P5–PU / U1–U9 / C5 / EE',
    series: ['Inverter'],
  },
  {
    id: 'nardi',
    nameAr: 'ناردي',
    nameEn: 'Nardi',
    origin: 'إيطاليا',
    commonTypes: ['سبليت', 'إنفرتر'],
    codeFormatHint: 'E1–E8 / F1–F9 / H0–H7 / P5–PU / U1–U9 / C5 / EE',
    series: ['Inverter'],
  },
  {
    id: 'mitsubishi',
    nameAr: 'ميتسوبيشي إلكتريك',
    nameEn: 'Mitsubishi Electric',
    origin: 'اليابان',
    commonTypes: ['إنفرتر', 'سبليت', 'VRF', 'كاسيت'],
    codeFormatHint: 'E1, E6, P8, U2, U4, F5',
  },
  {
    id: 'toshiba',
    nameAr: 'توشيبا',
    nameEn: 'Toshiba',
    origin: 'اليابان',
    commonTypes: ['إنفرتر', 'سبليت', 'VRF'],
    codeFormatHint: '01 – 19 / E04 / F04 / L07',
  },
  {
    id: 'panasonic',
    nameAr: 'باناسونيك',
    nameEn: 'Panasonic',
    origin: 'اليابان',
    commonTypes: ['إنفرتر', 'سبليت', 'كاسيت'],
    codeFormatHint: 'H11, H14, F11, F90, F91',
  },
  {
    id: 'sharp',
    nameAr: 'شارب / تورنيدو',
    nameEn: 'Sharp / Tornado',
    origin: 'اليابان / مصر',
    commonTypes: ['سبليت', 'إنفرتر', 'بلازما كلاستر'],
    codeFormatHint: 'E1 – E8 / H6 / F0 / P4',
  },
  {
    id: 'fresh',
    nameAr: 'فريش',
    nameEn: 'Fresh',
    origin: 'مصر',
    commonTypes: ['سبليت', 'إنفرتر', 'ديجيتال'],
    codeFormatHint: 'E0 – E6 / EC / F1 – F4',
  },
  {
    id: 'unionaire',
    nameAr: 'يونيون إير',
    nameEn: 'Unionaire',
    origin: 'مصر',
    commonTypes: ['سبليت', 'إنفرتر', 'فري ستاند'],
    codeFormatHint: 'E1 – E6 / F1 – F4 / P0',
  },
];

export const BRAND_MAP: Record<string, Brand> = Object.fromEntries(
  BRANDS.map((brand) => [brand.id, brand])
);

export const CATEGORIES: CategoryMeta[] = [
  { id: 'sensors', labelAr: 'الحساسات', shortDesc: 'حساس الغرفة والمبخر والمكثف والطرد' },
  { id: 'communication', labelAr: 'الاتصال والإشارة', shortDesc: 'ربط الوحدة الداخلية بالخارجية' },
  { id: 'refrigerant', labelAr: 'الفريون والتبريد', shortDesc: 'نقص الشحنة، تسريب، صمام العكس' },
  { id: 'compressor', labelAr: 'الضاغط والحماية', shortDesc: 'زيادة التيار، الحرارة العالية، IPM' },
  { id: 'fan', labelAr: 'المراوح والمحركات', shortDesc: 'موتور البلاور والمروحة الخارجية' },
  { id: 'electrical', labelAr: 'الكهرباء والجهد', shortDesc: 'ارتفاع وانخفاض الجهد، عكس الفازات' },
  { id: 'pcb', labelAr: 'اللوحة الإلكترونية', shortDesc: 'الـ PCB وذاكرة EEPROM والريليه' },
  { id: 'drain', labelAr: 'الصرف والمياه', shortDesc: 'عوامة الصرف، طلمبة الرفع، الانسداد' },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category])
);

export const SEVERITY_META: Record<
  SeverityLevel,
  { labelAr: string; textClass: string; surfaceClass: string; borderClass: string }
> = {
  critical: {
    labelAr: 'حرِج',
    textClass: 'text-red-700 dark:text-red-400',
    surfaceClass: 'bg-red-50/70 dark:bg-red-950/30',
    borderClass: 'border-red-200 dark:border-red-900/60',
  },
  warning: {
    labelAr: 'متوسط',
    textClass: 'text-amber-700 dark:text-amber-400',
    surfaceClass: 'bg-amber-50/70 dark:bg-amber-950/30',
    borderClass: 'border-amber-200 dark:border-amber-900/60',
  },
  info: {
    labelAr: 'فحص وصيانة',
    textClass: 'text-teal-700 dark:text-teal-400',
    surfaceClass: 'bg-teal-50/70 dark:bg-teal-950/30',
    borderClass: 'border-teal-200 dark:border-teal-900/60',
  },
};

export const AC_COMPONENTS: ComponentMeta[] = [
  {
    id: 'indoor_pcb',
    labelAr: 'اللوحة الداخلية (PCB)',
    zone: 'indoor',
    description: 'مسؤولة عن قراءة الحساسات وإرسال أوامر التشغيل وتنظيم سرعة المروحة.',
  },
  {
    id: 'room_sensor',
    labelAr: 'حساس هواء الغرفة (NTC)',
    zone: 'indoor',
    description: 'يقيس درجة حرارة الهواء الراجع لتنظيم فصل وتشغيل الضاغط.',
  },
  {
    id: 'evap_sensor',
    labelAr: 'حساس ملف المبخر (Coil)',
    zone: 'indoor',
    description: 'يحمي المبخر من التجمد ويتحكم في بدء المروحة في وضع التدفئة.',
  },
  {
    id: 'indoor_fan',
    labelAr: 'موتور مروحة الداخل',
    zone: 'indoor',
    description: 'يدفع الهواء عبر المبخر؛ مزود بحساس سرعة (Hall/FG) في أغلب الأجهزة.',
  },
  {
    id: 'drain_system',
    labelAr: 'حوض الصرف والعوامة',
    zone: 'indoor',
    description: 'يصرف مياه التكثيف ويوقف الوحدة عند امتلاء الحوض لمنع التسريب.',
  },
  {
    id: 'comm_cable',
    labelAr: 'كابل الاتصال والباور',
    zone: 'between',
    description: 'ينقل إشارة البيانات المتقطعة (S/Signal) بين اللوحتين الداخلية والخارجية.',
  },
  {
    id: 'refrigerant_pipes',
    labelAr: 'دائرة الفريون والمواسير',
    zone: 'between',
    description: 'مواسير السحب والطرد وصمام التمدد؛ أي تسريب أو سدد يؤثر على الضغط.',
  },
  {
    id: 'outdoor_pcb',
    labelAr: 'لوحة الإنفرتر الخارجية',
    zone: 'outdoor',
    description: 'تحتوي على وحدة IPM والموحد والمكثفات لتشغيل الضاغط متغير السرعة.',
  },
  {
    id: 'compressor',
    labelAr: 'الضاغط (الكباس)',
    zone: 'outdoor',
    description: 'قلب دائرة التبريد؛ يرفع ضغط ودرجة حرارة غاز التبريد.',
  },
  {
    id: 'outdoor_fan',
    labelAr: 'موتور مروحة المكثف',
    zone: 'outdoor',
    description: 'يطرد الحرارة من المكثف الخارجي للحفاظ على ضغط طرد آمن.',
  },
  {
    id: 'cond_sensor',
    labelAr: 'حساس المكثف والطرد',
    zone: 'outdoor',
    description: 'يراقب حرارة ملف المكثف وحرارة ماسورة طرد الضاغط لحمايته.',
  },
  {
    id: 'four_way_valve',
    labelAr: 'صمام العكس (4-Way)',
    zone: 'outdoor',
    description: 'يعكس مسار الفريون بين التبريد والتدفئة.',
  },
];
