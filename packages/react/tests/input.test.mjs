import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Input, getInputClassName, getInputWrapClassName } from "../dist/index.js";

const INPUT_TYPES = ["text", "email", "password", "number", "search", "tel", "url"];
const INPUT_SIZES = ["xs", "sm", "md", "lg", "xl"];
const INPUT_STATES = ["default", "error", "success", "warning"];

test("renders default text input with asapn-input classes", () => {
  const html = renderToStaticMarkup(
    React.createElement(Input, { id: "user-name", placeholder: "Name" }),
  );
  assert.match(html, /type="text"/);
  assert.match(html, /class="asapn-input-wrap asapn-input-md"/);
  assert.match(html, /class="asapn-input"/);
  assert.match(html, /placeholder="Name"/);
});

test("supports all 7 input types", () => {
  for (const type of INPUT_TYPES) {
    const html = renderToStaticMarkup(React.createElement(Input, { type }));
    assert.match(html, new RegExp(`type="${type}"`));
  }
});

test("supports all 5 input sizes", () => {
  for (const size of INPUT_SIZES) {
    const html = renderToStaticMarkup(React.createElement(Input, { size }));
    assert.match(html, new RegExp(`asapn-input-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }
});

test("supports validation states and helper/error accessibility attributes", () => {
  for (const state of INPUT_STATES) {
    const html = renderToStaticMarkup(
      React.createElement(Input, { id: `field-${state}`, state, helperText: "Message" }),
    );
    assert.match(html, new RegExp(`data-state="${state}"`));
    if (state !== "default") {
      assert.match(html, new RegExp(`asapn-input-${state}`));
      assert.match(html, new RegExp(`asapn-helper-${state}`));
    }
  }

  const errorHtml = renderToStaticMarkup(
    React.createElement(Input, {
      id: "email-field",
      label: "Email",
      errorMessage: "Invalid email",
      required: true,
    }),
  );
  assert.match(errorHtml, /<label for="email-field"/);
  assert.match(errorHtml, /asapn-label-required/);
  assert.match(errorHtml, /aria-required="true"/);
  assert.match(errorHtml, /aria-invalid="true"/);
  assert.match(errorHtml, /aria-describedby="email-field-message"/);
  assert.match(errorHtml, /id="email-field-message"[^>]*role="alert"/);
  assert.match(errorHtml, />Invalid email</);
});

test("supports disabled, fullWidth, and leading/trailing icons", () => {
  const html = renderToStaticMarkup(
    React.createElement(Input, {
      disabled: true,
      fullWidth: true,
      leftIcon: React.createElement("span", null, "L"),
      rightIcon: React.createElement("span", null, "R"),
    }),
  );
  assert.match(html, /asapn-field-full/);
  assert.match(html, /asapn-input-disabled/);
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-disabled="true"/);
  assert.equal((html.match(/asapn-input-icon/g) ?? []).length, 2);
});

test("renders password visibility toggle button by default for password inputs", () => {
  const html = renderToStaticMarkup(
    React.createElement(Input, { type: "password", label: "Password" }),
  );
  assert.match(html, /class="asapn-input-toggle"/);
  assert.match(html, /aria-label="Show password"/);
  assert.match(html, /aria-pressed="false"/);
});

test("getInputWrapClassName and getInputClassName build expected class strings", () => {
  assert.equal(
    getInputWrapClassName({ size: "lg", state: "success", disabled: true }),
    "asapn-input-wrap asapn-input-lg asapn-input-success asapn-input-disabled",
  );
  assert.equal(getInputClassName("extra"), "asapn-input extra");
});
