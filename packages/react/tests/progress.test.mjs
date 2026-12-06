import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
  CircularProgress,
  SegmentedProgress,
  clampProgressValue,
  calculateProgressPercentage,
  getProgressClassName,
} from "../dist/index.js";

const VARIANTS = ["default", "rounded", "striped", "animated", "gradient"];
const SIZES = ["sm", "md", "lg"];
const COLORS = ["primary", "success", "warning", "danger", "neutral"];

test("calculates and clamps progress values and percentages safely", () => {
  assert.equal(clampProgressValue(-10, 0, 100), 0);
  assert.equal(clampProgressValue(150, 0, 100), 100);
  assert.equal(clampProgressValue(Number.NaN, 10, 50), 10);

  assert.equal(calculateProgressPercentage(50, 0, 100), 50);
  assert.equal(calculateProgressPercentage(30, 10, 50), 50);
  assert.equal(calculateProgressPercentage(100, 0, 200), 50);
  assert.equal(calculateProgressPercentage(500, 0, 100), 100);
});

test("renders accessible determinate and indeterminate linear Progress", () => {
  const detHtml = renderToStaticMarkup(
    React.createElement(
      Progress,
      { value: 65, max: 100, variant: "rounded", color: "primary" },
      React.createElement(ProgressLabel, null, "Uploading files"),
      React.createElement(ProgressValue, { showValue: true }),
    ),
  );

  assert.match(detHtml, /role="progressbar"/);
  assert.match(detHtml, /aria-valuemin="0"/);
  assert.match(detHtml, /aria-valuemax="100"/);
  assert.match(detHtml, /aria-valuenow="65"/);
  assert.match(detHtml, /aria-labelledby=/);
  assert.match(detHtml, /Uploading files/);
  assert.match(detHtml, /65%/);
  assert.match(detHtml, /width:\s*65%/);

  const indHtml = renderToStaticMarkup(
    React.createElement(Progress, {
      indeterminate: true,
      label: "Processing your request",
    }),
  );

  assert.match(indHtml, /role="progressbar"/);
  assert.match(indHtml, /data-state="indeterminate"/);
  assert.doesNotMatch(indHtml, /aria-valuenow=/);
  assert.match(indHtml, /asapn-progress-indeterminate/);
});

test("supports all variants, sizes, colors, custom formatters, and class helpers", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(React.createElement(Progress, { value: 40, variant }));
    assert.match(html, new RegExp(`asapn-progress-${variant}`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Progress, { value: 40, size }));
    assert.match(html, new RegExp(`asapn-progress-${size}`));
  }

  for (const color of COLORS) {
    const html = renderToStaticMarkup(React.createElement(Progress, { value: 40, color }));
    assert.match(html, new RegExp(`asapn-progress-${color}`));
  }

  const customHtml = renderToStaticMarkup(
    React.createElement(Progress, {
      value: 3,
      min: 0,
      max: 5,
      showValue: true,
      label: "Steps",
      formatValue: (val, _pct, _min, mx) => `${val}/${mx}`,
    }),
  );
  assert.match(customHtml, />3\/5</);
  assert.match(customHtml, /width:\s*60%/);

  assert.equal(
    getProgressClassName({
      variant: "striped",
      size: "lg",
      color: "success",
      animated: true,
    }),
    "asapn-progress asapn-progress-striped asapn-progress-lg asapn-progress-success asapn-progress-animated",
  );
});

test("renders CircularProgress and SegmentedProgress with accessible semantics", () => {
  const circHtml = renderToStaticMarkup(
    React.createElement(CircularProgress, {
      value: 75,
      size: "lg",
      showValue: true,
      color: "success",
      strokeWidth: 6,
      ariaLabel: "Completion",
    }),
  );
  assert.match(circHtml, /class="asapn-progress asapn-progress-circular asapn-progress-lg asapn-progress-success"/);
  assert.match(circHtml, /role="progressbar"/);
  assert.match(circHtml, /aria-valuenow="75"/);
  assert.match(circHtml, />75%</);

  const circIndHtml = renderToStaticMarkup(
    React.createElement(CircularProgress, { indeterminate: true, ariaLabel: "Loading" }),
  );
  assert.doesNotMatch(circIndHtml, /aria-valuenow=/);
  assert.match(circIndHtml, /asapn-progress-circular-indeterminate/);

  const segHtml = renderToStaticMarkup(
    React.createElement(SegmentedProgress, {
      label: "Storage",
      showValue: true,
      showLegend: true,
      segments: [
        { value: 80, label: "Docs", color: "primary" },
        { value: 40, label: "Media", color: "warning" },
      ],
    }),
  );
  assert.match(segHtml, /role="progressbar"/);
  assert.match(segHtml, /aria-valuenow="60"/);
  assert.match(segHtml, /asapn-progress-segment-fill-primary/);
  assert.match(segHtml, /asapn-progress-segment-fill-warning/);
  assert.match(segHtml, /Docs/);
  assert.match(segHtml, /Media/);
});
