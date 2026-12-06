import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Switch,
  getSwitchControlClassName,
  getSwitchLabelClassName,
} from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl"];

test("renders semantic switch with role='switch', aria-checked, and form attributes", () => {
  const offHtml = renderToStaticMarkup(
    React.createElement(Switch, {
      id: "alerts-switch",
      name: "alerts",
      value: "enabled",
      label: "Alerts",
      description: "Email alerts",
      helperText: "Optional",
    }),
  );
  assert.match(offHtml, /<label for="alerts-switch"/);
  assert.match(offHtml, /type="checkbox"/);
  assert.match(offHtml, /role="switch"/);
  assert.match(offHtml, /aria-checked="false"/);
  assert.match(offHtml, /name="alerts"/);
  assert.match(offHtml, /value="enabled"/);
  assert.match(offHtml, /aria-describedby="alerts-switch-description alerts-switch-message"/);
  assert.doesNotMatch(offHtml, /checked=""/);
});

test("supports controlled and uncontrolled checked states", () => {
  const controlledOn = renderToStaticMarkup(
    React.createElement(Switch, {
      checked: true,
      onChange: () => {},
      label: "Controlled",
    }),
  );
  assert.match(controlledOn, /aria-checked="true"/);
  assert.match(controlledOn, /checked=""/);

  const uncontrolledOn = renderToStaticMarkup(
    React.createElement(Switch, {
      defaultChecked: true,
      label: "Uncontrolled",
    }),
  );
  assert.match(uncontrolledOn, /aria-checked="true"/);
  assert.match(uncontrolledOn, /checked=""/);
});

test("supports all 5 switch sizes and left/right label positioning", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Switch, { size, label: size }),
    );
    assert.match(html, new RegExp(`asapn-switch-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }

  const leftHtml = renderToStaticMarkup(
    React.createElement(Switch, { labelPosition: "left", label: "Left" }),
  );
  assert.match(leftHtml, /asapn-switch-label-left/);
});

test("supports disabled, required, and invalid/error accessibility states", () => {
  const errorHtml = renderToStaticMarkup(
    React.createElement(Switch, {
      id: "consent-switch",
      disabled: true,
      required: true,
      errorMessage: "Required toggle",
      label: "Consent",
    }),
  );
  assert.match(errorHtml, /asapn-switch-disabled/);
  assert.match(errorHtml, /asapn-switch-error/);
  assert.match(errorHtml, /disabled=""/);
  assert.match(errorHtml, /aria-disabled="true"/);
  assert.match(errorHtml, /aria-required="true"/);
  assert.match(errorHtml, /aria-invalid="true"/);
  assert.match(errorHtml, /id="consent-switch-message"[^>]*role="alert"/);
  assert.match(errorHtml, />Required toggle</);
});

test("getSwitchControlClassName and getSwitchLabelClassName build expected classes", () => {
  assert.equal(getSwitchControlClassName({ size: "xl" }), "asapn-switch-control asapn-switch-xl");
  assert.equal(
    getSwitchLabelClassName({ labelPosition: "left", disabled: true, invalid: true }),
    "asapn-switch-label asapn-switch-label-left asapn-switch-disabled asapn-switch-error",
  );
});
