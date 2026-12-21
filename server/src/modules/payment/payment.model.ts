// server/src/modules/payment/payment.model.ts
import { Schema, model } from 'mongoose';
import { PAYMENT_ATTEMPT_STATUSES, type IGatewayEvent, type IPayment } from './payment.interface';

const eventSchema = new Schema<IGatewayEvent>(
  {
    type: { type: String, required: true },
    at: { type: Date, default: Date.now },
    data: { type: Schema.Types.Mixed },
  },
  { _id: false },
);

const paymentSchema = new Schema<IPayment>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    orderNumber: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tranId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['BDT'], default: 'BDT' },
    gateway: { type: String, enum: ['sslcommerz'], default: 'sslcommerz' },
    status: { type: String, enum: PAYMENT_ATTEMPT_STATUSES, default: 'initiated' },
    sessionKey: { type: String },
    valId: { type: String },
    bankTranId: { type: String },
    cardType: { type: String },
    failureReason: { type: String },
    needsReview: { type: Boolean, default: false },
    events: { type: [eventSchema], default: [] },
    paidAt: { type: Date },
  },
  { timestamps: true, versionKey: false },
);

paymentSchema.index({ order: 1, createdAt: -1 });
paymentSchema.index({ needsReview: 1 }, { partialFilterExpression: { needsReview: true } });

export const Payment = model<IPayment>('Payment', paymentSchema);
