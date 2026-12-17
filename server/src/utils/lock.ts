// server/src/utils/lock.ts
// A tiny lock built on a unique key: only one request can insert { _id: key } at a time.
// Used where two requests must not interleave (taking stock, cancelling an order).
// Works on MongoDB and on FerretDB (the team's local test database), no transactions needed.
//
//   await withLock(`product:${id}`, async () => { ...read, check, write... });
import { randomUUID } from 'node:crypto';
import { Schema, model } from 'mongoose';
import { AppError } from './AppError';

interface ILock {
  _id: string;
  owner: string;
  /** A holder that crashed leaves its lock behind; it is ignored after this time */
  expiresAt: Date;
}

const Lock = model<ILock>(
  'Lock',
  new Schema<ILock>(
    {
      _id: { type: String },
      owner: { type: String, required: true },
      expiresAt: { type: Date, required: true },
    },
    { versionKey: false },
  ),
);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;

export const withLock = async <T>(
  key: string,
  fn: () => Promise<T>,
  { holdMs = 10_000, waitMs = 5_000 } = {},
): Promise<T> => {
  const owner = randomUUID();
  const giveUpAt = Date.now() + waitMs;

  for (;;) {
    try {
      await Lock.create({ _id: key, owner, expiresAt: new Date(Date.now() + holdMs) });
      break;
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      // Clear a lock left behind by a crashed request, then try again shortly
      await Lock.deleteOne({ _id: key, expiresAt: { $lt: new Date() } });
      if (Date.now() > giveUpAt) {
        throw new AppError(503, 'The shop is very busy right now. Please try again in a moment.');
      }
      await sleep(10 + Math.random() * 30);
    }
  }

  try {
    return await fn();
  } finally {
    await Lock.deleteOne({ _id: key, owner });
  }
};
