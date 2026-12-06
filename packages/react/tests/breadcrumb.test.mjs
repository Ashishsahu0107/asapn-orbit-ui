import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  collapseBreadcrumbItems,
  getBreadcrumbClassName,
} from "../dist/index.js";

const VARIANTS = ["default", "minimal", "pill", "contained", "icon"];
const SIZES = ["sm", "md", "lg"];

test("renders accessible compound breadcrumb with nav, ordered list, separators, and current page", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Breadcrumb,
      { ariaLabel: "Main navigation" },
      React.createElement(
        BreadcrumbList,
        null,
        React.createElement(
          BreadcrumbItem,
          null,
          React.createElement(BreadcrumbLink, { href: "/" }, "Home"),
        ),
        React.createElement(BreadcrumbSeparator, null),
        React.createElement(
          BreadcrumbItem,
          null,
          React.createElement(BreadcrumbLink, { href: "/components" }, "Components"),
        ),
        React.createElement(BreadcrumbSeparator, null),
        React.createElement(
          BreadcrumbItem,
          null,
          React.createElement(BreadcrumbPage, null, "Breadcrumb"),
        ),
      ),
    ),
  );

  assert.match(html, /<nav[^>]*aria-label="Main navigation"/);
  assert.match(html, /class="asapn-breadcrumb asapn-breadcrumb-default asapn-breadcrumb-md"/);
  assert.match(html, /<ol class="asapn-breadcrumb-list">/);
  assert.match(html, /<a[^>]*href="\/"[^>]*class="asapn-breadcrumb-link"[^>]*>.*Home/);
  assert.match(html, /role="presentation"[^>]*aria-hidden="true"[^>]*class="asapn-breadcrumb-separator"/);
  assert.match(html, /aria-current="page"[^>]*class="asapn-breadcrumb-page"[^>]*>.*Breadcrumb/);
});

test("supports all 5 variants, 3 sizes, compact, and truncate modifiers", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(Breadcrumb, {
        variant,
        items: [{ label: "Home", href: "/" }, { label: "Current" }],
      }),
    );
    assert.match(html, new RegExp(`asapn-breadcrumb-${variant}`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Breadcrumb, {
        size,
        items: [{ label: "Home", href: "/" }, { label: "Current" }],
      }),
    );
    assert.match(html, new RegExp(`asapn-breadcrumb-${size}`));
  }

  const cls = getBreadcrumbClassName({
    variant: "pill",
    size: "lg",
    compact: true,
    truncate: true,
  });
  assert.equal(
    cls,
    "asapn-breadcrumb asapn-breadcrumb-pill asapn-breadcrumb-lg asapn-breadcrumb-compact asapn-breadcrumb-truncate",
  );
});

test("supports custom separators, home icon, non-clickable and disabled links", () => {
  const slashHtml = renderToStaticMarkup(
    React.createElement(Breadcrumb, {
      separator: "slash",
      showHomeIcon: true,
      items: [
        { label: "Home", href: "/" },
        { label: "Locked", disabled: true, href: "/locked" },
        { label: "Static" },
        { label: "Current" },
      ],
    }),
  );

  assert.match(slashHtml, /class="asapn-breadcrumb-separator">\/<\/li>/);
  assert.match(slashHtml, /class="asapn-breadcrumb-icon-slot"/);
  assert.match(slashHtml, /aria-disabled="true"[^>]*tabindex="-1"[^>]*>.*Locked/);
  assert.match(slashHtml, /aria-disabled="true"[^>]*>.*Static/);
  assert.match(slashHtml, /aria-current="page"[^>]*>.*Current/);

  const customSepHtml = renderToStaticMarkup(
    React.createElement(Breadcrumb, {
      separator: React.createElement("span", { "data-testid": "sep" }, ">>"),
      items: [{ label: "A", href: "/a" }, { label: "B" }],
    }),
  );
  assert.match(customSepHtml, /data-testid="sep">&gt;&gt;<\/span>/);
});

test("collapses middle items into accessible ellipsis control when maxItems is exceeded", () => {
  const items = [
    { label: "Home", href: "/" },
    { label: "Workspace", href: "/workspace" },
    { label: "Design", href: "/design" },
    { label: "Components", href: "/components" },
    { label: "Breadcrumb" },
  ];

  const collapsed = collapseBreadcrumbItems(items, 3, true);
  assert.equal(collapsed.isCollapsed, true);
  assert.equal(collapsed.leading.length, 1);
  assert.equal(collapsed.collapsed.length, 2);
  assert.equal(collapsed.trailing.length, 2);

  const html = renderToStaticMarkup(
    React.createElement(Breadcrumb, {
      items,
      maxItems: 3,
    }),
  );
  assert.match(html, /class="asapn-breadcrumb-ellipsis-btn"/);
  assert.match(html, /aria-label="Show collapsed breadcrumb items"/);
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /Components/);
  assert.match(html, /Breadcrumb/);
  assert.doesNotMatch(html, />Workspace</);

  const standaloneEllipsis = renderToStaticMarkup(
    React.createElement(BreadcrumbEllipsis, {
      collapsedItems: [{ label: "Middle", href: "/middle" }],
      ariaLabel: "More pages",
    }),
  );
  assert.match(standaloneEllipsis, /aria-label="More pages"/);
});
