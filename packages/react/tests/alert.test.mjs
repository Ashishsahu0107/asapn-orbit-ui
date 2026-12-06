import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Alert, Button, getAlertClassName, getAlertRole } from "../dist/index.js";

const VARIANTS = ["primary", "success", "warning", "danger", "info", "neutral"];
const APPEARANCES = ["solid", "soft", "outline"];
const SIZES = ["sm", "md", "lg"];

test("assigns role='alert' for urgent variants and role='status' for non-urgent variants", () => {
  assert.equal(getAlertRole("danger"), "alert");
  assert.equal(getAlertRole("warning"), "alert");
  assert.equal(getAlertRole("info"), "status");
  assert.equal(getAlertRole("success"), "status");
  assert.equal(getAlertRole("primary"), "status");
  assert.equal(getAlertRole("neutral"), "status");

  const dangerHtml = renderToStaticMarkup(
    React.createElement(Alert, { variant: "danger", title: "Error" }),
  );
  assert.match(dangerHtml, /role="alert"/);

  const infoHtml = renderToStaticMarkup(
    React.createElement(Alert, { variant: "info", title: "Note" }),
  );
  assert.match(infoHtml, /role="status"/);
});

test("supports all 6 variants, 3 appearances, and 3 sizes", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(React.createElement(Alert, { variant, title: variant }));
    assert.match(html, new RegExp(`asapn-alert-${variant}`));
  }
  for (const appearance of APPEARANCES) {
    const html = renderToStaticMarkup(React.createElement(Alert, { appearance, title: appearance }));
    assert.match(html, new RegExp(`asapn-alert-${appearance}`));
  }
  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Alert, { size, title: size }));
    assert.match(html, new RegExp(`asapn-alert-${size}`));
  }
});

test("renders title, description, rich children, actions, and dismissible button", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Alert,
      {
        variant: "warning",
        title: "Update available",
        description: "Version 1.0 is ready.",
        dismissible: true,
        dismissLabel: "Close banner",
        actions: React.createElement(Button, { size: "xs" }, "Update"),
      },
      React.createElement("div", null, "Extra details"),
    ),
  );
  assert.match(html, /class="asapn-alert-title"[^>]*>Update available</);
  assert.match(html, /class="asapn-alert-description"[^>]*>Version 1\.0 is ready\.</);
  assert.match(html, />Extra details</);
  assert.match(html, /class="asapn-alert-actions"/);
  assert.match(html, /class="asapn-btn asapn-btn-primary asapn-btn-xs"/);
  assert.match(html, /<button type="button" class="asapn-alert-close" aria-label="Close banner"/);
});

test("supports iconOnly, icon={false}, and bordered={false}", () => {
  const iconOnlyHtml = renderToStaticMarkup(
    React.createElement(Alert, {
      variant: "success",
      iconOnly: true,
      title: "Healthy",
      bordered: false,
    }),
  );
  assert.match(iconOnlyHtml, /asapn-alert-icon-only/);
  assert.doesNotMatch(iconOnlyHtml, /asapn-alert-bordered/);
  assert.match(iconOnlyHtml, /class="asapn-sr-only"[^>]*>Healthy</);
  assert.doesNotMatch(iconOnlyHtml, /asapn-alert-body/);

  const noIconHtml = renderToStaticMarkup(
    React.createElement(Alert, { icon: false, title: "Plain" }),
  );
  assert.doesNotMatch(noIconHtml, /asapn-alert-icon/);
});

test("getAlertClassName builds expected class list", () => {
  assert.equal(
    getAlertClassName({
      variant: "danger",
      appearance: "outline",
      size: "lg",
      bordered: true,
      iconOnly: false,
      dismissing: true,
      className: "extra",
    }),
    "asapn-alert asapn-alert-outline asapn-alert-danger asapn-alert-lg asapn-alert-bordered asapn-alert-dismissing extra",
  );
});
