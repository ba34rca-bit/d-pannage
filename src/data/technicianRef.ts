export interface RefrigerantSpec {
  id: 'r410a' | 'r32' | 'r22' | 'r134a';
  name: string;
  safetyClass: string;
  safetyNote: string;
  glide: string;
  oilType: string;
  suctionTempRange: string;
  // Approximate saturated pressure in PSI at key temperatures (°C)
  ptTable: Array<{ tempC: number; psi: number }>;
  typicalCoolingSuctionPsi: [number, number];
  typicalStandingPsi30C: number;
  nitrogenTestPsi: number;
}

export const REFRIGERANTS: RefrigerantSpec[] = [
  {
    id: 'r410a',
    name: 'R410A',
    safetyClass: 'A1 (غير قابل للاشتعال)',
    safetyNote: 'يجب الشحن في الطور السائل فقط (بقلب الأسطوانة) وبالوزن الدقيق لكونه خليطاً.',
    glide: 'شبه معدوم (< 0.2°م)',
    oilType: 'POE (إستر صناعي)',
    suctionTempRange: '2 – 7 °م',
    ptTable: [
      { tempC: -10, psi: 69 },
      { tempC: -5, psi: 83 },
      { tempC: 0, psi: 101 },
      { tempC: 2, psi: 109 },
      { tempC: 5, psi: 121 },
      { tempC: 7, psi: 130 },
      { tempC: 10, psi: 143 },
      { tempC: 15, psi: 168 },
      { tempC: 20, psi: 196 },
      { tempC: 25, psi: 226 },
      { tempC: 30, psi: 260 },
      { tempC: 35, psi: 298 },
      { tempC: 40, psi: 340 },
      { tempC: 45, psi: 386 },
      { tempC: 50, psi: 437 },
    ],
    typicalCoolingSuctionPsi: [110, 130],
    typicalStandingPsi30C: 260,
    nitrogenTestPsi: 400,
  },
  {
    id: 'r32',
    name: 'R32',
    safetyClass: 'A2L (قابل للاشتعال بدرجة طفيفة)',
    safetyNote: 'وفر تهوية مستمرة وأبعد أي مصدر لهب أو شرارة عند اللحام أو التفريغ. يشحن في الطور الغازي أو السائل.',
    glide: 'صفر (غاز نقي)',
    oilType: 'POE / PVE',
    suctionTempRange: '2 – 7 °م',
    ptTable: [
      { tempC: -10, psi: 70 },
      { tempC: -5, psi: 85 },
      { tempC: 0, psi: 103 },
      { tempC: 2, psi: 111 },
      { tempC: 5, psi: 124 },
      { tempC: 7, psi: 133 },
      { tempC: 10, psi: 146 },
      { tempC: 15, psi: 171 },
      { tempC: 20, psi: 200 },
      { tempC: 25, psi: 231 },
      { tempC: 30, psi: 265 },
      { tempC: 35, psi: 304 },
      { tempC: 40, psi: 347 },
      { tempC: 45, psi: 394 },
      { tempC: 50, psi: 446 },
    ],
    typicalCoolingSuctionPsi: [115, 135],
    typicalStandingPsi30C: 265,
    nitrogenTestPsi: 400,
  },
  {
    id: 'r22',
    name: 'R22',
    safetyClass: 'A1 (غير قابل للاشتعال)',
    safetyNote: 'يشحن في الطور الغازي على خط السحب تدريجياً مع مراقبة الأمبير وضغط السحب.',
    glide: 'صفر (غاز نقي)',
    oilType: 'Mineral (زيت معدني)',
    suctionTempRange: '2 – 7 °م',
    ptTable: [
      { tempC: -10, psi: 37 },
      { tempC: -5, psi: 46 },
      { tempC: 0, psi: 58 },
      { tempC: 2, psi: 63 },
      { tempC: 5, psi: 70 },
      { tempC: 7, psi: 75 },
      { tempC: 10, psi: 84 },
      { tempC: 15, psi: 99 },
      { tempC: 20, psi: 117 },
      { tempC: 25, psi: 136 },
      { tempC: 30, psi: 158 },
      { tempC: 35, psi: 182 },
      { tempC: 40, psi: 208 },
      { tempC: 45, psi: 237 },
      { tempC: 50, psi: 268 },
    ],
    typicalCoolingSuctionPsi: [60, 75],
    typicalStandingPsi30C: 158,
    nitrogenTestPsi: 250,
  },
  {
    id: 'r134a',
    name: 'R134a',
    safetyClass: 'A1 (غير قابل للاشتعال)',
    safetyNote: 'شائع في الثلاجات وبعض المكيفات المركزية والسيارات؛ يتطلب تفريغاً دقيقاً جداً.',
    glide: 'صفر (غاز نقي)',
    oilType: 'POE / PAG',
    suctionTempRange: '1 – 6 °م',
    ptTable: [
      { tempC: -10, psi: 15 },
      { tempC: -5, psi: 21 },
      { tempC: 0, psi: 28 },
      { tempC: 2, psi: 31 },
      { tempC: 5, psi: 36 },
      { tempC: 7, psi: 40 },
      { tempC: 10, psi: 46 },
      { tempC: 15, psi: 56 },
      { tempC: 20, psi: 68 },
      { tempC: 25, psi: 82 },
      { tempC: 30, psi: 97 },
      { tempC: 35, psi: 114 },
      { tempC: 40, psi: 133 },
      { tempC: 45, psi: 154 },
      { tempC: 50, psi: 178 },
    ],
    typicalCoolingSuctionPsi: [30, 40],
    typicalStandingPsi30C: 97,
    nitrogenTestPsi: 200,
  },
];

export const NTC_PRESETS = [
  { r25: 5, beta: 3470, label: '5 kΩ @ 25°م (حساس ملف LG / بعض الموديلات)' },
  { r25: 10, beta: 3435, label: '10 kΩ @ 25°م (الأكثر شيوعاً: Samsung / Carrier / Midea / Sharp)' },
  { r25: 15, beta: 3950, label: '15 kΩ @ 25°م (Gree / Panasonic)' },
  { r25: 20, beta: 3950, label: '20 kΩ @ 25°م (بعض حساسات Daikin / Panasonic)' },
  { r25: 50, beta: 3950, label: '50 kΩ @ 25°م (حساسات الطرد / المكثف)' },
  { r25: 200, beta: 4100, label: '200 kΩ @ 25°م (حساس الطرد LG Inverter)' },
];

/**
 * Standard Beta equation for NTC Thermistor resistance (kΩ) at temperature (°C).
 */
export function calcNtcResistanceKOhm(r25KOhm: number, beta: number, tempC: number): number {
  const tKelvin = tempC + 273.15;
  const t25Kelvin = 298.15;
  return r25KOhm * Math.exp(beta * (1 / tKelvin - 1 / t25Kelvin));
}

/**
 * Reverse Beta equation: given measured resistance (kΩ), estimate temperature (°C).
 */
export function calcNtcTempFromResistance(r25KOhm: number, beta: number, measuredKOhm: number): number | null {
  if (measuredKOhm <= 0 || !Number.isFinite(measuredKOhm)) return null;
  const t25Kelvin = 298.15;
  const invT = 1 / t25Kelvin + (1 / beta) * Math.log(measuredKOhm / r25KOhm);
  if (invT <= 0) return null;
  return 1 / invT - 273.15;
}

export function psiToBar(psi: number): number {
  return psi * 0.0689476;
}
