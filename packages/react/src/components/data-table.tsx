"use client";

import * as React from "react";
import { Checkbox } from "./checkbox.js";
import { Input } from "./input.js";
import { Pagination } from "./pagination.js";
import { Skeleton } from "./skeleton.js";

export type DataTableVariant =
  | "default"
  | "striped"
  | "bordered"
  | "minimal"
  | "compact"
  | "card"
  | "expandable"
  | "responsive";

export type DataTableDensity = "compact" | "comfortable" | "spacious";
export type DataTableSize = "sm" | "md" | "lg";
export type DataTableAlign = "left" | "center" | "right";
export type DataTableSortDirection = "asc" | "desc";
export type DataTableFilterType = "text" | "number" | "date" | "select" | "boolean";

export interface DataTableSortState {
  id: string;
  desc: boolean;
}

export interface DataTableColumnFilter {
  id: string;
  value: unknown;
}

export interface DataTablePaginationState {
  page: number;
  pageSize: number;
}

export interface DataTableColumn<T = Record<string, unknown>> {
  id: string;
  header: React.ReactNode;
  accessorKey?: keyof T;
  accessorFn?: (row: T) => unknown;
  cell?: (context: { row: T; value: unknown; rowIndex: number }) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: DataTableFilterType;
  filterOptions?: Array<{ label: string; value: string }>;
  hideable?: boolean;
  resizable?: boolean;
  width?: number | string;
  minWidth?: number | string;
  align?: DataTableAlign;
  sortFn?: (a: T, b: T) => number;
  filterFn?: (row: T, filterValue: unknown) => boolean;
}

