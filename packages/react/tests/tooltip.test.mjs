import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Button,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  useTooltip,
  getTooltipContentClassName,
  resolveTooltipPlacement,
} from "../dist/index.js";

const PLACEMENTS = [
  "top",
  "top-start",
  "top-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
  "right",
  "right-start",
  "right-end",
];

const SIZES = ["sm", "md", "lg"];

test("renders closed tooltip trigger without role='tooltip' or aria-describedby", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Tooltip,
      null,
      React.createElement(TooltipTrigger, null, "Hover me"),
      React.createElement(TooltipContent, null, "Helpful tip"),
    ),
  );
  assert.match(html, /class="asapn-tooltip"/);
  assert.match(html, /<button type="button"/);
  assert.doesNotMatch(html, /role="tooltip"/);
  assert.doesNotMatch(html, /aria-describedby=/);
});

test("renders open tooltip with role='tooltip', aria-describedby, offset, and arrow", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Tooltip,
      { defaultOpen: true, offset: 12 },
      React.createElement(
        TooltipTrigger,
        { asChild: true },
        React.createElement(Button, null, "Trigger"),
      ),
      React.createElement(TooltipContent, null, "Helpful tip"),
    ),
  );
  assert.match(html, /aria-describedby="([^"]+)"/);
  assert.match(html, /role="tooltip"/);
  assert.match(html, /--asapn-tooltip-offset:12px/);
  assert.match(html, /class="asapn-tooltip-arrow"/);
  assert.match(html, />Helpful tip</);
});

test("supports all 12 placements, 3 sizes, arrow={false}, and disabled={true}", () => {
  for (const placement of PLACEMENTS) {
    const html = renderToStaticMarkup(
      React.createElement(
        Tooltip,
        { open: true, placement },
        React.createElement(TooltipTrigger, null, "T"),
        React.createElement(TooltipContent, null, placement),
      ),
    );
    assert.match(html, new RegExp(`asapn-tooltip-${placement}`));
    assert.match(html, new RegExp(`data-placement="${placement}"`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(
        Tooltip,
        { open: true, size },
        React.createElement(TooltipTrigger, null, "T"),
        React.createElement(TooltipContent, null, size),
      ),
    );
    assert.match(html, new RegExp(`asapn-tooltip-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }

  const noArrowHtml = renderToStaticMarkup(
    React.createElement(
      Tooltip,
      { open: true, arrow: false },
      React.createElement(TooltipTrigger, null, "T"),
      React.createElement(TooltipContent, null, "No arrow"),
    ),
  );
  assert.doesNotMatch(noArrowHtml, /asapn-tooltip-arrow/);

  const disabledHtml = renderToStaticMarkup(
    React.createElement(
      Tooltip,
      { open: true, disabled: true },
      React.createElement(TooltipTrigger, null, "T"),
      React.createElement(TooltipContent, null, "Hidden"),
    ),
  );
  assert.doesNotMatch(disabledHtml, /role="tooltip"/);
});

test("resolveTooltipPlacement flips when viewport space is insufficient", () => {
  const viewport = { width: 800, height: 600 };
  const content = { width: 120, height: 40 };

  assert.equal(
    resolveTooltipPlacement(
      "top",
      { top: 10, bottom: 40, left: 300, right: 380, width: 80, height: 30 },
      content,
      viewport,
      8,
    ),
    "bottom",
  );

  assert.equal(
    resolveTooltipPlacement(
      "bottom-start",
      { top: 550, bottom: 585, left: 300, right: 380, width: 80, height: 35 },
      content,
      viewport,
      8,
    ),
    "top-start",
  );

  assert.equal(
    resolveTooltipPlacement(
      "left",
      { top: 200, bottom: 230, left: 20, right: 100, width: 80, height: 30 },
      content,
      viewport,
      8,
    ),
    "right",
  );

  assert.equal(
    resolveTooltipPlacement(
      "right",
      { top: 200, bottom: 230, left: 700, right: 780, width: 80, height: 30 },
      content,
      viewport,
      8,
    ),
    "left",
  );
});

test("exports useTooltip hook and getTooltipContentClassName builds expected classes", () => {
  assert.equal(typeof useTooltip, "function");
  assert.equal(
    getTooltipContentClassName({ placement: "bottom-end", size: "lg", className: "custom" }),
    "asapn-tooltip-content asapn-tooltip-bottom-end asapn-tooltip-lg custom",
  );
});
