"use client";

import * as React from "react";

export type PaginationVariant =
  | "default"
  | "minimal"
  | "outlined"
  | "filled"
  | "rounded"
  | "compact";

export type PaginationSize = "sm" | "md" | "lg";

export type PaginationAlignment = "start" | "center" | "end" | "between";

export type PaginationToken = number | "ellipsis-start" | "ellipsis-end";

export interface PaginationClassOptions {
  variant?: PaginationVariant;
  size?: PaginationSize;
  align?: PaginationAlignment;
  loading?: boolean;
  className?: string;
}

export function getPaginationClassName({
  variant = "default",
  size = "md",
  align = "start",
  loading = false,
  className,
}: PaginationClassOptions = {}): string {
  return [
    "asapn-pagination",
    `asapn-pagination-${variant}`,
    `asapn-pagination-${size}`,
    `asapn-pagination-align-${align}`,
    loading ? "asapn-pagination-loading" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Safely clamps an arbitrary page value into [1, Math.max(1, totalPages)].
 */
export function clampPage(page: number, totalPages: number): number {
  const safeTotal = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1;
  if (!Number.isFinite(page)) return 1;
  const floored = Math.floor(page);
  if (floored < 1) return 1;
  if (floored > safeTotal) return safeTotal;
  return floored;
}

export interface PaginationRangeOptions {
  page: number;
  totalPages: number;
  siblingCount?: number;
  boundaryCount?: number;
}

/**
 * Computes numbered page tokens and ellipsis markers for a pagination bar.
 */
export function getPaginationRange({
  page,
  totalPages,
  siblingCount = 1,
  boundaryCount = 1,
}: PaginationRangeOptions): PaginationToken[] {
  const safeTotal = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1;
  const safePage = clampPage(page, safeTotal);
  const safeSibling = Math.max(0, Math.floor(siblingCount));
  const safeBoundary = Math.max(0, Math.floor(boundaryCount));

  const range = (start: number, end: number): number[] => {
    const length = end - start + 1;
    if (length <= 0) return [];
    return Array.from({ length }, (_, idx) => start + idx);
  };

  const totalSlots = safeBoundary * 2 + safeSibling * 2 + 3;
  if (safeTotal <= totalSlots) {
    return range(1, safeTotal);
  }

  const startPages = range(1, Math.min(safeBoundary, safeTotal));
  const endPages = range(Math.max(safeTotal - safeBoundary + 1, safeBoundary + 1), safeTotal);

  const siblingsStart = Math.max(
    Math.min(safePage - safeSibling, safeTotal - safeBoundary - safeSibling * 2 - 1),
    safeBoundary + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(safePage + safeSibling, safeBoundary + safeSibling * 2 + 2),
    (endPages.length > 0 ? endPages[0] : safeTotal + 1) - 2,
  );

  const tokens: PaginationToken[] = [...startPages];

  if (siblingsStart > safeBoundary + 2) {
    tokens.push("ellipsis-start");
  } else if (safeBoundary + 1 < safeTotal - safeBoundary) {
    tokens.push(safeBoundary + 1);
  }

  tokens.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < safeTotal - safeBoundary - 1) {
    tokens.push("ellipsis-end");
  } else if (safeTotal - safeBoundary > safeBoundary) {
    tokens.push(safeTotal - safeBoundary);
  }

  tokens.push(...endPages);
  return tokens;
}

export interface PaginationItemRange {
  start: number;
  end: number;
  total: number;
}

export function getPaginationItemRange({
  page,
  pageSize,
  totalItems,
}: {
  page: number;
  pageSize: number;
  totalItems: number;
}): PaginationItemRange {
  if (!Number.isFinite(totalItems) || totalItems <= 0 || pageSize <= 0) {
    return { start: 0, end: 0, total: 0 };
  }
  const safeTotal = Math.floor(totalItems);
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeSize));
  const safePage = clampPage(page, totalPages);
  const start = (safePage - 1) * safeSize + 1;
  const end = Math.min(safePage * safeSize, safeTotal);
  return { start, end, total: safeTotal };
}

