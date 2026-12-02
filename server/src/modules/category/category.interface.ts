// server/src/modules/category/category.interface.ts
import type { Types } from 'mongoose';

export interface ICategory {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  /** Parent category, e.g. "Bags" → "Accessories". Top-level categories have none. */
  parent?: Types.ObjectId | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