export function getDataTableClassName({
  variant = "default",
  density = "comfortable",
  size = "md",
  stickyHeader = false,
  stickyFirstColumn = false,
  className,
}: {
  variant?: DataTableVariant;
  density?: DataTableDensity;
  size?: DataTableSize;
  stickyHeader?: boolean;
  stickyFirstColumn?: boolean;
  className?: string;
} = {}): string {
  return [
    "asapn-dt-wrap",
    `asapn-dt-variant-${variant}`,
    `asapn-dt-density-${density}`,
    `asapn-dt-${size}`,
    stickyHeader ? "asapn-dt-sticky-header" : "",
    stickyFirstColumn ? "asapn-dt-sticky-col" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function getCellValue<T>(row: T, column: DataTableColumn<T>): unknown {
  if (column.accessorFn) return column.accessorFn(row);
  if (column.accessorKey !== undefined) {
    return (row as Record<string, unknown>)[String(column.accessorKey)];
  }
  return (row as Record<string, unknown>)[column.id];
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export function sortDataRows<T>(
  rows: T[],
  columns: DataTableColumn<T>[],
  sorting: DataTableSortState[],
): T[] {
  if (sorting.length === 0) return rows;
  const colMap = new Map(columns.map((c) => [c.id, c]));
  return [...rows].sort((rowA, rowB) => {
    for (const sort of sorting) {
      const col = colMap.get(sort.id);
      if (!col) continue;
      const cmp = col.sortFn
        ? col.sortFn(rowA, rowB)
        : compareValues(getCellValue(rowA, col), getCellValue(rowB, col));
      if (cmp !== 0) return sort.desc ? -cmp : cmp;
    }
    return 0;
  });
}

export function filterDataRows<T>(
  rows: T[],
  columns: DataTableColumn<T>[],
  globalFilter: string,
  columnFilters: DataTableColumnFilter[],
): T[] {
  const query = globalFilter.trim().toLowerCase();
  const activeColFilters = columnFilters.filter(
    (f) => f.value !== undefined && f.value !== null && String(f.value).trim() !== "",
  );

  if (!query && activeColFilters.length === 0) return rows;

  const colMap = new Map(columns.map((c) => [c.id, c]));

  return rows.filter((row) => {
    if (query) {
      const matchesAny = columns.some((col) => {
        const val = getCellValue(row, col);
        return val !== null && val !== undefined && String(val).toLowerCase().includes(query);
      });
      if (!matchesAny) return false;
    }

    for (const filter of activeColFilters) {
      const col = colMap.get(filter.id);
      if (!col) continue;
      if (col.filterFn) {
        if (!col.filterFn(row, filter.value)) return false;
        continue;
      }
      const cellVal = getCellValue(row, col);
      const cellStr = cellVal === null || cellVal === undefined ? "" : String(cellVal).toLowerCase();
      const targetStr = String(filter.value).toLowerCase();
      if (col.filterType === "boolean" || col.filterType === "select") {
        if (cellStr !== targetStr) return false;
      } else if (!cellStr.includes(targetStr)) {
        return false;
      }
    }

    return true;
  });
}

export function paginateDataRows<T>(rows: T[], page: number, pageSize: number): T[] {
  if (pageSize <= 0) return rows;
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

export function serializeRowsToCsv<T>(rows: T[], columns: DataTableColumn<T>[]): string {
  const escapeCsv = (val: unknown) => {
    const str = val === null || val === undefined ? "" : String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const header = columns
    .map((col) => escapeCsv(typeof col.header === "string" ? col.header : col.id))
    .join(",");
  const body = rows.map((row) =>
    columns.map((col) => escapeCsv(getCellValue(row, col))).join(","),
  );
  return [header, ...body].join("\n");
}

export function serializeRowsToJson<T>(rows: T[], columns: DataTableColumn<T>[]): string {
  const mapped = rows.map((row) => {
    const obj: Record<string, unknown> = {};
    for (const col of columns) {
      obj[col.id] = getCellValue(row, col);
    }
    return obj;
  });
  return JSON.stringify(mapped, null, 2);
}

export interface UseDataTableOptions<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  sorting?: DataTableSortState[];
  defaultSorting?: DataTableSortState[];
  onSortingChange?: (sorting: DataTableSortState[]) => void;
  filters?: DataTableColumnFilter[];
  defaultFilters?: DataTableColumnFilter[];
  onFiltersChange?: (filters: DataTableColumnFilter[]) => void;
  globalFilter?: string;
  defaultGlobalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  pagination?: DataTablePaginationState;
  defaultPagination?: DataTablePaginationState;
  onPaginationChange?: (pagination: DataTablePaginationState) => void;
  rowSelection?: Record<string, boolean>;
  defaultRowSelection?: Record<string, boolean>;
  onRowSelectionChange?: (selection: Record<string, boolean>) => void;
  columnVisibility?: Record<string, boolean>;
  defaultColumnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  manualPagination?: boolean;
  enablePagination?: boolean;
  multiSort?: boolean;
  getRowId?: (row: T, index: number) => string;
}

export function useDataTable<T>({
  data,
  columns,
  sorting: controlledSorting,
  defaultSorting = [],
  onSortingChange,
  filters: controlledFilters,
  defaultFilters = [],
  onFiltersChange,
  globalFilter: controlledGlobalFilter,
  defaultGlobalFilter = "",
  onGlobalFilterChange,
  pagination: controlledPagination,
  defaultPagination = { page: 1, pageSize: 10 },
  onPaginationChange,
  rowSelection: controlledSelection,
  defaultRowSelection = {},
  onRowSelectionChange,
  columnVisibility: controlledVisibility,
  defaultColumnVisibility = {},
  onColumnVisibilityChange,
  manualSorting = false,
  manualFiltering = false,
  manualPagination = false,
  enablePagination = false,
  multiSort = false,
  getRowId = (row, idx) => {
    const rec = row as Record<string, unknown>;
    return rec && rec.id !== undefined ? String(rec.id) : String(idx);
  },
}: UseDataTableOptions<T>) {
  const [uncontrolledSorting, setUncontrolledSorting] =
    React.useState<DataTableSortState[]>(defaultSorting);
  const [uncontrolledFilters, setUncontrolledFilters] =
    React.useState<DataTableColumnFilter[]>(defaultFilters);
  const [uncontrolledGlobal, setUncontrolledGlobal] = React.useState(defaultGlobalFilter);
  const [uncontrolledPagination, setUncontrolledPagination] =
    React.useState<DataTablePaginationState>(defaultPagination);
  const [uncontrolledSelection, setUncontrolledSelection] =
    React.useState<Record<string, boolean>>(defaultRowSelection);
  const [uncontrolledVisibility, setUncontrolledVisibility] =
    React.useState<Record<string, boolean>>(defaultColumnVisibility);
  const [expandedRows, setExpandedRows] = React.useState<Record<string, boolean>>({});
  const [columnWidths, setColumnWidths] = React.useState<Record<string, number>>({});

  const sorting = controlledSorting ?? uncontrolledSorting;
  const filters = controlledFilters ?? uncontrolledFilters;
  const globalFilter = controlledGlobalFilter ?? uncontrolledGlobal;
  const pagination = controlledPagination ?? uncontrolledPagination;
  const rowSelection = controlledSelection ?? uncontrolledSelection;
  const columnVisibility = controlledVisibility ?? uncontrolledVisibility;

  const setSorting = React.useCallback(
    (next: DataTableSortState[]) => {
      if (controlledSorting === undefined) setUncontrolledSorting(next);
      onSortingChange?.(next);
    },
    [controlledSorting, onSortingChange],
  );

  const setFilters = React.useCallback(
    (next: DataTableColumnFilter[]) => {
      if (controlledFilters === undefined) setUncontrolledFilters(next);
      onFiltersChange?.(next);
    },
    [controlledFilters, onFiltersChange],
  );

  const setGlobalFilter = React.useCallback(
    (next: string) => {
      if (controlledGlobalFilter === undefined) setUncontrolledGlobal(next);
      onGlobalFilterChange?.(next);
    },
    [controlledGlobalFilter, onGlobalFilterChange],
  );

  const setPagination = React.useCallback(
    (next: DataTablePaginationState) => {
      if (controlledPagination === undefined) setUncontrolledPagination(next);
      onPaginationChange?.(next);
    },
    [controlledPagination, onPaginationChange],
  );

  const setRowSelection = React.useCallback(
    (next: Record<string, boolean>) => {
      if (controlledSelection === undefined) setUncontrolledSelection(next);
      onRowSelectionChange?.(next);
    },
    [controlledSelection, onRowSelectionChange],
  );

  const setColumnVisibility = React.useCallback(
    (next: Record<string, boolean>) => {
      if (controlledVisibility === undefined) setUncontrolledVisibility(next);
      onColumnVisibilityChange?.(next);
    },
    [controlledVisibility, onColumnVisibilityChange],
  );

  const toggleSort = React.useCallback(
    (columnId: string, additive = false) => {
      const existing = sorting.find((s) => s.id === columnId);
      let next: DataTableSortState[];
      if (!existing) {
        const entry = { id: columnId, desc: false };
        next = multiSort && additive ? [...sorting, entry] : [entry];
      } else if (!existing.desc) {
        const updated = { id: columnId, desc: true };
        next =
          multiSort && additive
            ? sorting.map((s) => (s.id === columnId ? updated : s))
            : [updated];
      } else {
        next =
          multiSort && additive ? sorting.filter((s) => s.id !== columnId) : [];
      }
      setSorting(next);
    },
    [multiSort, setSorting, sorting],
  );

  const visibleColumns = React.useMemo(
    () => columns.filter((col) => columnVisibility[col.id] !== false),
    [columns, columnVisibility],
  );

  const filteredRows = React.useMemo(
    () => (manualFiltering ? data : filterDataRows(data, columns, globalFilter, filters)),
    [manualFiltering, data, columns, globalFilter, filters],
  );

  const sortedRows = React.useMemo(
    () => (manualSorting ? filteredRows : sortDataRows(filteredRows, columns, sorting)),
    [manualSorting, filteredRows, columns, sorting],
  );

  const paginatedRows = React.useMemo(
    () =>
      !enablePagination || manualPagination
        ? sortedRows
        : paginateDataRows(sortedRows, pagination.page, pagination.pageSize),
    [enablePagination, manualPagination, sortedRows, pagination.page, pagination.pageSize],
  );

  const toggleRowExpanded = React.useCallback((rowId: string) => {
    setExpandedRows((prev) => ({ ...prev, [rowId]: !prev[rowId] }));
  }, []);

  const toggleRowSelection = React.useCallback(
    (rowId: string, single = false) => {
      if (single) {
        setRowSelection(rowSelection[rowId] ? {} : { [rowId]: true });
        return;
      }
      const next = { ...rowSelection };
      if (next[rowId]) delete next[rowId];
      else next[rowId] = true;
      setRowSelection(next);
    },
    [rowSelection, setRowSelection],
  );

  const toggleAllVisible = React.useCallback(
    (rows: T[]) => {
      const ids = rows.map((r, i) => getRowId(r, i));
      const allSelected = ids.length > 0 && ids.every((id) => Boolean(rowSelection[id]));
      const next = { ...rowSelection };
      if (allSelected) {
        ids.forEach((id) => delete next[id]);
      } else {
        ids.forEach((id) => {
          next[id] = true;
        });
      }
      setRowSelection(next);
    },
    [getRowId, rowSelection, setRowSelection],
  );

  return {
    sorting,
    setSorting,
    toggleSort,
    filters,
    setFilters,
    globalFilter,
    setGlobalFilter,
    pagination,
    setPagination,
    rowSelection,
    setRowSelection,
    toggleRowSelection,
    toggleAllVisible,
    columnVisibility,
    setColumnVisibility,
    expandedRows,
    toggleRowExpanded,
    columnWidths,
    setColumnWidths,
    visibleColumns,
    filteredRows,
    sortedRows,
    paginatedRows,
    getRowId,
  };
}

export const DataTableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={["asapn-dt-thead", className ?? ""].filter(Boolean).join(" ")} {...props} />
));
DataTableHeader.displayName = "DataTableHeader";

export const DataTableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={["asapn-dt-tbody", className ?? ""].filter(Boolean).join(" ")} {...props} />
));
DataTableBody.displayName = "DataTableBody";

