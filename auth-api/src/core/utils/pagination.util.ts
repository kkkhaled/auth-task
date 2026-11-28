import { FilterQuery, Model, PopulateOptions, ProjectionType, SortOrder } from 'mongoose';
import { GeneralQueryDto } from '../types/general-query.dto';

export interface PaginatedResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
}

export interface PaginateOptions<T> {
  sort?: Record<string, SortOrder>;
  projection?: ProjectionType<T>;
  populate?: PopulateOptions | (string | PopulateOptions)[];
}

/**
 * Runs find + countDocuments for a page of a GeneralQueryDto.
 * `all=true` returns every match on a single page.
 * Results are lean plain objects.
 */
export async function paginate<T>(
  model: Model<T>,
  filter: FilterQuery<T>,
  query: Pick<GeneralQueryDto, 'page' | 'pageSize' | 'all'>,
  options: PaginateOptions<T> = {},
): Promise<PaginatedResult<T>> {
  const { page = 1, pageSize = 10, all = false } = query;

  let findQuery = model
    .find(filter, options.projection)
    .sort(options.sort ?? { createdAt: -1 });

  if (!all) findQuery = findQuery.skip((page - 1) * pageSize).limit(pageSize);
  if (options.populate) findQuery = findQuery.populate(options.populate as any);

  const [items, totalItems] = await Promise.all([
    findQuery.lean<T[]>().exec(),
    model.countDocuments(filter).exec(),
  ]);

  return {
    items,
    totalItems,
    totalPages: all ? 1 : Math.ceil(totalItems / pageSize),
  };
}

/** Case-insensitive regex filter across fields; safe against regex injection. */
export function searchFilter<T>(
  search: string | undefined,
  fields: (keyof T & string)[],
): FilterQuery<T> {
  if (!search) return {};
  const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return { $or: fields.map((field) => ({ [field]: pattern })) } as FilterQuery<T>;
}
