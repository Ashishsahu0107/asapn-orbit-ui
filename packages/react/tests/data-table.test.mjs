import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  DataTable,
  getDataTableClassName,
  sortDataRows,
  filterDataRows,
  paginateDataRows,
  serializeRowsToCsv,
  serializeRowsToJson
} from "../dist/index.js";

const sampleRows = [
  { id: "1", name: "Charlie", role: "Admin", score: 20, active: true },
  { id: "2", name: "Alice", role: "User", score: 50, active: false },
  { id: "3", name: "Bob", role: "User", score: 30, active: true }
];

const sampleCols = [
  { id: "name", header: "Name", accessorKey: "name", sortable: true },
  { id: "role", header: "Role", accessorKey: "role", sortable: true, filterType: "select" },
  { id: "score", header: "Score", accessorKey: "score", sortable: true, align: "right" },
  { id: "active", header: "Active", accessorKey: "active", filterType: "boolean" }
];

test("DataTable class helper, sorting, filtering, pagination, and export utilities work accurately", () => {
  assert.equal(
    getDataTableClassName({
      variant: "striped",
      density: "compact",
      size: "sm",
      stickyHeader: true,
      stickyFirstColumn: true
    }),
    "asapn-dt-wrap asapn-dt-variant-striped asapn-dt-density-compact asapn-dt-sm asapn-dt-sticky-header asapn-dt-sticky-col"
  );

  // Multi-column sort: role asc, then score desc
  const sorted = sortDataRows(sampleRows, sampleCols, [
    { id: "role", desc: false },
    { id: "score", desc: true }
  ]);
  assert.deepEqual(
    sorted.map((r) => r.id),
    ["1", "2", "3"]
  );

  // Global search (case-insensitive)
  assert.deepEqual(
    filterDataRows(sampleRows, sampleCols, "alice", []).map((r) => r.id),
    ["2"]
  );

  // Column filters (select + boolean)
  assert.deepEqual(
    filterDataRows(sampleRows, sampleCols, "", [
      { id: "role", value: "User" },
      { id: "active", value: "true" }
    ]).map((r) => r.id),
    ["3"]
  );

  // Pagination
  assert.deepEqual(
    paginateDataRows(sampleRows, 2, 2).map((r) => r.id),
    ["3"]
  );

  // CSV & JSON exports
  const csv = serializeRowsToCsv(sampleRows.slice(0, 1), sampleCols.slice(0, 2));
  assert.equal(csv, "Name,Role\nCharlie,Admin");
  const json = JSON.parse(serializeRowsToJson(sampleRows.slice(0, 1), sampleCols.slice(0, 2)));
  assert.deepEqual(json, [{ name: "Charlie", role: "Admin" }]);
});

test("DataTable renders accessible table, sorting, selection, bulk actions, expandable rows, and pagination", () => {
  const html = renderToStaticMarkup(
    React.createElement(DataTable, {
      data: sampleRows,
      columns: sampleCols,
      variant: "bordered",
      density: "spacious",
      selectable: true,
      searchable: true,
      showColumnVisibility: true,
      pagination: true,
      defaultPagination: { page: 1, pageSize: 2 },
      defaultSorting: [{ id: "name", desc: false }],
      defaultRowSelection: { "2": true },
      bulkActions: [{ id: "delete", label: "Delete selected" }],
      renderSubRow: (row) => React.createElement("span", null, `Details for ${row.name}`)
    })
  );

  assert.match(html, /asapn-dt-variant-bordered/);
  assert.match(html, /asapn-dt-density-spacious/);
  assert.match(html, /aria-sort="ascending"/);
  assert.match(html, /aria-label="Select all visible rows"/);
  assert.match(html, /1 selected/);
  assert.match(html, /Delete selected/);
  assert.match(html, /aria-label="Column visibility"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /Total rows: 3/);
});

test("DataTable renders loading skeletons, empty state, error state, and server-side pagination", () => {
  const loadingHtml = renderToStaticMarkup(
    React.createElement(DataTable, {
      data: [],
      columns: sampleCols,
      loading: true
    })
  );
  assert.match(loadingHtml, /asapn-skeleton/);

  const emptyHtml = renderToStaticMarkup(
    React.createElement(DataTable, {
      data: [],
      columns: sampleCols,
      emptyMessage: "Nothing here"
    })
  );
  assert.match(emptyHtml, /role="status"[^>]*>Nothing here</);

  const errorHtml = renderToStaticMarkup(
    React.createElement(DataTable, {
      data: [],
      columns: sampleCols,
      error: "Failed to load rows"
    })
  );
  assert.match(errorHtml, /role="alert">Failed to load rows</);

  const serverHtml = renderToStaticMarkup(
    React.createElement(DataTable, {
      data: sampleRows.slice(0, 2),
      columns: sampleCols,
      manualPagination: true,
      pageCount: 5,
      totalRows: 50,
      pagination: { page: 2, pageSize: 10 }
    })
  );
  assert.match(serverHtml, /Total rows: 50/);
});
