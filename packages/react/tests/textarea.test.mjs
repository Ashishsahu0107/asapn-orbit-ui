import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Textarea, getTextareaClassName } from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl"];
const STATES = ["default", "error", "success", "warning"];

test("renders default md textarea with asapn-textarea classes", () => {
  const html = renderToStaticMarkup(
    React.createElement(Textarea, { id: "bio", placeholder: "Write bio" }),
  );
  assert.match(html, /<textarea[^>]*id="bio"/);
  assert.match(html, /rows="4"/);
  assert.match(
    html,
    /class="asapn-textarea asapn-textarea-md asapn-textarea-resize-vertical"/,
  );
  assert.match(html, /placeholder="Write bio"/);
});

test("supports all 5 textarea sizes", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Textarea, { size }));
    assert.match(html, new RegExp(`asapn-textarea-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }
});

test("supports validation states and accessibility attributes", () => {
  for (const state of STATES) {
    const html = renderToStaticMarkup(
      React.createElement(Textarea, { id: `ta-${state}`, state, helperText: "Hint" }),
    );
    assert.match(html, new RegExp(`data-state="${state}"`));
    if (state !== "default") {
      assert.match(html, new RegExp(`asapn-textarea-${state}`));
      assert.match(html, new RegExp(`asapn-helper-${state}`));
    }
  }

  const errorHtml = renderToStaticMarkup(
    React.createElement(Textarea, {
      id: "summary",
      label: "Summary",
      errorMessage: "Summary is required",
      required: true,
    }),
  );
  assert.match(errorHtml, /<label for="summary"/);
  assert.match(errorHtml, /asapn-label-required/);
  assert.match(errorHtml, /aria-required="true"/);
  assert.match(errorHtml, /aria-invalid="true"/);
  assert.match(errorHtml, /aria-describedby="summary-message"/);
  assert.match(errorHtml, /id="summary-message"[^>]*role="alert"/);
  assert.match(errorHtml, />Summary is required</);
});

test("supports rows, cols, minLength, maxLength, and live character counter", () => {
  const controlledHtml = renderToStaticMarkup(
    React.createElement(Textarea, {
      id: "notes",
      rows: 6,
      cols: 40,
      minLength: 5,
      maxLength: 100,
      value: "Hello",
      onChange: () => {},
      showCount: true,
    }),
  );
  assert.match(controlledHtml, /rows="6"/);
  assert.match(controlledHtml, /cols="40"/);
  assert.match(controlledHtml, /minLength="5"/);
  assert.match(controlledHtml, /maxLength="100"/);
  assert.match(controlledHtml, /aria-describedby="notes-counter"/);
  assert.match(controlledHtml, /class="asapn-textarea-counter"[^>]*>5\/100</);

  const atLimitHtml = renderToStaticMarkup(
    React.createElement(Textarea, {
      maxLength: 5,
      defaultValue: "12345",
      showCount: true,
    }),
  );
  assert.match(atLimitHtml, /asapn-textarea-counter-limit/);
  assert.match(atLimitHtml, />5\/5</);
});

test("supports resize modes, fullWidth, and disabled state", () => {
  const nonResizableHtml = renderToStaticMarkup(
    React.createElement(Textarea, {
      resizable: false,
      fullWidth: true,
      disabled: true,
    }),
  );
  assert.match(nonResizableHtml, /asapn-textarea-resize-none/);
  assert.match(nonResizableHtml, /asapn-field-full/);
  assert.match(nonResizableHtml, /asapn-textarea-full/);
  assert.match(nonResizableHtml, /asapn-textarea-disabled/);
  assert.match(nonResizableHtml, /disabled=""/);
  assert.match(nonResizableHtml, /aria-disabled="true"/);

  assert.equal(
    getTextareaClassName({ size: "lg", state: "warning", resizable: "both" }),
    "asapn-textarea asapn-textarea-lg asapn-textarea-resize-both asapn-textarea-warning",
  );
});
