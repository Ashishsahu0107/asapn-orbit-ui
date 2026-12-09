import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Slider,
  roundToStep,
  valueToPercent,
  applyRangeConstraints,
  getSliderClassName,
} from "../dist/index.js";

test("handles step snapping, decimal precision, percentage mapping, and range constraints", () => {
  assert.equal(roundToStep(0.30000000000000004, 0, 1, 0.1), 0.3);
  assert.equal(roundToStep(150, 0, 100, 5), 100);
  assert.equal(roundToStep(-10, 0, 100, 5), 0);
  assert.equal(roundToStep(23, 0, 100, 5), 25);

  assert.equal(valueToPercent(25, 0, 100), 25);
  assert.equal(valueToPercent(25, 0, 100, true), 75);

  assert.deepEqual(
    applyRangeConstraints([75, 80], 0, {
      min: 0,
      max: 100,
      step: 5,
      minDistance: 10,
      disableThumbCrossing: true,
    }),
    [70, 80],
  );
  assert.deepEqual(
    applyRangeConstraints([10, 90], 0, {
      min: 0,
      max: 100,
      step: 5,
      maxDistance: 50,
    }),
    [40, 90],
  );
});

test("renders accessible single, range, vertical, marked, and tooltip Sliders", () => {
  const singleHtml = renderToStaticMarkup(
    React.createElement(Slider, {
      value: 60,
      min: 0,
      max: 100,
      step: 5,
      label: "Volume",
      showValue: true,
      showTooltip: true,
      formatValue: (v) => `${v}%`,
      marks: [0, 50, 100],
    }),
  );

  assert.match(singleHtml, /role="slider"/);
  assert.match(singleHtml, /aria-valuemin="0"/);
  assert.match(singleHtml, /aria-valuemax="100"/);
  assert.match(singleHtml, /aria-valuenow="60"/);
  assert.match(singleHtml, /aria-valuetext="60%"/);
  assert.match(singleHtml, /class="asapn-slider-tooltip">60%<\/span>/);
  assert.equal((singleHtml.match(/class="asapn-slider-mark"/g) ?? []).length, 3);

  const rangeHtml = renderToStaticMarkup(
    React.createElement(Slider, {
      value: [20, 80],
      min: 0,
      max: 100,
      thumbLabels: ["Min price", "Max price"],
    }),
  );
  assert.equal((rangeHtml.match(/role="slider"/g) ?? []).length, 2);
  assert.match(rangeHtml, /aria-label="Min price"/);
  assert.match(rangeHtml, /aria-label="Max price"/);

  const verticalDisabled = renderToStaticMarkup(
    React.createElement(Slider, {
      defaultValue: 40,
      orientation: "vertical",
      disabled: true,
      readOnly: true,
    }),
  );
  assert.match(verticalDisabled, /aria-orientation="vertical"/);
  assert.match(verticalDisabled, /aria-disabled="true"/);
  assert.match(verticalDisabled, /aria-readonly="true"/);

  assert.equal(
    getSliderClassName({ variant: "filled", size: "lg", color: "success", orientation: "vertical" }),
    "asapn-slider asapn-slider-filled asapn-slider-lg asapn-slider-success asapn-slider-vertical",
  );
});
