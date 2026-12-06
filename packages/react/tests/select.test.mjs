import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Select,
  getSelectClassName,
  filterSelectOptions,
  flattenSelectOptions,
  getNextEnabledIndex,
} from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl"];
const STATES = ["default", "error", "success", "warning"];

const SAMPLE_OPTIONS = [
  { value: "react", label: "React" },
  { value: "next", label: "Next.js", disabled: true },
  {
    label: "Packages",
    options: [
      { value: "core", label: "ASAPN Core" },
      { value: "tokens", label: "ASAPN Tokens" },
    ],
  },
];

test("renders combobox trigger with accessible ARIA attributes", () => {
  const html = renderToStaticMarkup(
    React.createElement(Select, {
      id: "framework-select",
      label: "Framework",
      options: SAMPLE_OPTIONS,
      placeholder: "Pick one",
    }),
  );
  assert.match(html, /role="combobox"/);
  assert.match(html, /aria-haspopup="listbox"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /aria-labelledby="framework-select-label"/);
  assert.match(html, /<label id="framework-select-label" for="framework-select"/);
  assert.match(html, />Pick one</);
});

test("supports all 5 select sizes and validation states", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Select, { size, options: SAMPLE_OPTIONS }),
    );
    assert.match(html, new RegExp(`asapn-select-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }

  for (const state of STATES) {
    const html = renderToStaticMarkup(
      React.createElement(Select, { state, options: SAMPLE_OPTIONS, helperText: "Info" }),
    );
    assert.match(html, new RegExp(`data-state="${state}"`));
    if (state !== "default") {
      assert.match(html, new RegExp(`asapn-select-${state}`));
      assert.match(html, new RegExp(`asapn-helper-${state}`));
    }
  }

  const errorHtml = renderToStaticMarkup(
    React.createElement(Select, {
      id: "err-sel",
      options: SAMPLE_OPTIONS,
      errorMessage: "Selection required",
      required: true,
    }),
  );
  assert.match(errorHtml, /aria-invalid="true"/);
  assert.match(errorHtml, /aria-required="true"/);
  assert.match(errorHtml, /role="alert"/);
  assert.match(errorHtml, />Selection required</);
});

test("supports single-select, multi-select tags, clearable, disabled, and custom indicator", () => {
  const singleHtml = renderToStaticMarkup(
    React.createElement(Select, {
      name: "framework",
      options: SAMPLE_OPTIONS,
      defaultValue: "core",
      clearable: true,
      leftIcon: React.createElement("span", null, "L"),
      indicator: React.createElement("span", null, "V"),
    }),
  );
  assert.match(singleHtml, /type="hidden" name="framework" value="core"/);
  assert.match(singleHtml, />ASAPN Core</);
  assert.match(singleHtml, /aria-label="Clear selection"/);
  assert.match(singleHtml, /class="asapn-select-icon"/);
  assert.match(singleHtml, />V</);

  const multiHtml = renderToStaticMarkup(
    React.createElement(Select, {
      multiple: true,
      options: SAMPLE_OPTIONS,
      defaultValue: ["react", "tokens"],
      fullWidth: true,
    }),
  );
  assert.match(multiHtml, /asapn-field-full/);
  assert.match(multiHtml, /aria-label="Remove React"/);
  assert.match(multiHtml, /aria-label="Remove ASAPN Tokens"/);

  const disabledHtml = renderToStaticMarkup(
    React.createElement(Select, {
      options: SAMPLE_OPTIONS,
      disabled: true,
    }),
  );
  assert.match(disabledHtml, /aria-disabled="true"/);
  assert.match(disabledHtml, /tabindex="-1"/);
  assert.match(disabledHtml, /asapn-select-disabled/);
});

test("filterSelectOptions filters flat and grouped options case-insensitively", () => {
  const filtered = filterSelectOptions(SAMPLE_OPTIONS, "asapn");
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].label, "Packages");
  assert.equal(filtered[0].options.length, 2);

  const empty = filterSelectOptions(SAMPLE_OPTIONS, "nonexistent");
  assert.equal(empty.length, 0);
});

test("getNextEnabledIndex skips disabled options for keyboard arrow navigation", () => {
  const flat = flattenSelectOptions(SAMPLE_OPTIONS);
  // flat[0] = react (enabled), flat[1] = next (disabled), flat[2] = core (enabled)
  assert.equal(getNextEnabledIndex(flat, 0, 1), 2);
  assert.equal(getNextEnabledIndex(flat, 2, -1), 0);
  assert.equal(getNextEnabledIndex([{ value: "a", label: "A", disabled: true }], 0, 1), -1);
});

test("getSelectClassName builds expected class list", () => {
  assert.equal(
    getSelectClassName({ size: "lg", state: "error", disabled: true, className: "custom" }),
    "asapn-select-trigger asapn-select-lg asapn-select-error asapn-select-disabled custom",
  );
});
