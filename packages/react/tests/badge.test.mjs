import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, getBadgeClassName } from "../dist/index.js";

const VARIANTS = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];
const SIZES = ["xs", "sm", "md", "lg"];
const APPEARANCES = ["solid", "soft", "outline"];
const SHAPES = ["rounded", "pill"];

test("renders non-interactive badge as span without tabindex", () => {
  const html = renderToStaticMarkup(React.createElement(Badge, null, "Beta"));
  assert.match(html, /^<span /);
  assert.match(html, /class="asapn-badge asapn-badge-soft asapn-badge-neutral asapn-badge-md asapn-badge-pill"/);
  assert.doesNotMatch(html, /tabindex=/);
  assert.doesNotMatch(html, /asapn-badge-interactive/);
  assert.match(html, />Beta</);
});

test("supports all 7 variants, 4 sizes, 3 appearances, and 2 shapes", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(React.createElement(Badge, { variant }, variant));
    assert.match(html, new RegExp(`asapn-badge-${variant}`));
  }
  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Badge, { size }, size));
    assert.match(html, new RegExp(`asapn-badge-${size}`));
  }
  for (const appearance of APPEARANCES) {
    const html = renderToStaticMarkup(React.createElement(Badge, { appearance }, appearance));
    assert.match(html, new RegExp(`asapn-badge-${appearance}`));
  }
  for (const shape of SHAPES) {
    const html = renderToStaticMarkup(React.createElement(Badge, { shape }, shape));
    assert.match(html, new RegExp(`asapn-badge-${shape}`));
  }
});

test("supports dot indicator, leading/trailing icons, and interactive button mode", () => {
  const interactiveHtml = renderToStaticMarkup(
    React.createElement(
      Badge,
      {
        interactive: true,
        dot: true,
        leftIcon: React.createElement("span", null, "L"),
        rightIcon: React.createElement("span", null, "R"),
      },
      "Filter",
    ),
  );
  assert.match(interactiveHtml, /^<button type="button"/);
  assert.match(interactiveHtml, /asapn-badge-interactive/);
  assert.match(interactiveHtml, /class="asapn-badge-dot"/);
  assert.equal((interactiveHtml.match(/asapn-badge-icon/g) ?? []).length, 2);
});

test("renders accessible dismiss button when dismissible is true", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Badge,
      {
        dismissible: true,
        dismissLabel: "Remove tag",
        onDismiss: () => {},
      },
      "Tag",
    ),
  );
  assert.match(html, /^<span /);
  assert.match(html, /<button type="button" class="asapn-badge-close" aria-label="Remove tag"/);
});

test("getBadgeClassName builds expected class list", () => {
  assert.equal(
    getBadgeClassName({
      variant: "success",
      appearance: "solid",
      size: "lg",
      shape: "rounded",
      interactive: true,
      className: "custom",
    }),
    "asapn-badge asapn-badge-solid asapn-badge-success asapn-badge-lg asapn-badge-rounded asapn-badge-interactive custom",
  );
});
