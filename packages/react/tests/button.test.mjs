import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, getButtonClassName } from "../dist/index.js";

const VARIANTS = ["primary", "secondary", "outline", "ghost", "link", "danger", "success"];
const SIZES = ["xs", "sm", "md", "lg", "xl"];

test("renders default primary md button with type='button'", () => {
  const html = renderToStaticMarkup(React.createElement(Button, null, "Save"));
  assert.match(html, /type="button"/);
  assert.match(html, /class="asapn-btn asapn-btn-primary asapn-btn-md"/);
  assert.match(html, /data-variant="primary"/);
  assert.match(html, /data-size="md"/);
  assert.match(html, />Save</);
});

test("supports all 7 button variants", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(Button, { variant }, variant),
    );
    assert.match(html, new RegExp(`asapn-btn-${variant}`));
    assert.match(html, new RegExp(`data-variant="${variant}"`));
  }
});

test("supports all 5 button sizes", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Button, { size }, size),
    );
    assert.match(html, new RegExp(`asapn-btn-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }
});

test("applies disabled state and accessibility attributes", () => {
  const html = renderToStaticMarkup(
    React.createElement(Button, { disabled: true }, "Disabled"),
  );
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /asapn-btn-disabled/);
});

test("applies loading state, spinner, aria-busy, and loadingText", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Button,
      {
        loading: true,
        loadingText: "Saving...",
        leftIcon: React.createElement("span", null, "L"),
        rightIcon: React.createElement("span", null, "R"),
      },
      "Save",
    ),
  );
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /data-loading="true"/);
  assert.match(html, /asapn-btn-loading/);
  assert.match(html, /class="asapn-btn-spinner"/);
  assert.match(html, />Saving\.\.\.</);
  assert.doesNotMatch(html, /class="asapn-btn-icon"/);
});

test("supports fullWidth, leading/trailing icons, custom className, and submit type", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Button,
      {
        type: "submit",
        fullWidth: true,
        className: "custom-hook",
        leftIcon: React.createElement("span", null, "+"),
        rightIcon: React.createElement("span", null, "->"),
      },
      "Create",
    ),
  );
  assert.match(html, /type="submit"/);
  assert.match(html, /asapn-btn-full/);
  assert.match(html, /custom-hook/);
  assert.equal((html.match(/asapn-btn-icon/g) ?? []).length, 2);
});

test("getButtonClassName builds expected class list", () => {
  assert.equal(
    getButtonClassName({ variant: "danger", size: "lg", fullWidth: true, disabled: true }),
    "asapn-btn asapn-btn-danger asapn-btn-lg asapn-btn-full asapn-btn-disabled",
  );
});
