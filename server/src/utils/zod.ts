// server/src/utils/zod.ts
// Small Zod helpers reused by every module's validation file.
import { z } from 'zod';

export const objectId = (label = 'id') => z.string().regex(/^[0-9a-f]{24}$/i, `Invalid ${label}`);

/** Whole taka, 1 – 10,000,000 */
export const taka = (label: string) =>
  z.coerce
    .number({ error: `${label} must be a number` })
    .int(`${label} must be whole taka (no decimals)`)
    .positive(`${label} must be greater than 0`)
    .max(10_000_000, `${label} is too large`);

/** "true"/"false" from a query string → boolean */
export const queryBoolean = z
  .enum(['true', 'false', '1', '0'])
  .transform((v) => v === 'true' || v === '1');
