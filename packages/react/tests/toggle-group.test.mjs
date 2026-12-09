import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Switch,
  SwitchLabel,
  SwitchDescription,
  ToggleGroup,
  ToggleGroupItem,
  getToggleGroupClassName,
  normalizeToggleSelection
} from "../dist/index.js";

test("ToggleGroup class helpers apply variants, sizes, orientation, and fullWidth", () => {
  assert.equal(getToggleGroupClassName(), "asapn-tg asapn-tg-default asapn-tg-md");
  assert.equal(
    getToggleGroupClassName({
      variant: "pill",
      size: "lg",
      orientation: "vertical",
      fullWidth: true,
      className: "custom-tg"
    }),
    "asapn-tg asapn-tg-pill asapn-tg-lg asapn-tg-vertical asapn-tg-full custom-tg"
  );
  assert.equal(
    getToggleGroupClassName({ variant: "outlined", size: "sm" }),
    "asapn-tg asapn-tg-outlined asapn-tg-sm"
  );
});

test("normalizeToggleSelection normalizes single and multiple selection values", () => {
  assert.deepEqual(normalizeToggleSelection(undefined, "single"), []);
  assert.deepEqual(normalizeToggleSelection("", "single"), []);
  assert.deepEqual(normalizeToggleSelection("a", "single"), ["a"]);
  assert.deepEqual(normalizeToggleSelection(["a", "b"], "single"), ["a"]);
  assert.deepEqual(normalizeToggleSelection(["a", "b"], "multiple"), ["a", "b"]);
  assert.deepEqual(normalizeToggleSelection("a", "multiple"), ["a"]);
});

test("ToggleGroup renders single selection radiogroup and multiple selection group semantics", () => {
  const singleHtml = renderToStaticMarkup(
    React.createElement(
      ToggleGroup,
      {
        type: "single",
        defaultValue: "center",
        variant: "segmented",
        size: "sm",
        label: "Text alignment"
      },
      React.createElement(ToggleGroupItem, { value: "left" }, "Left"),
      React.createElement(ToggleGroupItem, { value: "center" }, "Center"),
      React.createElement(ToggleGroupItem, { value: "right", disabled: true }, "Right")
    )
  );

  assert.match(singleHtml, /role="radiogroup"/);
  assert.match(singleHtml, /aria-labelledby=/);
  assert.match(singleHtml, />Text alignment</);
  assert.match(singleHtml, /asapn-tg-segmented/);
  assert.match(singleHtml, /asapn-tg-sm/);
  assert.match(singleHtml, /role="radio"/);
  assert.match(singleHtml, /aria-checked="true"/);
  assert.match(singleHtml, /disabled=""/);

  const multiHtml = renderToStaticMarkup(
    React.createElement(
      ToggleGroup,
      {
        type: "multiple",
        defaultValue: ["bold", "italic"],
        variant: "pill",
        orientation: "vertical"
      },
      React.createElement(ToggleGroupItem, { value: "bold" }, "Bold"),
      React.createElement(ToggleGroupItem, { value: "italic" }, "Italic"),
      React.createElement(ToggleGroupItem, { value: "underline" }, "Underline")
    )
  );

  assert.match(multiHtml, /role="group"/);
  assert.match(multiHtml, /asapn-tg-pill/);
  assert.match(multiHtml, /asapn-tg-vertical/);
  assert.match(multiHtml, /aria-pressed="true"/);
  assert.match(multiHtml, /aria-pressed="false"/);
});

test("Switch supports new variants, semantic colors, labels, loading, readOnly, and unchecked hidden input", () => {
  const uncheckedHtml = renderToStaticMarkup(
    React.createElement(
      Switch,
      {
        variant: "labeled",
        color: "success",
        onLabel: "YES",
        offLabel: "NO",
        name: "marketing",
        value: "yes",
        uncheckedValue: "no",
        defaultChecked: false,
        readOnly: true
      },
      React.createElement(SwitchLabel, null, "Marketing emails"),
      React.createElement(SwitchDescription, null, "Receive weekly updates.")
    )
  );

  assert.match(uncheckedHtml, /asapn-switch-labeled/);
  assert.match(uncheckedHtml, /asapn-switch-success/);
  assert.match(uncheckedHtml, /asapn-switch-readonly/);
  assert.match(uncheckedHtml, /aria-readonly="true"/);
  assert.match(uncheckedHtml, />NO</);
  assert.match(uncheckedHtml, /type="hidden"[^>]*name="marketing"[^>]*value="no"/);
  assert.match(uncheckedHtml, /Marketing emails/);
  assert.match(uncheckedHtml, /Receive weekly updates\./);

  const checkedHtml = renderToStaticMarkup(
    React.createElement(Switch, {
      variant: "labeled",
      onLabel: "YES",
      offLabel: "NO",
      defaultChecked: true,
      label: "Active state"
    })
  );
  assert.match(checkedHtml, />YES</);
  assert.match(checkedHtml, /aria-checked="true"/);

  const loadingHtml = renderToStaticMarkup(
    React.createElement(Switch, {
      label: "Syncing",
      loading: true,
      variant: "outline",
      color: "warning"
    })
  );
  assert.match(loadingHtml, /asapn-switch-disabled/);
  assert.match(loadingHtml, /asapn-switch-outline/);
  assert.match(loadingHtml, /asapn-switch-warning/);
  assert.match(loadingHtml, /aria-busy="true"/);
});
