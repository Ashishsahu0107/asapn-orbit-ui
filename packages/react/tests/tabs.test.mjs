import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  useTabs,
  getTabsListClassName,
  getTabsTriggerClassName,
} from "../dist/index.js";

const VARIANTS = ["underline", "pill", "enclosed", "vertical", "segmented"];
const SIZES = ["sm", "md", "lg"];

test("renders WAI-ARIA tablist, tabs, and tabpanels with proper linkage", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Tabs,
      { defaultValue: "overview" },
      React.createElement(
        TabsList,
        null,
        React.createElement(
          TabsTrigger,
          {
            value: "overview",
            leftIcon: React.createElement("span", null, "IC"),
            badge: React.createElement(Badge, { size: "xs" }, "3"),
          },
          "Overview",
        ),
        React.createElement(TabsTrigger, { value: "pricing", disabled: true }, "Pricing"),
      ),
      React.createElement(TabsContent, { value: "overview" }, "Overview body"),
      React.createElement(TabsContent, { value: "pricing" }, "Pricing body"),
    ),
  );
  assert.match(html, /role="tablist"/);
  assert.match(html, /aria-orientation="horizontal"/);
  assert.match(html, /role="tab"[^>]*aria-selected="true"[^>]*tabindex="0"[^>]*data-value="overview"/);
  assert.match(html, /role="tab"[^>]*aria-selected="false"[^>]*aria-disabled="true"[^>]*disabled=""[^>]*tabindex="-1"[^>]*data-value="pricing"/);
  assert.match(html, /class="asapn-tabs-icon"/);
  assert.match(html, /asapn-badge/);
  assert.match(html, /role="tabpanel"[^>]*tabindex="0"[^>]*>Overview body</);
  assert.match(html, /role="tabpanel"[^>]*tabindex="-1"[^>]*hidden=""[^>]*>Pricing body</);
});

test("supports all 5 variants, 3 sizes, vertical orientation, alignment, and fullWidth", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(
        Tabs,
        { defaultValue: "a", variant },
        React.createElement(TabsList, null, React.createElement(TabsTrigger, { value: "a" }, "A")),
        React.createElement(TabsContent, { value: "a" }, "Body"),
      ),
    );
    const expectedListClass =
      variant === "vertical" ? "asapn-tabs-vertical-list" : `asapn-tabs-${variant}`;
    assert.match(html, new RegExp(expectedListClass));
    if (variant === "vertical") {
      assert.match(html, /aria-orientation="vertical"/);
      assert.match(html, /asapn-tabs-vertical/);
    }
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(
        Tabs,
        { defaultValue: "a", size, align: "center", fullWidth: true },
        React.createElement(TabsList, null, React.createElement(TabsTrigger, { value: "a" }, "A")),
      ),
    );
    assert.match(html, new RegExp(`asapn-tabs-${size}`));
    assert.match(html, /asapn-tabs-align-center/);
    assert.match(html, /asapn-tabs-full/);
  }
});

test("supports lazy and unmountOnExit panel rendering and invalid values safely", () => {
  const lazyHtml = renderToStaticMarkup(
    React.createElement(
      Tabs,
      { value: "one", lazy: true },
      React.createElement(
        TabsList,
        null,
        React.createElement(TabsTrigger, { value: "one" }, "One"),
        React.createElement(TabsTrigger, { value: "two" }, "Two"),
      ),
      React.createElement(TabsContent, { value: "one" }, "Panel 1"),
      React.createElement(TabsContent, { value: "two" }, "Panel 2"),
    ),
  );
  assert.match(lazyHtml, />Panel 1</);
  assert.doesNotMatch(lazyHtml, />Panel 2</);

  const invalidValueHtml = renderToStaticMarkup(
    React.createElement(
      Tabs,
      { value: "nonexistent", unmountOnExit: true },
      React.createElement(TabsList, null, React.createElement(TabsTrigger, { value: "one" }, "One")),
      React.createElement(TabsContent, { value: "one" }, "Panel 1"),
    ),
  );
  assert.doesNotMatch(invalidValueHtml, />Panel 1</);
});

test("exports useTabs hook and class helpers build expected strings", () => {
  assert.equal(typeof useTabs, "function");
  assert.equal(
    getTabsListClassName({ variant: "segmented", size: "lg", align: "end", fullWidth: true }),
    "asapn-tabs-list asapn-tabs-segmented asapn-tabs-lg asapn-tabs-align-end asapn-tabs-full",
  );
  assert.equal(getTabsTriggerClassName(true, "extra"), "asapn-tabs-trigger asapn-tabs-trigger-active extra");
});
