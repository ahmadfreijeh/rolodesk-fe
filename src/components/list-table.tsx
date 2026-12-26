"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { usePagedList } from "@/hooks/api/use-paged-list";
import type { FetchPage, ListQuery } from "@/lib/paging";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;
const DEBOUNCE_MS = 300;
// Radix Select can't hold an empty value, so "all" gets its own.
const ALL = "__all__";

export type ListColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Right for money, counts, dates and times. Default left. */
  align?: "left" | "right";
};

type FilterBase = {
  /** The URL query key, also sent to the fetch function. */
  key: string;
  /** For screen readers. */
  label: string;
};

export type ListFilter =
  | (FilterBase & { kind: "text"; placeholder: string })
  | (FilterBase & {
      kind: "select";
      allLabel: string;
      options: { value: string; label: string }[];
    });

type ListTableProps<T> = {
  fetchPage: FetchPage<T>;
  columns: ListColumn<T>[];
  rowKey: (row: T) => string;
  filters?: ListFilter[];
  /** Shown when the list is empty and no filter is set. */
  emptyMessage: string;
  /** Shown when filters are set and nothing matches. */
  noMatchMessage?: string;
};

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

/** A paged list with filters, kept in step with the URL (FE T008). */
export function ListTable<T>({
  fetchPage,
  columns,
  rowKey,
  filters = [],
  emptyMessage,
  noMatchMessage = "Nothing matches these filters.",
}: ListTableProps<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = readPage(searchParams.get("page"));
  const filterValues: Record<string, string> = {};
  for (const filter of filters) {
    const value = searchParams.get(filter.key)?.trim();
    if (value) filterValues[filter.key] = value;
  }
  const hasFilters = Object.keys(filterValues).length > 0;

  const query: ListQuery = {
    page,
    pageSize: PAGE_SIZE,
    filters: filterValues,
  };
  const { data, error, loading } = usePagedList(fetchPage, query);

  // Page 1 and empty values stay out of the URL.
  function replaceParams(changes: Record<string, string | number | null>) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "" || (key === "page" && value === 1)) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }
    const search = params.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, {
      scroll: false,
    });
  }

  // A filter change goes back to page 1.
  function setFilter(key: string, value: string) {
    replaceParams({ [key]: value, page: null });
  }

  function clearFilters() {
    replaceParams({
      ...Object.fromEntries(filters.map((filter) => [filter.key, null])),
      page: null,
    });
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const first = data ? (data.page - 1) * data.pageSize + 1 : 0;
  const last = data ? first + items.length - 1 : 0;

  let bodyMessage: ReactNode = null;
  if (!data && loading) {
    bodyMessage = "Loading…";
  } else if (data && items.length === 0) {
    bodyMessage = hasFilters ? (
      <div className="flex flex-col items-center gap-2">
        <span>{noMatchMessage}</span>
        <Button variant="outline" size="sm" onClick={clearFilters}>
          Clear filters
        </Button>
      </div>
    ) : (
      emptyMessage
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) =>
            filter.kind === "text" ? (
              <TextFilter
                key={filter.key}
                filter={filter}
                urlValue={searchParams.get(filter.key) ?? ""}
                onChange={(value) => setFilter(filter.key, value)}
              />
            ) : (
              <Select
                key={filter.key}
                value={searchParams.get(filter.key) || ALL}
                onValueChange={(value) =>
                  setFilter(filter.key, value === ALL ? "" : value)
                }
              >
                <SelectTrigger aria-label={filter.label} className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>{filter.allLabel}</SelectItem>
                  {filter.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ),
          )}
        </div>
      )}

      {error && (
        <ErrorAlert message={error.message} requestId={error.requestId} />
      )}

      {!error && (
        <div className="rounded-lg border">
          <Table aria-busy={loading}>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(
                      "text-muted-foreground",
                      column.align === "right" && "text-right",
                    )}
                  >
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {bodyMessage ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={columns.length}
                    className="py-6 text-center text-muted-foreground"
                  >
                    {bodyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                items.map((row) => (
                  <TableRow key={rowKey(row)}>
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn(
                          column.align === "right" && "text-right tabular-nums",
                        )}
                      >
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {!error && data && total > 0 && (
        <div className="flex items-center justify-end gap-2">
          <span className="text-sm text-muted-foreground tabular-nums">
            {first}–{last} of {total}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={data.page <= 1}
            onClick={() => replaceParams({ page: data.page - 1 })}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={data.page * data.pageSize >= total}
            onClick={() => replaceParams({ page: data.page + 1 })}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

type TextFilterProps = {
  filter: Extract<ListFilter, { kind: "text" }>;
  urlValue: string;
  onChange: (value: string) => void;
};

/** A text box that waits 300 ms after typing stops before searching. */
function TextFilter({ filter, urlValue, onChange }: TextFilterProps) {
  const [draft, setDraft] = useState(urlValue);
  const [seenUrlValue, setSeenUrlValue] = useState(urlValue);
  const pushChange = useDebouncedCallback(onChange, DEBOUNCE_MS);

  // Back, forward and "Clear filters" change the URL: show its value.
  if (urlValue !== seenUrlValue) {
    setSeenUrlValue(urlValue);
    setDraft(urlValue);
  }

  return (
    <Input
      type="search"
      aria-label={filter.label}
      placeholder={filter.placeholder}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
        pushChange(event.target.value);
      }}
      className="w-64"
    />
  );
}
