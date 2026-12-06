import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  useAccordion,
  getAccordionClassName,
} from "../dist/index.js";

const VARIANTS = ["default", "bordered", "separated", "filled", "minimal"];
const SIZES = ["sm", "md", "lg"];

test("renders accessible accordion with triggers, regions, aria-expanded, and linkage", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Accordion,
      { type: "single", defaultValue: "item-1", collapsible: true },
      React.createElement(
        AccordionItem,
        { value: "item-1" },
        React.createElement(
          AccordionTrigger,
          {
            leftIcon: React.createElement("span", null, "IC"),
            description: "First description",
          },
          "First",
        ),
        React.createElement(AccordionContent, null, "First content"),
      ),
      React.createElement(
        AccordionItem,
        { value: "item-2", disabled: true },
        React.createElement(AccordionTrigger, null, "Second"),
        React.createElement(AccordionContent, null, "Second content"),
      ),
    ),
  );
  assert.match(html, /class="asapn-accordion asapn-accordion-default asapn-accordion-md"/);
  assert.match(html, /aria-expanded="true"[^>]*data-state="open"/);
  assert.match(html, /class="asapn-accordion-icon"/);
  assert.match(html, /class="asapn-accordion-description"[^>]*>First description</);
  assert.match(html, /role="region"[^>]*data-state="open"[^>]*>.*First content/);
  assert.match(html, /disabled=""[^>]*aria-expanded="false"[^>]*aria-disabled="true"/);
  assert.match(html, /role="region"[^>]*hidden=""[^>]*data-state="closed"/);
});

test("supports multiple expansion mode, all 5 variants, and 3 sizes", () => {
  const multiHtml = renderToStaticMarkup(
    React.createElement(
      Accordion,
      { type: "multiple", value: ["a", "b"], onValueChange: () => {} },
      React.createElement(
        AccordionItem,
        { value: "a" },
        React.createElement(AccordionTrigger, null, "A"),
        React.createElement(AccordionContent, null, "Body A"),
      ),
      React.createElement(
        AccordionItem,
        { value: "b" },
        React.createElement(AccordionTrigger, null, "B"),
        React.createElement(AccordionContent, null, "Body B"),
      ),
    ),
  );
  assert.equal((multiHtml.match(/aria-expanded="true"/g) ?? []).length, 2);

  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(Accordion, { variant }, "Items"),
    );
    assert.match(html, new RegExp(`asapn-accordion-${variant}`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(Accordion, { size }, "Items"),
    );
    assert.match(html, new RegExp(`asapn-accordion-${size}`));
  }
});

test("supports lazy and unmountOnExit panel rendering", () => {
  const lazyHtml = renderToStaticMarkup(
    React.createElement(
      Accordion,
      { type: "single", defaultValue: "a", lazy: true },
      React.createElement(
        AccordionItem,
        { value: "a" },
        React.createElement(AccordionTrigger, null, "A"),
        React.createElement(AccordionContent, null, "Mounted A"),
      ),
      React.createElement(
        AccordionItem,
        { value: "b" },
        React.createElement(AccordionTrigger, null, "B"),
        React.createElement(AccordionContent, null, "Deferred B"),
      ),
    ),
  );
  assert.match(lazyHtml, />Mounted A</);
  assert.doesNotMatch(lazyHtml, />Deferred B</);

  const unmountHtml = renderToStaticMarkup(
    React.createElement(
      Accordion,
      { type: "single", value: "", unmountOnExit: true },
      React.createElement(
        AccordionItem,
        { value: "a" },
        React.createElement(AccordionTrigger, null, "A"),
        React.createElement(AccordionContent, null, "Unmounted A"),
      ),
    ),
  );
  assert.doesNotMatch(unmountHtml, />Unmounted A</);
});

test("exports useAccordion hook and getAccordionClassName builds expected classes", () => {
  assert.equal(typeof useAccordion, "function");
  assert.equal(
    getAccordionClassName({ variant: "separated", size: "lg", className: "extra" }),
    "asapn-accordion asapn-accordion-separated asapn-accordion-lg extra",
  );
});
