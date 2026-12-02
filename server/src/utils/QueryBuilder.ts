// server/src/utils/QueryBuilder.ts
// Builds a paginated, searchable, sortable list query for any model.
//
//   const result = await new QueryBuilder(Product, { page: 2, limit: 12 })
//     .where({ isActive: true })
//     .search('linen', ['title', 'tags'])
//     .sort('price_asc', { newest: { createdAt: -1 }, price_asc: { finalPrice: 1 } }, 'newest')
//     .paginate()
//     .exec({ populate: { path: 'category', select: 'name slug' } });
//   // → { data: [...], meta: { page, limit, total, totalPage } }
import type { Model, PopulateOptions, QueryFilter, SortOrder } from 'mongoose';
import type { PaginationMeta } from './sendResponse';

type Filter = Record<string, unknown>;
type SortSpec = Record<string, SortOrder>;

/** Escape user text so it is matched literally inside a RegExp (prevents ReDoS / regex injection) */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class QueryBuilder<TDoc> {
  private filter: Filter = {};
  private sortSpec: SortSpec = { createdAt: -1 };
  private page = 1;
  private limit = 12;
  private projection?: string;

  constructor(
    private readonly model: Model<TDoc>,
    private readonly options: { page?: number; limit?: number } = {},
  ) {}

  /** Add exact conditions, e.g. { isActive: true, gender: { $in: ['men', 'unisex'] } } */
  where(conditions: Filter) {
    Object.assign(this.filter, conditions);
    return this;
  }

  /** Case-insensitive "contains" search across several fields */
  search(term: string | undefined, fields: string[]) {
    const value = term?.trim();
    if (!value) return this;
    const pattern = new RegExp(escapeRegex(value), 'i');
    const existingOr = this.filter.$or as Filter[] | undefined;
    const searchOr = fields.map((field) => ({ [field]: pattern }));
    // If an $or already exists, both must match
    if (existingOr) {
      this.filter.$and = [{ $or: existingOr }, { $or: searchOr }];
      delete this.filter.$or;
    } else {
      this.filter.$or = searchOr;
    }
    return this;
  }

  /** Pick a sort from a whitelist: users can only sort by keys we allow */
  sort<K extends string>(key: K | undefined, allowed: Record<K, SortSpec>, fallback: K) {
    // _id as a tie-breaker keeps pagination stable when values are equal
    this.sortSpec = { ...(allowed[key ?? fallback] ?? allowed[fallback]), _id: -1 };
    return this;
  }

  paginate(defaultLimit = 12, maxLimit = 48) {
    this.page = Math.max(1, Math.floor(this.options.page ?? 1));
    this.limit = Math.min(maxLimit, Math.max(1, Math.floor(this.options.limit ?? defaultLimit)));
    return this;
  }

  /** Mongoose select string, e.g. '-description -variants' */
  select(projection: string) {
    this.projection = projection;
    return this;
  }

  async exec(opts: { populate?: PopulateOptions | PopulateOptions[] } = {}) {
    const filter = this.filter as QueryFilter<TDoc>;
    let query = this.model
      .find(filter)
      .sort(this.sortSpec)
      .skip((this.page - 1) * this.limit)
      .limit(this.limit);
    if (this.projection) query = query.select(this.projection);
    if (opts.populate) query = query.populate(opts.populate);

    const [data, total] = await Promise.all([query, this.model.countDocuments(filter)]);

    const meta: PaginationMeta = {
      page: this.page,
      limit: this.limit,
      total,
      totalPage: Math.max(1, Math.ceil(total / this.limit)),
    };
    return { data, meta };
  }
}