export interface UsePaginationOptions {
  page?: number;
  defaultPage?: number;
  totalPages?: number;
  totalItems?: number;
  pageSize?: number;
  defaultPageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  siblingCount?: number;
  boundaryCount?: number;
  disabled?: boolean;
  loading?: boolean;
}

export interface UsePaginationReturn {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  pages: PaginationToken[];
  itemRange: PaginationItemRange | null;
  canPrevious: boolean;
  canNext: boolean;
  goToPage: (targetPage: number) => void;
  goToPrevious: () => void;
  goToNext: () => void;
  goToFirst: () => void;
  goToLast: () => void;
  setPageSize: (nextSize: number) => void;
}

export function usePagination({
  page,
  defaultPage = 1,
  totalPages,
  totalItems,
  pageSize,
  defaultPageSize = 10,
  onPageChange,
  onPageSizeChange,
  siblingCount = 1,
  boundaryCount = 1,
  disabled = false,
  loading = false,
}: UsePaginationOptions = {}): UsePaginationReturn {
  const isPageControlled = page !== undefined;
  const isSizeControlled = pageSize !== undefined;

  const [uncontrolledPage, setUncontrolledPage] = React.useState<number>(defaultPage);
  const [uncontrolledSize, setUncontrolledSize] = React.useState<number>(defaultPageSize);

  const activePageSize = Math.max(1, isSizeControlled ? pageSize : uncontrolledSize);

  const computedTotalPages = React.useMemo(() => {
    if (totalPages !== undefined) {
      return Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1;
    }
    if (totalItems !== undefined) {
      return Math.max(1, Math.ceil(Math.max(0, totalItems) / activePageSize));
    }
    return 1;
  }, [totalPages, totalItems, activePageSize]);

  const rawPage = isPageControlled ? page : uncontrolledPage;
  const currentPage = clampPage(rawPage, computedTotalPages);

  const pages = React.useMemo(
    () =>
      getPaginationRange({
        page: currentPage,
        totalPages: computedTotalPages,
        siblingCount,
        boundaryCount,
      }),
    [currentPage, computedTotalPages, siblingCount, boundaryCount],
  );

  const itemRange = React.useMemo(() => {
    if (totalItems === undefined) return null;
    return getPaginationItemRange({
      page: currentPage,
      pageSize: activePageSize,
      totalItems,
    });
  }, [currentPage, activePageSize, totalItems]);

  const canPrevious = !disabled && !loading && currentPage > 1;
  const canNext = !disabled && !loading && currentPage < computedTotalPages;

  const goToPage = React.useCallback(
    (targetPage: number) => {
      if (disabled || loading) return;
      const next = clampPage(targetPage, computedTotalPages);
      if (next === currentPage) return;
      if (!isPageControlled) {
        setUncontrolledPage(next);
      }
      onPageChange?.(next);
    },
    [disabled, loading, computedTotalPages, currentPage, isPageControlled, onPageChange],
  );

  const goToPrevious = React.useCallback(() => {
    if (canPrevious) goToPage(currentPage - 1);
  }, [canPrevious, goToPage, currentPage]);

  const goToNext = React.useCallback(() => {
    if (canNext) goToPage(currentPage + 1);
  }, [canNext, goToPage, currentPage]);

  const goToFirst = React.useCallback(() => {
    if (canPrevious) goToPage(1);
  }, [canPrevious, goToPage]);

  const goToLast = React.useCallback(() => {
    if (canNext) goToPage(computedTotalPages);
  }, [canNext, goToPage, computedTotalPages]);

  const setPageSize = React.useCallback(
    (nextSize: number) => {
      if (disabled || loading) return;
      const safeSize = Math.max(1, Math.floor(nextSize));
      if (!isSizeControlled) {
        setUncontrolledSize(safeSize);
      }
      onPageSizeChange?.(safeSize);
      if (totalItems !== undefined) {
        const nextTotalPages = Math.max(1, Math.ceil(Math.max(0, totalItems) / safeSize));
        if (currentPage > nextTotalPages) {
          if (!isPageControlled) setUncontrolledPage(nextTotalPages);
          onPageChange?.(nextTotalPages);
        }
      }
    },
    [
      disabled,
      loading,
      isSizeControlled,
      onPageSizeChange,
      totalItems,
      currentPage,
      isPageControlled,
      onPageChange,
    ],
  );

  return {
    currentPage,
    totalPages: computedTotalPages,
    pageSize: activePageSize,
    pages,
    itemRange,
    canPrevious,
    canNext,
    goToPage,
    goToPrevious,
    goToNext,
    goToFirst,
    goToLast,
    setPageSize,
  };
}

