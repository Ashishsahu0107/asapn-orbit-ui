import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Spinner,
  Loader,
  InlineLoader,
  LoadingOverlay,
  PageLoader,
  ButtonLoader,
  useLoading,
  getSpinnerClassName,
} from "../dist/index.js";

const VARIANTS = ["circular", "dots", "pulse", "ring", "bars", "dual-ring", "orbit", "custom"];
const SIZES = ["sm", "md", "lg", "xl"];
const COLORS = ["primary", "secondary", "success", "warning", "danger", "neutral"];
const SPEEDS = ["slow", "normal", "fast"];

test("renders accessible Spinner with role='status', aria-live, decorative graphic, and label", () => {
  const labeledHtml = renderToStaticMarkup(
    React.createElement(Spinner, {
      variant: "circular",
      size: "lg",
      color: "primary",
      thickness: 4,
      label: "Loading...",
    }),
  );
  assert.match(labeledHtml, /role="status"/);
  assert.match(labeledHtml, /aria-live="polite"/);
  assert.match(labeledHtml, /aria-hidden="true"/);
  assert.match(labeledHtml, /--_sp-thickness:\s*4px/);
  assert.match(labeledHtml, /class="asapn-spinner-label">Loading\.\.\.<\/span>/);

  const unlabeledHtml = renderToStaticMarkup(
    React.createElement(Spinner, { ariaLabel: "Fetching items" }),
  );
  assert.match(unlabeledHtml, /aria-label="Fetching items"/);
});

test("supports all 8 variants, 4 sizes, 6 colors, and 3 speeds", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(
        Spinner,
        { variant },
        variant === "custom" ? React.createElement("span", null, "*") : undefined,
      ),
    );
    assert.match(html, new RegExp(`asapn-spinner-${variant}`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Spinner, { size }));
    assert.match(html, new RegExp(`asapn-spinner-${size}`));
  }

  for (const color of COLORS) {
    const html = renderToStaticMarkup(React.createElement(Spinner, { color }));
    assert.match(html, new RegExp(`asapn-spinner-${color}`));
  }

  for (const speed of SPEEDS) {
    const html = renderToStaticMarkup(React.createElement(Spinner, { speed }));
    assert.match(html, new RegExp(`asapn-spinner-speed-${speed}`));
  }

  assert.equal(
    getSpinnerClassName({ variant: "dots", size: "xl", color: "success", speed: "fast" }),
    "asapn-spinner asapn-spinner-dots asapn-spinner-xl asapn-spinner-success asapn-spinner-speed-fast",
  );
});

test("renders Loader, InlineLoader, LoadingOverlay, PageLoader, and ButtonLoader with visibility and delay", () => {
  const hiddenLoader = renderToStaticMarkup(React.createElement(Loader, { visible: false }));
  assert.equal(hiddenLoader, "");

  const delayedLoader = renderToStaticMarkup(
    React.createElement(Loader, { visible: true, delay: 200 }),
  );
  assert.equal(delayedLoader, "");

  const inlineHtml = renderToStaticMarkup(
    React.createElement(InlineLoader, { label: "Syncing" }),
  );
  assert.match(inlineHtml, /asapn-loader-inline/);
  assert.match(inlineHtml, /Syncing/);

  const overlayHtml = renderToStaticMarkup(
    React.createElement(
      LoadingOverlay,
      { visible: true, label: "Loading your data...", backdrop: true, backdropOpacity: 0.5 },
      React.createElement("div", null, "Body"),
    ),
  );
  assert.match(overlayHtml, /aria-busy="true"/);
  assert.match(overlayHtml, /asapn-loader-overlay asapn-loader-backdrop/);
  assert.match(overlayHtml, /rgba\(13, 14, 20, 0\.5\)/);
  assert.match(overlayHtml, /Loading your data\.\.\./);

  const pageHtml = renderToStaticMarkup(
    React.createElement(PageLoader, { visible: true, label: "Booting..." }),
  );
  assert.match(pageHtml, /asapn-loader-page/);
  assert.match(pageHtml, /aria-busy="true"/);
  assert.match(pageHtml, /Booting\.\.\./);

  const btnLoadingHtml = renderToStaticMarkup(
    React.createElement(
      ButtonLoader,
      { loading: true, loadingText: "Submitting..." },
      "Submit",
    ),
  );
  assert.match(btnLoadingHtml, /disabled=""/);
  assert.match(btnLoadingHtml, /aria-busy="true"/);
  assert.match(btnLoadingHtml, /Submitting\.\.\./);
  assert.equal(typeof useLoading, "function");
});
