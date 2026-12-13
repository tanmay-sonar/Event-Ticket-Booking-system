/**
 * Shared pagination helpers used across services and controllers.
 */

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

/**
 * Parses raw page/limit query values into validated PaginationParams.
 * Falls back to defaults; caps limit at MAX_LIMIT.
 */
export function parsePagination(rawPage: unknown, rawLimit: unknown): PaginationParams {
  const page = Math.max(1, Number.isInteger(Number(rawPage)) ? Number(rawPage) : DEFAULT_PAGE);
  const rawL = Number.isInteger(Number(rawLimit)) ? Number(rawLimit) : DEFAULT_LIMIT;
  const limit = Math.min(MAX_LIMIT, Math.max(1, rawL));
  return { page, limit };
}

/**
 * Builds a PaginatedResult from an already-fetched sorted array.
 * The slice is applied here so services can still work with full arrays
 * and delegate paging to this utility.
 */
export function paginate<T>(items: T[], page: number, limit: number): PaginatedResult<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

/** Valid sort fields for events */
export type EventSortField = 'date' | 'price' | 'seats';
export type SortOrder = 'asc' | 'desc';

export function parseEventSort(
  rawSortBy: unknown,
  rawSortOrder: unknown
): { sortBy: EventSortField; sortOrder: SortOrder } {
  const validFields: EventSortField[] = ['date', 'price', 'seats'];
  const sortBy: EventSortField = validFields.includes(rawSortBy as EventSortField)
    ? (rawSortBy as EventSortField)
    : 'date';
  const sortOrder: SortOrder = rawSortOrder === 'desc' ? 'desc' : 'asc';
  return { sortBy, sortOrder };
}
