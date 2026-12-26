/** One page of a list endpoint (backend architecture.md, Lists). */
export type Paged<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

/** What a list table asks for: the page, its size and the filters set. */
export type ListQuery = {
  page: number;
  pageSize: number;
  /** Only filters with a value. */
  filters: Record<string, string>;
};

/** Loads one page. Pass `signal` to Axios so a newer query cancels it. */
export type FetchPage<T> = (
  query: ListQuery,
  signal: AbortSignal,
) => Promise<Paged<T>>;
