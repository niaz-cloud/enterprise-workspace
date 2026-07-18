export type PaginationInput = {
  page?: number;
  pageSize?: number;
};

export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

export type Paginated<T> = {
  items: T[];
  meta: PaginationMeta;
};

/** Clamps page/pageSize and returns Prisma-ready skip/take plus the raw values. */
export function resolvePagination(
  input: PaginationInput,
  { defaultPageSize = 10, maxPageSize = 50 } = {}
): { page: number; pageSize: number; skip: number; take: number } {
  const pageSize = Math.min(
    Math.max(1, Math.floor(input.pageSize ?? defaultPageSize)),
    maxPageSize
  );
  const page = Math.max(1, Math.floor(input.page ?? 1));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  pageSize: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}
