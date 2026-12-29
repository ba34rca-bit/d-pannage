import type { ErrorCode } from '../types';
import { ERROR_CODES_PART_1 } from './errorCodesPart1';
import { ERROR_CODES_PART_2 } from './errorCodesPart2';
import { CONDOR_ALPHA_CODES } from './condorAlphaCodes';

export const ERROR_CODES: ErrorCode[] = [
  ...CONDOR_ALPHA_CODES,
  ...ERROR_CODES_PART_1,
  ...ERROR_CODES_PART_2,
];

export const ERROR_CODE_MAP: Record<string, ErrorCode> = Object.fromEntries(
  ERROR_CODES.map((item) => [item.id, item])
);
