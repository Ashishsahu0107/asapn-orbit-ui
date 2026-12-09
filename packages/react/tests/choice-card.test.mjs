import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  RadioCardGroup,
  RadioCard,
  ChoiceCardGroup,
  ChoiceCard,
  ChoiceCardIndicator,
  ChoiceCardContent,
  ChoiceCardTitle,
  ChoiceCardDescription,
  ChoiceCardBadge,
  getChoiceCardClassName,
  normalizeChoiceCardValue,
  applyChoiceSelection
} from "../dist/index.js";

test("ChoiceCard class helper and selection state helpers enforce constraints", () => {
  assert.equal(getChoiceCardClassName(), "asapn-cc-card asapn-cc-variant-default asapn-cc-md");
  assert.equal(
    getChoiceCardClassName({ variant: "elevated", size: "lg", className: "custom-cc" }),
    "asapn-cc-card asapn-cc-variant-elevated asapn-cc-lg custom-cc"
  );

  assert.deepEqual(normalizeChoiceCardValue("pro", "single"), ["pro"]);
  assert.deepEqual(normalizeChoiceCardValue(["a", "b"], "single"), ["a"]);
  assert.deepEqual(normalizeChoiceCardValue(["a", "b"], "multiple"), ["a", "b"]);

  // Single mode switches and refuses deselection of active item
  assert.deepEqual(applyChoiceSelection(["a"], "b", "single"), { next: ["b"], changed: true });
  assert.deepEqual(applyChoiceSelection(["a"], "a", "single"), { next: ["a"], changed: false });

  // Multiple mode enforces minSelected, maxSelected, and required
  assert.deepEqual(
    applyChoiceSelection(["a"], "b", "multiple", { maxSelected: 2 }),
    { next: ["a", "b"], changed: true }
  );
  assert.deepEqual(
    applyChoiceSelection(["a", "b"], "c", "multiple", { maxSelected: 2 }),
    { next: ["a", "b"], changed: false }
  );
  assert.deepEqual(
    applyChoiceSelection(["a"], "a", "multiple", { minSelected: 1 }),
    { next: ["a"], changed: false }
  );
  assert.deepEqual(
    applyChoiceSelection(["a"], "a", "multiple", { required: true }),
    { next: ["a"], changed: false }
  );
});

test("RadioCardGroup renders native radio inputs, options prop, badges, prices, and error state", () => {
  const html = renderToStaticMarkup(
    React.createElement(RadioCardGroup, {
      label: "Billing Tier",
      defaultValue: "pro",
      variant: "outlined",
      size: "sm",
      columns: 3,
      required: true,
      name: "tier",
      error: "Selection required",
      options: [
        { value: "basic", title: "Basic", price: "$9/mo", description: "Starter tier" },
        { value: "pro", title: "Pro", badge: "Popular", price: "$29/mo", metadata: "10 seats" },
        { value: "ent", title: "Enterprise", disabled: true }
      ]
    })
  );

  assert.match(html, /<fieldset[^>]*class="asapn-cc-group"[^>]*data-invalid="true"/);
  assert.match(html, /<legend class="asapn-cc-group-label">Billing Tier<\/legend>/);
  assert.match(html, /role="radiogroup"/);
  assert.match(html, /--asapn-cc-cols:3/);
  assert.match(html, /type="radio"/);
  assert.match(html, /name="tier"/);
  assert.match(html, /asapn-cc-variant-outlined/);
  assert.match(html, /asapn-cc-sm/);
  assert.match(html, /Popular/);
  assert.match(html, /\$29\/mo/);
  assert.match(html, /10 seats/);
  assert.match(html, /disabled=""/);
  assert.match(html, /role="alert">Selection required</);
});

test("ChoiceCardGroup supports multiple checkbox selection, image variant, and compound subcomponents", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ChoiceCardGroup,
      {
        label: "Features",
        defaultValue: ["analytics"],
        variant: "image",
        columns: 2,
        helperText: "Choose up to 2 features."
      },
      React.createElement(ChoiceCard, {
        value: "analytics",
        title: "Analytics",
        image: "/analytics.png",
        description: "Real-time metrics"
      }),
      React.createElement(
        ChoiceCard,
        { value: "custom", hideIndicator: true },
        React.createElement(
          ChoiceCardContent,
          null,
          React.createElement(ChoiceCardTitle, null, "Custom"),
          React.createElement(ChoiceCardBadge, null, "Beta"),
          React.createElement(ChoiceCardDescription, null, "Custom card body")
        ),
        React.createElement(ChoiceCardIndicator, { selected: false, mode: "multiple" })
      )
    )
  );

  assert.match(html, /role="group"/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /asapn-cc-variant-image/);
  assert.match(html, /src="\/analytics\.png"/);
  assert.match(html, /Choose up to 2 features\./);
  assert.match(html, /Custom card body/);
  assert.match(html, /Beta/);
});
