// server/src/modules/product/product.model.ts
import { Schema, model } from 'mongoose';
import { GENDERS } from './product.constant';
import type { IProduct, IProductColor, IProductVariant } from './product.interface';

const colorSchema = new Schema<IProductColor>(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, match: /^#[0-9a-f]{6}$/i },
  },
  { _id: false },
);

const variantSchema = new Schema<IProductVariant>(
  {
    sku: { type: String, required: true, uppercase: true, trim: true },
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    price: { type: Number, required: true, min: 1 },
    discountPrice: { type: Number, min: 1, default: null },
    finalPrice: { type: Number, required: true, min: 1 },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    gender: { type: String, enum: GENDERS, required: true },
    material: { type: String, trim: true },
    tags: { type: [String], default: [] },
    images: { type: [String], default: [] },
    colors: { type: [colorSchema], default: [] },
    variants: { type: [variantSchema], default: [] },
    totalStock: { type: Number, default: 0, min: 0 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    // Concurrency guard for stock changes — never set this by hand
    stockVersion: { type: Number, default: 0, select: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

// Keep the derived fields correct on every save (create, and updates done with .save())
productSchema.pre('validate', function () {
  this.finalPrice = this.discountPrice ?? this.price;
  this.totalStock = this.variants.reduce((sum, v) => sum + v.stock, 0);
  // An edit to sizes/stock makes any order that is reserving stock right now re-read the product
  // (stockVersion isn't loaded with the document, so use a fresh value that can't repeat)
  if (!this.isNew && this.isModified('variants')) this.stockVersion = Date.now();
});

// Indexes for the shop's filters and sorts
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, category: 1, finalPrice: 1 });
productSchema.index({ isActive: 1, gender: 1 });
productSchema.index({ isActive: 1, soldCount: -1 });

export const Product = model<IProduct>('Product', productSchema);
