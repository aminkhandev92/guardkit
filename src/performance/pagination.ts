export interface Pagination {
  page: number;
  limit: number;
  offset: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

/**
 * Calculates paging metadata for a database or array query.
 */
export function getPagination(
  page: number,
  limit: number,
  totalItems: number,
): Pagination {
  if (!Number.isInteger(page) || page < 1) {
    throw new RangeError("page must be a positive integer.");
  }

  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError("limit must be a positive integer.");
  }

  if (!Number.isInteger(totalItems) || totalItems < 0) {
    throw new RangeError("totalItems must be a non-negative integer.");
  }

  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    offset: (page - 1) * limit,
    totalItems,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
  };
}