interface PaginationContextValue extends UsePaginationReturn {
  disabled: boolean;
  loading: boolean;
}

const PaginationContext = React.createContext<PaginationContextValue | null>(null);

function usePaginationContext(): PaginationContextValue {
  const ctx = React.useContext(PaginationContext);
  if (!ctx) {
    throw new Error("Pagination subcomponents must be used within <Pagination>.");
  }
  return ctx;
}

function ChevronLeftIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ChevronsLeftIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m11 17-5-5 5-5" />
      <path d="m18 17-5-5 5-5" />
    </svg>
  );
}

function ChevronsRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 17 5-5-5-5" />
      <path d="m13 17 5-5-5-5" />
    </svg>
  );
}

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  /** Controlled active page (1-indexed). */
  page?: number;
  /** Initial uncontrolled active page. */
  defaultPage?: number;
  /** Total number of pages. */
  totalPages?: number;
  /** Callback fired when the active page changes. */
  onPageChange?: (page: number) => void;
  /** Controlled page size. */
  pageSize?: number;
  /** Initial uncontrolled page size. */
  defaultPageSize?: number;
  /** Total number of items (used to compute range and totalPages if omitted). */
  totalItems?: number;
  /** Callback fired when page size changes. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Number of sibling pages shown on each side of the current page. */
  siblingCount?: number;
  /** Number of boundary pages shown at start and end. */
  boundaryCount?: number;
  /** Visual variant. */
  variant?: PaginationVariant;
  /** Size preset. */
  size?: PaginationSize;
  /** Alignment of pagination controls. */
  align?: PaginationAlignment;
  /** Shows First and Last page buttons in auto-rendered mode. */
  showFirstLast?: boolean;
  /** Shows page size selector when true. */
  showPageSize?: boolean;
  /** Options for the page size selector. */
  pageSizeOptions?: number[];
  /** Shows current item range when `totalItems` is provided. */
  showItemRange?: boolean;
  /** Shows a direct page-jump input when true. */
  showPageInput?: boolean;
  /** Disables all pagination controls. */
  disabled?: boolean;
  /** Marks pagination as busy/loading and prevents navigation. */
  loading?: boolean;
  /** Accessible label for the navigation landmark. */
  ariaLabel?: string;
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page,
    defaultPage = 1,
    totalPages,
    onPageChange,
    pageSize,
    defaultPageSize = 10,
    totalItems,
    onPageSizeChange,
    siblingCount = 1,
    boundaryCount = 1,
    variant = "default",
    size = "md",
    align = "start",
    showFirstLast = false,
    showPageSize = false,
    pageSizeOptions = [10, 20, 50, 100],
    showItemRange = false,
    showPageInput = false,
    disabled = false,
    loading = false,
    ariaLabel = "Pagination",
    className,
    children,
    ...rest
  },
  ref,
) {
  const pagination = usePagination({
    page,
    defaultPage,
    totalPages,
    totalItems,
    pageSize,
    defaultPageSize,
    onPageChange,
    onPageSizeChange,
    siblingCount,
    boundaryCount,
    disabled,
    loading,
  });

  const [jumpValue, setJumpValue] = React.useState(String(pagination.currentPage));

  React.useEffect(() => {
    setJumpValue(String(pagination.currentPage));
  }, [pagination.currentPage]);

  const ctxValue = React.useMemo<PaginationContextValue>(
    () => ({
      ...pagination,
      disabled,
      loading,
    }),
    [pagination, disabled, loading],
  );

  const rootClassName = getPaginationClassName({
    variant,
    size,
    align,
    loading,
    className,
  });

  const handleJumpSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = Number.parseInt(jumpValue, 10);
    if (!Number.isNaN(parsed)) {
      pagination.goToPage(parsed);
    } else {
      setJumpValue(String(pagination.currentPage));
    }
  };

  return (
    <PaginationContext.Provider value={ctxValue}>
      <nav
        ref={ref}
        aria-label={rest["aria-label"] ?? ariaLabel}
        aria-busy={loading || undefined}
        className={rootClassName}
        {...rest}
      >
        <span className="asapn-pagination-sr-only" aria-live="polite">
          Page {pagination.currentPage} of {pagination.totalPages}
        </span>

        {children ?? (
          <PaginationContent>
            {showFirstLast ? (
              <PaginationItem>
                <PaginationFirst />
              </PaginationItem>
            ) : null}
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>

            {variant !== "minimal"
              ? pagination.pages.map((token, idx) =>
                  token === "ellipsis-start" || token === "ellipsis-end" ? (
                    <PaginationItem key={`${token}-${idx}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={token}>
                      <PaginationLink page={token} />
                    </PaginationItem>
                  ),
                )
              : null}

            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
            {showFirstLast ? (
              <PaginationItem>
                <PaginationLast />
              </PaginationItem>
            ) : null}
          </PaginationContent>
        )}

        {showItemRange || showPageSize || showPageInput ? (
          <div className="asapn-pagination-meta">
            {showItemRange && pagination.itemRange ? (
              <span className="asapn-pagination-range">
                {pagination.itemRange.total === 0
                  ? "0 items"
                  : `${pagination.itemRange.start}–${pagination.itemRange.end} of ${pagination.itemRange.total}`}
              </span>
            ) : null}

            {showPageSize ? (
              <label className="asapn-pagination-control-group">
                <span>Rows</span>
                <select
                  aria-label="Items per page"
                  className="asapn-pagination-select"
                  value={pagination.pageSize}
                  disabled={disabled || loading}
                  onChange={(event) => pagination.setPageSize(Number(event.target.value))}
                >
                  {pageSizeOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            {showPageInput ? (
              <form className="asapn-pagination-control-group" onSubmit={handleJumpSubmit}>
                <label>
                  <span className="asapn-pagination-sr-only">Go to page</span>
                  <input
                    type="number"
                    min={1}
                    max={pagination.totalPages}
                    aria-label="Go to page"
                    className="asapn-pagination-jump-input"
                    value={jumpValue}
                    disabled={disabled || loading}
                    onChange={(event) => setJumpValue(event.target.value)}
                  />
                </label>
              </form>
            ) : null}
          </div>
        ) : null}
      </nav>
    </PaginationContext.Provider>
  );
});

export type PaginationContentProps = React.HTMLAttributes<HTMLUListElement>;

export const PaginationContent = React.forwardRef<HTMLUListElement, PaginationContentProps>(
  function PaginationContent({ className, children, ...rest }, ref) {
    return (
      <ul
        ref={ref}
        className={["asapn-pagination-content", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </ul>
    );
  },
);

export type PaginationItemProps = React.LiHTMLAttributes<HTMLLIElement>;

export const PaginationItem = React.forwardRef<HTMLLIElement, PaginationItemProps>(
  function PaginationItem({ className, children, ...rest }, ref) {
    return (
      <li
        ref={ref}
        className={["asapn-pagination-item", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </li>
    );
  },
);

export interface PaginationLinkProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Target 1-indexed page number. */
  page: number;
  /** Overrides active state detection. */
  isActive?: boolean;
}

export const PaginationLink = React.forwardRef<HTMLButtonElement, PaginationLinkProps>(
  function PaginationLink(
    { page, isActive, disabled, onClick, className, children, ...rest },
    ref,
  ) {
    const ctx = usePaginationContext();
    const active = isActive ?? ctx.currentPage === page;
    const isDisabled = Boolean(disabled || ctx.disabled || ctx.loading);

    return (
      <button
        ref={ref}
        type="button"
        aria-current={active ? "page" : undefined}
        aria-label={rest["aria-label"] ?? `Page ${page}`}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        className={[
          "asapn-pagination-btn",
          active ? "asapn-pagination-active" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.goToPage(page);
          }
        }}
        {...rest}
      >
        {children ?? page}
      </button>
    );
  },
);

export interface PaginationNavButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Optional custom icon. */
  icon?: React.ReactNode;
  /** Accessible label for screen readers. */
  ariaLabel?: string;
}

export const PaginationPrevious = React.forwardRef<HTMLButtonElement, PaginationNavButtonProps>(
  function PaginationPrevious(
    { icon, ariaLabel = "Go to previous page", disabled, onClick, className, children, ...rest },
    ref,
  ) {
    const ctx = usePaginationContext();
    const isDisabled = Boolean(disabled || !ctx.canPrevious);

    return (
      <button
        ref={ref}
        type="button"
        aria-label={rest["aria-label"] ?? ariaLabel}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        className={["asapn-pagination-btn", className ?? ""].filter(Boolean).join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.goToPrevious();
          }
        }}
        {...rest}
      >
        {icon ?? <ChevronLeftIcon />}
        {children ?? <span className="asapn-pagination-btn-label">Previous</span>}
      </button>
    );
  },
);

export const PaginationNext = React.forwardRef<HTMLButtonElement, PaginationNavButtonProps>(
  function PaginationNext(
    { icon, ariaLabel = "Go to next page", disabled, onClick, className, children, ...rest },
    ref,
  ) {
    const ctx = usePaginationContext();
    const isDisabled = Boolean(disabled || !ctx.canNext);

    return (
      <button
        ref={ref}
        type="button"
        aria-label={rest["aria-label"] ?? ariaLabel}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        className={["asapn-pagination-btn", className ?? ""].filter(Boolean).join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.goToNext();
          }
        }}
        {...rest}
      >
        {children ?? <span className="asapn-pagination-btn-label">Next</span>}
        {icon ?? <ChevronRightIcon />}
      </button>
    );
  },
);

export const PaginationFirst = React.forwardRef<HTMLButtonElement, PaginationNavButtonProps>(
  function PaginationFirst(
    { icon, ariaLabel = "Go to first page", disabled, onClick, className, children, ...rest },
    ref,
  ) {
    const ctx = usePaginationContext();
    const isDisabled = Boolean(disabled || !ctx.canPrevious);

    return (
      <button
        ref={ref}
        type="button"
        aria-label={rest["aria-label"] ?? ariaLabel}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        className={["asapn-pagination-btn", className ?? ""].filter(Boolean).join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.goToFirst();
          }
        }}
        {...rest}
      >
        {icon ?? <ChevronsLeftIcon />}
        {children}
      </button>
    );
  },
);

export const PaginationLast = React.forwardRef<HTMLButtonElement, PaginationNavButtonProps>(
  function PaginationLast(
    { icon, ariaLabel = "Go to last page", disabled, onClick, className, children, ...rest },
    ref,
  ) {
    const ctx = usePaginationContext();
    const isDisabled = Boolean(disabled || !ctx.canNext);

    return (
      <button
        ref={ref}
        type="button"
        aria-label={rest["aria-label"] ?? ariaLabel}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        className={["asapn-pagination-btn", className ?? ""].filter(Boolean).join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.goToLast();
          }
        }}
        {...rest}
      >
        {children}
        {icon ?? <ChevronsRightIcon />}
      </button>
    );
  },
);

export type PaginationEllipsisProps = React.HTMLAttributes<HTMLSpanElement>;

export const PaginationEllipsis = React.forwardRef<HTMLSpanElement, PaginationEllipsisProps>(
  function PaginationEllipsis({ className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        aria-hidden="true"
        className={["asapn-pagination-ellipsis", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? "…"}
      </span>
    );
  },
);
