import type { ErrorCode } from '../types';
import { ERROR_CODES_PART_1 } from './errorCodesPart1';
import { ERROR_CODES_PART_2 } from './errorCodesPart2';
import { CONDOR_ALPHA_CODES } from './condorAlphaCodes';
import { GREE_INVERTER_CODES, NARDI_INVERTER_CODES } from './greeInverterCodes';

export const ERROR_CODES: ErrorCode[] = [
  ...CONDOR_ALPHA_CODES,
  ...GREE_INVERTER_CODES,
  ...NARDI_INVERTER_CODES,
  ...ERROR_CODES_PART_1,
  ...ERROR_CODES_PART_2,
];

export const ERROR_CODE_MAP: Record<string, ErrorCode> = Object.fromEntries(
  ERROR_CODES.map((item) => [item.id, item])
);
