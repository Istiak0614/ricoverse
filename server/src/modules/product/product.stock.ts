// server/src/modules/product/product.stock.ts
// Safe stock changes for orders. Two customers buying the last piece at the same moment
// must not both succeed:
//   1. a per-product lock (utils/lock.ts) lets one order at a time change a product's stock
//   2. inside it: read → check stock → write only if `stockVersion` hasn't moved
//      (guards against an admin saving the product at the same moment) → else retry
// No transactions needed, so it runs the same on MongoDB Atlas and on local test databases.
import { Types } from 'mongoose';
import { withLock } from '../../utils/lock';
import { Product } from './product.model';

const MAX_ATTEMPTS = 8;

export type StockFailure = 'unavailable' | 'insufficient';

export interface StockLine {
  productId: string;
  sku: string;
  quantity: number;
}

/**
 * Change one variant's stock by `delta` (negative = take, positive = give back).
 * Also keeps totalStock and soldCount in step. Returns null on success.
 */
export const adjustVariantStock = (
  productId: string,
  sku: string,
  delta: number,
): Promise<StockFailure | null> =>
  withLock(`product:${productId}`, () => adjustUnlocked(productId, sku, delta));

const adjustUnlocked = async (
  productId: string,
  sku: string,
  delta: number,
): Promise<StockFailure | null> => {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const product = await Product.findById(productId)
      .select('+stockVersion variants isActive')
      .lean<{
        _id: Types.ObjectId;
        variants: { sku: string; stock: number }[];
        isActive: boolean;
        stockVersion?: number;
      }>();
    const index = product?.variants.findIndex((v) => v.sku === sku) ?? -1;
    // Giving stock back must work even if the product was hidden since
    if (!product || index === -1 || (delta < 0 && !product.isActive)) return 'unavailable';

    const next = product.variants[index].stock + delta;
    if (next < 0) return 'insufficient';

    const version = product.stockVersion;
    const result = await Product.updateOne(
      // Older products may not have the field yet
      { _id: productId, stockVersion: version ?? { $exists: false } },
      {
        $set: { [`variants.${index}.stock`]: next },
        $inc: { stockVersion: 1, totalStock: delta, soldCount: -delta },
      },
      { timestamps: false },
    );
    if (result.modifiedCount === 1) return null;
    // Someone else changed this product in between → read again and retry
  }
  return 'insufficient';
};

/**
 * Take stock for every line, or none at all.
 * On failure, everything taken so far is given back and the failing line is returned.
 */
export const reserveStock = async (lines: StockLine[]) => {
  const taken: StockLine[] = [];
  for (const line of lines) {
    const failure = await adjustVariantStock(line.productId, line.sku, -line.quantity);
    if (failure) {
      await releaseStock(taken);
      return { ok: false as const, line, failure };
    }
    taken.push(line);
  }
  return { ok: true as const };
};

/** Give stock back (cancelled order, or a failed reservation) */
export const releaseStock = async (lines: StockLine[]) => {
  for (const line of lines) {
    await adjustVariantStock(line.productId, line.sku, line.quantity);
  }
};
