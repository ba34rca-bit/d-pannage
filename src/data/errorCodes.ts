import type { ErrorCode } from '../types';
import { ERROR_CODES_PART_1 } from './errorCodesPart1';
import { ERROR_CODES_PART_2 } from './errorCodesPart2';
import {
  CONDOR_ALPHA_CODES,
  KIOWA_SAA_WKB23_CODES,
  MIDEA_INVERTER_CODES,
} from './condorAlphaCodes';
import {
  CONDOR_ALPHA_CLASSIC_CODES,
  KIOWA_SAA_CLASSIC_CODES,
  MIDEA_INV_CLASSIC_CODES,
} from './mideaCondorReferenceData';
import { GREE_INVERTER_CODES, NARDI_INVERTER_CODES } from './greeInverterCodes';
import { MIDEA_ARMOIRE_CODES } from './mideaArmoireCodes';
import {
  GEANT_ARTICO_CODES,
  IRIS_AZAO_CODES,
  TRIBOSS_INVERTER1_CODES,
} from './geantArticoCodes';
import { GEANT_FROSTINE_CODES, TCL_INVERTER_CODES } from './geantFrostineCodes';
import { DAIKIN_CODES } from './daikinSmts3Data';
import { MAXWELL_INVERTER_CODES } from './maxwellInverterCodes';
import { TRIBOSS_INVERTER2_CODES } from './tribossInverter2Codes';
import { IRIS_ARMOIRE_ONOFF_CODES } from './irisArmoireOnOffCodes';
import { KIOWA_INVERTER_CODES } from './kiowaCodes';
import { LG_MULTI_INVERTER_CODES } from './lgMultiInverterCodes';
import { GEANT_ERA_PLUS_CODES, HISENSE_SMART_CODES } from './hisenseCodes';

export const ERROR_CODES: ErrorCode[] = [
  ...DAIKIN_CODES,
  ...MAXWELL_INVERTER_CODES,
  ...CONDOR_ALPHA_CLASSIC_CODES,
  ...CONDOR_ALPHA_CODES,
  ...MIDEA_INV_CLASSIC_CODES,
  ...MIDEA_INVERTER_CODES,
  ...GEANT_ARTICO_CODES,
  ...GEANT_FROSTINE_CODES,
  ...GEANT_ERA_PLUS_CODES,
  ...HISENSE_SMART_CODES,
  ...IRIS_AZAO_CODES,
  ...IRIS_ARMOIRE_ONOFF_CODES,
  ...TRIBOSS_INVERTER1_CODES,
  ...TRIBOSS_INVERTER2_CODES,
  ...KIOWA_INVERTER_CODES,
  ...KIOWA_SAA_CLASSIC_CODES,
  ...KIOWA_SAA_WKB23_CODES,
  ...LG_MULTI_INVERTER_CODES,
  ...TCL_INVERTER_CODES,
  ...GREE_INVERTER_CODES,
  ...NARDI_INVERTER_CODES,
  ...MIDEA_ARMOIRE_CODES,
  ...ERROR_CODES_PART_1,
  ...ERROR_CODES_PART_2,
];

export const ERROR_CODE_MAP: Record<string, ErrorCode> = Object.fromEntries(
  ERROR_CODES.map((item) => [item.id, item])
);
