// server/src/utils/money.ts
/** 3200 → "৳3,200" (whole taka, Bangladeshi digit grouping not needed below 1 lakh) */
export const formatTaka = (amount: number) => `৳${amount.toLocaleString('en-US')}`;
