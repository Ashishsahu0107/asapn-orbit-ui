import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationFirst,
  PaginationLast,
  PaginationEllipsis,
  clampPage,
  getPaginationRange,
  getPaginationItemRange,
  getPaginationClassName,
} from "../dist/index.js";

const VARIANTS = ["default", "minimal", "outlined", "filled", "rounded", "compact"];
const SIZES = ["sm", "md", "lg"];

test("computes page ranges, ellipses, clamping, and item ranges accurately", () => {
  assert.equal(clampPage(-5, 10), 1);
  assert.equal(clampPage(99, 10), 10);
  assert.equal(clampPage(Number.NaN, 10), 1);

  assert.deepEqual(getPaginationRange({ page: 1, totalPages: 5 }), [1, 2, 3, 4, 5]);
  assert.deepEqual(getPaginationRange({ page: 1, totalPages: 20, siblingCount: 1, boundaryCount: 1 }), [
    1,
    2,
    3,
    4,
    5,
    "ellipsis-end",
    20,
  ]);
  assert.deepEqual(
    getPaginationRange({ page: 10, totalPages: 20, siblingCount: 1, boundaryCount: 1 }),
    [1, "ellipsis-start", 9, 10, 11, "ellipsis-end", 20],
  );

  assert.deepEqual(getPaginationItemRange({ page: 2, pageSize: 10, totalItems: 45 }), {
    start: 11,
    end: 20,
    total: 45,
  });
  assert.deepEqual(getPaginationItemRange({ page: 5, pageSize: 10, totalItems: 45 }), {
    start: 41,
    end: 45,
    total: 45,
  });
  assert.deepEqual(getPaginationItemRange({ page: 1, pageSize: 10, totalItems: 0 }), {
    start: 0,
    end: 0,
    total: 0,
  });
});

test("renders accessible pagination with boundary disabled states and aria-current", () => {
  const firstPageHtml = renderToStaticMarkup(
    React.createElement(Pagination, {
      page: 1,
      totalPages: 10,
      showFirstLast: true,
      onPageChange: () => {},
    }),
  );

  assert.match(firstPageHtml, /<nav[^>]*aria-label="Pagination"/);
  assert.match(firstPageHtml, /aria-live="polite"[^>]*>Page 1 of 10</);
  assert.match(firstPageHtml, /aria-label="Go to first page"[^>]*disabled=""/);
  assert.match(firstPageHtml, /aria-label="Go to previous page"[^>]*disabled=""/);
  assert.match(firstPageHtml, /aria-current="page"[^>]*aria-label="Page 1"/);
  assert.match(firstPageHtml, /aria-hidden="true"[^>]*class="asapn-pagination-ellipsis"/);

  const lastPageHtml = renderToStaticMarkup(
    React.createElement(Pagination, {
      page: 10,
      totalPages: 10,
      showFirstLast: true,
      onPageChange: () => {},
    }),
  );
  assert.match(lastPageHtml, /aria-label="Go to next page"[^>]*disabled=""/);
  assert.match(lastPageHtml, /aria-label="Go to last page"[^>]*disabled=""/);
  assert.match(lastPageHtml, /aria-current="page"[^>]*aria-label="Page 10"/);
});

test("supports all 6 variants, 3 sizes, page-size selector, item range, loading, and disabled", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(Pagination, { variant, totalPages: 5, defaultPage: 2 }),
    );
    assert.match(html, new RegExp(`asapn-pagination-${variant}`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Pagination, { size, totalPages: 5, defaultPage: 2 }),
    );
    assert.match(html, new RegExp(`asapn-pagination-${size}`));
  }

  const metaHtml = renderToStaticMarkup(
    React.createElement(Pagination, {
      page: 2,
      pageSize: 20,
      totalItems: 95,
      showPageSize: true,
      showItemRange: true,
      showPageInput: true,
      loading: true,
    }),
  );

  assert.match(metaHtml, /aria-busy="true"/);
  assert.match(metaHtml, /asapn-pagination-loading/);
  assert.match(metaHtml, /21–40 of 95/);
  assert.match(metaHtml, /aria-label="Items per page"/);
  assert.match(metaHtml, /aria-label="Go to page"/);

  assert.equal(
    getPaginationClassName({ variant: "rounded", size: "lg", align: "center", loading: true }),
    "asapn-pagination asapn-pagination-rounded asapn-pagination-lg asapn-pagination-align-center asapn-pagination-loading",
  );
});

test("supports compound Pagination subcomponents", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Pagination,
      { page: 4, totalPages: 12, variant: "outlined" },
      React.createElement(
        PaginationContent,
        null,
        React.createElement(PaginationItem, null, React.createElement(PaginationFirst, null)),
        React.createElement(PaginationItem, null, React.createElement(PaginationPrevious, null)),
        React.createElement(PaginationItem, null, React.createElement(PaginationLink, { page: 1 })),
        React.createElement(PaginationItem, null, React.createElement(PaginationEllipsis, null)),
        React.createElement(PaginationItem, null, React.createElement(PaginationLink, { page: 4 })),
        React.createElement(PaginationItem, null, React.createElement(PaginationNext, null)),
        React.createElement(PaginationItem, null, React.createElement(PaginationLast, null)),
      ),
    ),
  );

  assert.match(html, /class="asapn-pagination-content"/);
  assert.match(html, /aria-current="page"[^>]*aria-label="Page 4"/);
  assert.match(html, /aria-label="Go to first page"/);
  assert.match(html, /aria-label="Go to last page"/);
});
