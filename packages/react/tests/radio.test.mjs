import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Radio,
  RadioGroup,
  getRadioControlClassName,
  getRadioLabelClassName,
} from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl"];

test("renders radio with unique id, label association, and description", () => {
  const html = renderToStaticMarkup(
    React.createElement(Radio, {
      id: "plan-pro",
      name: "plan",
      value: "pro",
      label: "Pro",
      description: "Best for teams",
      helperText: "Includes priority support",
    }),
  );
  assert.match(html, /<label for="plan-pro"/);
  assert.match(html, /<input[^>]*id="plan-pro"/);
  assert.match(html, /type="radio"/);
  assert.match(html, /name="plan"/);
  assert.match(html, /value="pro"/);
  assert.match(html, /class="asapn-radio"/);
  assert.match(html, /id="plan-pro-description"[^>]*>Best for teams</);
  assert.match(html, /aria-describedby="plan-pro-description plan-pro-message"/);
});

test("supports all 5 radio sizes", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Radio, { size, label: size }),
    );
    assert.match(html, new RegExp(`asapn-radio-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }
});

test("RadioGroup enforces single selection, shared name, orientation, and keyboard grouping", () => {
  const groupHtml = renderToStaticMarkup(
    React.createElement(
      RadioGroup,
      {
        label: "Billing",
        name: "billing",
        defaultValue: "annual",
        orientation: "horizontal",
        size: "lg",
        helperText: "Choose cycle",
      },
      React.createElement(Radio, { value: "monthly", label: "Monthly" }),
      React.createElement(Radio, { value: "annual", label: "Annual" }),
    ),
  );
  assert.match(groupHtml, /<fieldset role="radiogroup"/);
  assert.match(groupHtml, /asapn-radio-group-horizontal/);
  assert.match(groupHtml, /<legend class="asapn-label"[^>]*><span>Billing<\/span><\/legend>/);
  assert.match(groupHtml, /asapn-radio-lg/);
  assert.equal((groupHtml.match(/name="billing"/g) ?? []).length, 2);
  assert.match(groupHtml, /<input[^>]*checked=""[^>]*value="annual"/);
  assert.doesNotMatch(groupHtml, /<input[^>]*checked=""[^>]*value="monthly"/);
});

test("supports disabled, required, and error/invalid states in Radio and RadioGroup", () => {
  const invalidGroupHtml = renderToStaticMarkup(
    React.createElement(
      RadioGroup,
      {
        label: "Region",
        value: "us",
        onChange: () => {},
        disabled: true,
        required: true,
        errorMessage: "Region unavailable",
      },
      React.createElement(Radio, { value: "us", label: "US" }),
    ),
  );
  assert.match(invalidGroupHtml, /<fieldset role="radiogroup"[^>]*disabled=""/);
  assert.match(invalidGroupHtml, /aria-invalid="true"/);
  assert.match(invalidGroupHtml, /aria-required="true"/);
  assert.match(invalidGroupHtml, /role="alert"[^>]*>Region unavailable</);
  assert.match(invalidGroupHtml, /asapn-radio-disabled/);
  assert.match(invalidGroupHtml, /asapn-radio-error/);
  assert.match(invalidGroupHtml, /<input[^>]*checked=""[^>]*value="us"/);
});

test("getRadioControlClassName and getRadioLabelClassName build expected classes", () => {
  assert.equal(getRadioControlClassName({ size: "sm" }), "asapn-radio-control asapn-radio-sm");
  assert.equal(
    getRadioLabelClassName({ disabled: true, invalid: true }),
    "asapn-radio-label asapn-radio-disabled asapn-radio-error",
  );
});
