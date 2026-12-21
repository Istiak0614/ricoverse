// server/src/scripts/syncIndexes.ts
// Makes the database match the models. Run once after pulling a change that alters an
// index (e.g. "sign up with email OR phone" made email optional and phone unique):
//   npm run db:sync-indexes
//
// Before rebuilding indexes it cleans up user data that would break the new unique phone rule:
//   1. every phone is rewritten as 01XXXXXXXXX ("+8801712…" → "01712…"); invalid ones are removed
//      (only from accounts that also have an email, so nobody is locked out)
//   2. if several accounts share a phone, the OLDEST keeps it; it is removed from the others
//      that have an email. Accounts that would be left with no way to sign in are listed for you.
// Then it drops indexes the models no longer define and creates the new ones. Safe to run again.
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Cart } from '../modules/cart/cart.model';
import { Category } from '../modules/category/category.model';
import { Coupon } from '../modules/coupon/coupon.model';
import { Order } from '../modules/order/order.model';
import { Payment } from '../modules/payment/payment.model';
import { Product } from '../modules/product/product.model';
import { Review } from '../modules/review/review.model';
import { User } from '../modules/user/user.model';
import { Wishlist } from '../modules/wishlist/wishlist.model';
import { normalizeBdPhone } from '../utils/phone';

type RawUser = { _id: mongoose.Types.ObjectId; email?: string; phone?: string; createdAt?: Date };

const cleanUserPhones = async () => {
  // Raw collection access: skips model validation, so old documents can be fixed
  const users = mongoose.connection.collection<RawUser>('users');
  const all = await users
    .find({ phone: { $exists: true } }, { projection: { email: 1, phone: 1, createdAt: 1 } })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();

  const owner = new Map<string, RawUser>();
  const needsAttention: string[] = [];
  let normalized = 0;
  let removed = 0;

  for (const user of all) {
    const phone = user.phone ? normalizeBdPhone(user.phone) : null;
    const takenBy = phone ? owner.get(phone) : undefined;

    if (phone && !takenBy) {
      owner.set(phone, user);
      if (phone !== user.phone) {
        await users.updateOne({ _id: user._id }, { $set: { phone } });
        normalized++;
      }
      continue;
    }

    // Invalid or duplicate phone
    if (user.email) {
      await users.updateOne({ _id: user._id }, { $unset: { phone: '' } });
      removed++;
    } else {
      needsAttention.push(
        `${String(user._id)} (phone ${user.phone}${takenBy ? `, also used by ${String(takenBy._id)}` : ', invalid'})`,
      );
    }
  }

  console.info(
    `Users: ${normalized} phone(s) reformatted, ${removed} duplicate/invalid phone(s) removed.`,
  );
  if (needsAttention.length) {
    console.warn(
      'These accounts have no email and a duplicate/invalid phone. Fix or delete them, then run again:',
    );
    needsAttention.forEach((line) => console.warn(`  - ${line}`));
    return false;
  }
  return true;
};

const run = async () => {
  await connectDB();
  const usersOk = await cleanUserPhones();

  for (const model of usersOk
    ? [User, Category, Product, Cart, Wishlist, Order, Payment, Review, Coupon]
    : [Category, Product, Cart, Wishlist, Order, Payment, Review, Coupon]) {
    const dropped = await model.syncIndexes();
    console.info(
      `${model.modelName}: indexes in sync${dropped.length ? ` (removed old: ${dropped.join(', ')})` : ''}`,
    );
  }
  await mongoose.disconnect();
  if (!usersOk) process.exit(1);
};

run().catch(async (error) => {
  console.error('Index sync failed:', error);
  await mongoose.disconnect();
  process.exit(1);
});