export const DataTableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean; disabled?: boolean }
>(({ selected, disabled, className, ...props }, ref) => (
  <tr
    ref={ref}
    data-selected={selected ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    className={["asapn-dt-tr", className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
DataTableRow.displayName = "DataTableRow";

export const DataTableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement> & { align?: DataTableAlign }
>(({ align = "left", className, ...props }, ref) => (
  <th
    ref={ref}
    scope="col"
    className={["asapn-dt-th", `asapn-dt-align-${align}`, className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
DataTableHead.displayName = "DataTableHead";

export const DataTableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement> & { align?: DataTableAlign }
>(({ align = "left", className, ...props }, ref) => (
  <td
    ref={ref}
    className={["asapn-dt-td", `asapn-dt-align-${align}`, className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
DataTableCell.displayName = "DataTableCell";

export const DataTableToolbar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={["asapn-dt-toolbar", className ?? ""].filter(Boolean).join(" ")} {...props} />
));
DataTableToolbar.displayName = "DataTableToolbar";

export const DataTableEmpty = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children = "No matching records found.", ...props }, ref) => (
  <div
    ref={ref}
    role="status"
    className={["asapn-dt-empty", className ?? ""].filter(Boolean).join(" ")}
    {...props}
  >
    {children}
  </div>
));
DataTableEmpty.displayName = "DataTableEmpty";

export function DataTableLoading({
  rows = 5,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <DataTableRow key={rIdx}>
          {Array.from({ length: columns }).map((__, cIdx) => (
            <DataTableCell key={cIdx}>
              <Skeleton variant="text" height={16} />
            </DataTableCell>
          ))}
        </DataTableRow>
      ))}
    </>
  );
}

export function DataTableSort({
  label,
  direction,
  onClick,
}: {
  label: React.ReactNode;
  direction?: DataTableSortDirection | false;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button type="button" className="asapn-dt-sort-btn" onClick={onClick}>
      <span>{label}</span>
      <span aria-hidden="true">
        {direction === "asc" ? "↑" : direction === "desc" ? "↓" : "↕"}
      </span>
    </button>
  );
}

export function DataTableFilter({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel = "Filter table",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <Input
      size="sm"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
    />
  );
}

export function DataTableColumnVisibility<T>({
  columns,
  visibility,
  onChange,
}: {
  columns: DataTableColumn<T>[];
  visibility: Record<string, boolean>;
  onChange: (next: Record<string, boolean>) => void;
}) {
  const hideable = columns.filter((c) => c.hideable !== false);
  if (hideable.length === 0) return null;
  return (
    <div className="asapn-dt-col-menu" role="group" aria-label="Column visibility">
      {hideable.map((col) => {
        const visible = visibility[col.id] !== false;
        return (
          <button
            key={col.id}
            type="button"
            className="asapn-dt-btn"
            aria-pressed={visible}
            onClick={() => onChange({ ...visibility, [col.id]: !visible })}
          >
            {visible ? "✓ " : ""}
            {typeof col.header === "string" ? col.header : col.id}
          </button>
        );
      })}
    </div>
  );
}

export function DataTableBulkActions({
  selectedCount,
  onClear,
  children,
}: {
  selectedCount: number;
  onClear: () => void;
  children?: React.ReactNode;
}) {
  if (selectedCount === 0) return null;
  return (
    <div className="asapn-dt-bulk-bar" role="region" aria-label="Bulk actions">
      <span>{selectedCount} selected</span>
      <div className="asapn-dt-toolbar-right">
        {children}
        <button type="button" className="asapn-dt-btn" onClick={onClear}>
          Clear selection
        </button>
      </div>
    </div>
  );
}

export function DataTableRowActions({ children }: { children: React.ReactNode }) {
  return <div className="asapn-dt-toolbar-right">{children}</div>;
}

export function DataTableExpandedContent({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}

export function DataTablePagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}) {
  return (
    <Pagination
      page={page}
      totalPages={Math.max(1, totalPages)}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      showFirstLast
      showPageSize={Boolean(onPageSizeChange)}
      size="sm"
    />
  );
}

export interface DataTableProps<T>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  data: T[];
  columns: DataTableColumn<T>[];
  variant?: DataTableVariant;
  density?: DataTableDensity;
  size?: DataTableSize;
  stickyHeader?: boolean;
  stickyFirstColumn?: boolean;
  fixedLayout?: boolean;
  selectable?: boolean | "single" | "multiple";
  searchable?: boolean;
  pagination?: boolean | DataTablePaginationState;
  defaultPagination?: DataTablePaginationState;
  onPaginationChange?: (pagination: DataTablePaginationState) => void;
  sorting?: DataTableSortState[];
  defaultSorting?: DataTableSortState[];
  onSortingChange?: (sorting: DataTableSortState[]) => void;
  filters?: DataTableColumnFilter[];
  defaultFilters?: DataTableColumnFilter[];
  onFiltersChange?: (filters: DataTableColumnFilter[]) => void;
  globalFilter?: string;
  defaultGlobalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  rowSelection?: Record<string, boolean>;
  defaultRowSelection?: Record<string, boolean>;
  onRowSelectionChange?: (selection: Record<string, boolean>) => void;
  columnVisibility?: Record<string, boolean>;
  defaultColumnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  manualPagination?: boolean;
  pageCount?: number;
  totalRows?: number;
  loading?: boolean;
  error?: React.ReactNode;
  emptyMessage?: React.ReactNode;
  getRowId?: (row: T, index: number) => string;
  isRowDisabled?: (row: T) => boolean;
  renderSubRow?: (row: T) => React.ReactNode;
  renderRowActions?: (row: T) => React.ReactNode;
  bulkActions?: Array<{ id: string; label: string }>;
  onBulkAction?: (actionId: string, rows: T[]) => void;
  onRowClick?: (row: T) => void;
  onExportCsv?: (csv: string) => void;
  onExportJson?: (json: string) => void;
  showColumnVisibility?: boolean;
  caption?: React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  variant = "default",
  density = "comfortable",
  size = "md",
  stickyHeader = false,
  stickyFirstColumn = false,
  fixedLayout = false,
  selectable = false,
  searchable = false,
  pagination: paginationProp = false,
  defaultPagination = { page: 1, pageSize: 10 },
  onPaginationChange,
  sorting: sortingProp,
  defaultSorting,
  onSortingChange,
  filters: filtersProp,
  defaultFilters,
  onFiltersChange,
  globalFilter: globalFilterProp,
  defaultGlobalFilter,
  onGlobalFilterChange,
  rowSelection: rowSelectionProp,
  defaultRowSelection,
  onRowSelectionChange,
  columnVisibility: columnVisibilityProp,
  defaultColumnVisibility,
  onColumnVisibilityChange,
  manualSorting = false,
  manualFiltering = false,
  manualPagination = false,
  pageCount,
  totalRows,
  loading = false,
  error,
  emptyMessage = "No records found.",
  getRowId,
  isRowDisabled,
  renderSubRow,
  renderRowActions,
  bulkActions,
  onBulkAction,
  onRowClick,
  onExportCsv,
  onExportJson,
  showColumnVisibility = false,
  caption,
  className,
  ...props
}: DataTableProps<T>) {
  const enablePagination = Boolean(paginationProp);
  const controlledPagination =
    typeof paginationProp === "object" ? paginationProp : undefined;

  const table = useDataTable({
    data,
    columns,
    sorting: sortingProp,
    defaultSorting,
    onSortingChange,
    filters: filtersProp,
    defaultFilters,
    onFiltersChange,
    globalFilter: globalFilterProp,
    defaultGlobalFilter,
    onGlobalFilterChange,
    pagination: controlledPagination,
    defaultPagination,
    onPaginationChange,
    rowSelection: rowSelectionProp,
    defaultRowSelection,
    onRowSelectionChange,
    columnVisibility: columnVisibilityProp,
    defaultColumnVisibility,
    onColumnVisibilityChange,
    manualSorting,
    manualFiltering,
    manualPagination,
    enablePagination,
    getRowId,
  });

  const rows = table.paginatedRows;
  const effectiveTotalRows = totalRows ?? table.sortedRows.length;
  const effectivePageCount =
    pageCount ?? Math.max(1, Math.ceil(effectiveTotalRows / Math.max(1, table.pagination.pageSize)));

  const visibleRowIds = rows.map((r, i) => table.getRowId(r, i));
  const selectedIds = Object.keys(table.rowSelection).filter((k) => table.rowSelection[k]);
  const allVisibleSelected =
    visibleRowIds.length > 0 && visibleRowIds.every((id) => Boolean(table.rowSelection[id]));
  const someVisibleSelected =
    !allVisibleSelected && visibleRowIds.some((id) => Boolean(table.rowSelection[id]));

  const selectedRowsData = React.useMemo(
    () => data.filter((r, i) => Boolean(table.rowSelection[table.getRowId(r, i)])),
    [data, table],
  );

  const totalColSpan =
    table.visibleColumns.length +
    (selectable ? 1 : 0) +
    (renderSubRow ? 1 : 0) +
    (renderRowActions ? 1 : 0);

  return (
    <div
      className={getDataTableClassName({
        variant,
        density,
        size,
        stickyHeader,
        stickyFirstColumn,
        className,
      })}
      {...props}
    >
      {(searchable || showColumnVisibility || onExportCsv || onExportJson) ? (
        <DataTableToolbar>
          <div className="asapn-dt-toolbar-left">
            {searchable ? (
              <DataTableFilter
                value={table.globalFilter}
                onChange={(val) => {
                  table.setGlobalFilter(val);
                  if (enablePagination) {
                    table.setPagination({ ...table.pagination, page: 1 });
                  }
                }}
              />
            ) : null}
          </div>
          <div className="asapn-dt-toolbar-right">
            {showColumnVisibility ? (
              <DataTableColumnVisibility
                columns={columns}
                visibility={table.columnVisibility}
                onChange={table.setColumnVisibility}
              />
            ) : null}
            {onExportCsv ? (
              <button
                type="button"
                className="asapn-dt-btn"
                onClick={() => onExportCsv(serializeRowsToCsv(table.sortedRows, table.visibleColumns))}
              >
                Export CSV
              </button>
            ) : null}
            {onExportJson ? (
              <button
                type="button"
                className="asapn-dt-btn"
                onClick={() => onExportJson(serializeRowsToJson(table.sortedRows, table.visibleColumns))}
              >
                Export JSON
              </button>
            ) : null}
          </div>
        </DataTableToolbar>
      ) : null}

      {selectable ? (
        <DataTableBulkActions
          selectedCount={selectedIds.length}
          onClear={() => table.setRowSelection({})}
        >
          {bulkActions?.map((act) => (
            <button
              key={act.id}
              type="button"
              className="asapn-dt-btn"
              onClick={() => onBulkAction?.(act.id, selectedRowsData)}
            >
              {act.label}
            </button>
          ))}
        </DataTableBulkActions>
      ) : null}

      <div className="asapn-dt-scroll">
        {error ? (
          <div className="asapn-dt-error-box" role="alert">
            {error}
          </div>
        ) : (
          <table className={["asapn-dt-table", fixedLayout ? "asapn-dt-fixed" : ""].filter(Boolean).join(" ")}>
            {caption ? <caption className="asapn-sr-only">{caption}</caption> : null}
            <DataTableHeader>
              <DataTableRow>
                {renderSubRow ? <DataTableHead aria-label="Expand row" /> : null}
                {selectable ? (
                  <DataTableHead>
                    {selectable !== "single" ? (
                      <Checkbox
                        aria-label="Select all visible rows"
                        checked={allVisibleSelected}
                        indeterminate={someVisibleSelected}
                        onChange={() => table.toggleAllVisible(rows)}
                      />
                    ) : null}
                  </DataTableHead>
                ) : null}
                {table.visibleColumns.map((col) => {
                  const sortEntry = table.sorting.find((s) => s.id === col.id);
                  const ariaSort = col.sortable
                    ? sortEntry
                      ? sortEntry.desc
                        ? "descending"
                        : "ascending"
                      : "none"
                    : undefined;
                  const width = table.columnWidths[col.id] ?? col.width;
                  return (
                    <DataTableHead
                      key={col.id}
                      align={col.align}
                      aria-sort={ariaSort}
                      style={{ width, minWidth: col.minWidth }}
                    >
                      {col.sortable ? (
                        <DataTableSort
                          label={col.header}
                          direction={sortEntry ? (sortEntry.desc ? "desc" : "asc") : false}
                          onClick={(e) => table.toggleSort(col.id, e.shiftKey)}
                        />
                      ) : (
                        col.header
                      )}
                    </DataTableHead>
                  );
                })}
                {renderRowActions ? <DataTableHead align="right">Actions</DataTableHead> : null}
              </DataTableRow>
            </DataTableHeader>

            <DataTableBody>
              {loading ? (
                <DataTableLoading rows={5} columns={Math.max(1, totalColSpan)} />
              ) : rows.length === 0 ? (
                <DataTableRow>
                  <DataTableCell colSpan={Math.max(1, totalColSpan)}>
                    <DataTableEmpty>{emptyMessage}</DataTableEmpty>
                  </DataTableCell>
                </DataTableRow>
              ) : (
                rows.map((row, rowIndex) => {
                  const rowId = table.getRowId(row, rowIndex);
                  const isSelected = Boolean(table.rowSelection[rowId]);
                  const isExpanded = Boolean(table.expandedRows[rowId]);
                  const rowDisabled = isRowDisabled?.(row) ?? false;

                  return (
                    <React.Fragment key={rowId}>
                      <DataTableRow
                        selected={isSelected}
                        disabled={rowDisabled}
                        onClick={onRowClick && !rowDisabled ? () => onRowClick(row) : undefined}
                      >
                        {renderSubRow ? (
                          <DataTableCell>
                            <button
                              type="button"
                              className="asapn-dt-btn"
                              aria-expanded={isExpanded}
                              aria-label={isExpanded ? `Collapse row ${rowId}` : `Expand row ${rowId}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                table.toggleRowExpanded(rowId);
                              }}
                            >
                              {isExpanded ? "−" : "+"}
                            </button>
                          </DataTableCell>
                        ) : null}

                        {selectable ? (
                          <DataTableCell
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Checkbox
                              aria-label={`Select row ${rowId}`}
                              checked={isSelected}
                              disabled={rowDisabled}
                              onChange={() =>
                                table.toggleRowSelection(rowId, selectable === "single")
                              }
                            />
                          </DataTableCell>
                        ) : null}

                        {table.visibleColumns.map((col) => {
                          const val = getCellValue(row, col);
                          return (
                            <DataTableCell key={col.id} align={col.align}>
                              {col.cell
                                ? col.cell({ row, value: val, rowIndex })
                                : val === null || val === undefined
                                  ? ""
                                  : String(val)}
                            </DataTableCell>
                          );
                        })}

                        {renderRowActions ? (
                          <DataTableCell align="right" onClick={(e) => e.stopPropagation()}>
                            <DataTableRowActions>{renderRowActions(row)}</DataTableRowActions>
                          </DataTableCell>
                        ) : null}
                      </DataTableRow>

                      {renderSubRow && isExpanded ? (
                        <DataTableRow className="asapn-dt-expanded-row">
                          <DataTableCell colSpan={totalColSpan}>
                            <DataTableExpandedContent>{renderSubRow(row)}</DataTableExpandedContent>
                          </DataTableCell>
                        </DataTableRow>
                      ) : null}
                    </React.Fragment>
                  );
                })
              )}
            </DataTableBody>
          </table>
        )}
      </div>

      {enablePagination && !error ? (
        <div className="asapn-dt-footer">
          <span aria-live="polite">
            Total rows: {effectiveTotalRows}
          </span>
          <DataTablePagination
            page={table.pagination.page}
            totalPages={effectivePageCount}
            totalItems={effectiveTotalRows}
            pageSize={table.pagination.pageSize}
            onPageChange={(nextPage) =>
              table.setPagination({ ...table.pagination, page: nextPage })
            }
            onPageSizeChange={(nextSize) =>
              table.setPagination({ page: 1, pageSize: nextSize })
            }
          />
        </div>
      ) : null}
    </div>
  );
}
