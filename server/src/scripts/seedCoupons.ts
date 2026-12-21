// server/src/scripts/seedCoupons.ts
// Two starter promo codes (safe to run again — existing codes are left as they are).
//   npm run seed:coupons
// Change or add codes in the admin dashboard (WEB-12) or with the /coupons admin API.
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Coupon } from '../modules/coupon/coupon.model';

const STARTER_COUPONS = [
  {
    code: 'WELCOME10',
    description: '10% off your first order (up to ৳500)',
    type: 'percent' as const,
    value: 10,
    minSubtotal: 1500,
    maxDiscount: 500,
    perUserLimit: 1,
  },
  {
    code: 'RICO200',
    description: '৳200 off orders over ৳2,500',
    type: 'fixed' as const,
    value: 200,
    minSubtotal: 2500,
    perUserLimit: 3,
  },
];

const run = async () => {
  await connectDB();
  for (const coupon of STARTER_COUPONS) {
    const exists = await Coupon.exists({ code: coupon.code });
    if (exists) console.info(`= ${coupon.code} already exists`);
    else {
      await Coupon.create(coupon);
      console.info(`+ ${coupon.code}: ${coupon.description}`);
    }
  }
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
