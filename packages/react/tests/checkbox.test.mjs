import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Checkbox,
  CheckboxGroup,
  getCheckboxControlClassName,
  getCheckboxLabelClassName,
} from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl"];

test("renders unchecked and checked checkbox with label association and form attributes", () => {
  const uncheckedHtml = renderToStaticMarkup(
    React.createElement(Checkbox, {
      id: "terms",
      name: "terms",
      value: "yes",
      label: "Accept terms",
    }),
  );
  assert.match(uncheckedHtml, /<label for="terms"/);
  assert.match(uncheckedHtml, /<input[^>]*id="terms"/);
  assert.match(uncheckedHtml, /type="checkbox"/);
  assert.match(uncheckedHtml, /name="terms"/);
  assert.match(uncheckedHtml, /value="yes"/);
  assert.match(uncheckedHtml, /class="asapn-checkbox"/);
  assert.doesNotMatch(uncheckedHtml, /checked=""/);

  const checkedHtml = renderToStaticMarkup(
    React.createElement(Checkbox, {
      checked: true,
      onChange: () => {},
      label: "Subscribed",
    }),
  );
  assert.match(checkedHtml, /checked=""/);
});

test("supports all 5 checkbox sizes", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Checkbox, { size, label: size }),
    );
    assert.match(html, new RegExp(`asapn-checkbox-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }
});

test("supports indeterminate, disabled, invalid/error, required, and custom icons", () => {
  const indetHtml = renderToStaticMarkup(
    React.createElement(Checkbox, {
      indeterminate: true,
      indeterminateIcon: React.createElement("span", null, "MINUS"),
      label: "Select all",
    }),
  );
  assert.match(indetHtml, /aria-checked="mixed"/);
  assert.match(indetHtml, /data-indeterminate="true"/);
  assert.match(indetHtml, />MINUS</);

  const errorHtml = renderToStaticMarkup(
    React.createElement(Checkbox, {
      id: "consent",
      disabled: true,
      required: true,
      errorMessage: "Consent required",
      checkIcon: React.createElement("span", null, "STAR"),
      label: "Consent",
    }),
  );
  assert.match(errorHtml, /asapn-checkbox-disabled/);
  assert.match(errorHtml, /asapn-checkbox-error/);
  assert.match(errorHtml, /disabled=""/);
  assert.match(errorHtml, /aria-disabled="true"/);
  assert.match(errorHtml, /aria-required="true"/);
  assert.match(errorHtml, /aria-invalid="true"/);
  assert.match(errorHtml, /aria-describedby="consent-message"/);
  assert.match(errorHtml, /id="consent-message"[^>]*role="alert"/);
  assert.match(errorHtml, />Consent required</);
  assert.match(errorHtml, />STAR</);
});

test("CheckboxGroup manages controlled/uncontrolled values, orientation, and disabled state", () => {
  const groupHtml = renderToStaticMarkup(
    React.createElement(
      CheckboxGroup,
      {
        label: "Channels",
        defaultValue: ["email"],
        orientation: "horizontal",
        name: "channels",
        size: "lg",
        helperText: "Pick channels",
      },
      React.createElement(Checkbox, { value: "email", label: "Email" }),
      React.createElement(Checkbox, { value: "sms", label: "SMS" }),
    ),
  );
  assert.match(groupHtml, /<fieldset/);
  assert.match(groupHtml, /asapn-checkbox-group-horizontal/);
  assert.match(groupHtml, /<legend class="asapn-label"[^>]*><span>Channels<\/span><\/legend>/);
  assert.match(groupHtml, /asapn-checkbox-lg/);
  assert.match(groupHtml, /<input[^>]*checked=""[^>]*value="email"/);
  assert.doesNotMatch(groupHtml, /<input[^>]*checked=""[^>]*value="sms"/);

  const disabledGroupHtml = renderToStaticMarkup(
    React.createElement(
      CheckboxGroup,
      {
        value: ["sms"],
        disabled: true,
        errorMessage: "Required group",
      },
      React.createElement(Checkbox, { value: "sms", label: "SMS" }),
    ),
  );
  assert.match(disabledGroupHtml, /<fieldset[^>]*disabled=""/);
  assert.match(disabledGroupHtml, /aria-invalid="true"/);
  assert.match(disabledGroupHtml, /role="alert"/);
  assert.match(disabledGroupHtml, /<input[^>]*checked=""[^>]*value="sms"/);
});

test("getCheckboxControlClassName and getCheckboxLabelClassName build expected classes", () => {
  assert.equal(getCheckboxControlClassName({ size: "xl" }), "asapn-checkbox-control asapn-checkbox-xl");
  assert.equal(
    getCheckboxLabelClassName({ disabled: true, invalid: true }),
    "asapn-checkbox-label asapn-checkbox-disabled asapn-checkbox-error",
  );
});
