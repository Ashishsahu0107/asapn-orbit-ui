import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Button,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverFooter,
  usePopover,
  getPopoverContentClassName,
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

test("renders closed popover trigger with accessible dialog attributes", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Popover,
      null,
      React.createElement(PopoverTrigger, null, "Open Settings"),
      React.createElement(PopoverContent, null, "Body"),
    ),
  );
  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /role="dialog"/);
});

test("renders open popover with Header, Title, Description, Footer, arrow, and ARIA linkage", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Popover,
      { defaultOpen: true, modal: true, offset: 10 },
      React.createElement(
        PopoverTrigger,
        { asChild: true },
        React.createElement(Button, null, "Settings"),
      ),
      React.createElement(
        PopoverContent,
        null,
        React.createElement(
          PopoverHeader,
          null,
          React.createElement(PopoverTitle, null, "Account"),
          React.createElement(PopoverDescription, null, "Manage preferences"),
        ),
        React.createElement(PopoverFooter, null, React.createElement(Button, null, "Save")),
      ),
    ),
  );
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /role="dialog"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(html, /aria-labelledby="/);
  assert.match(html, /aria-describedby="/);
  assert.match(html, /--asapn-popover-offset:10px/);
  assert.match(html, /class="asapn-popover-title"[^>]*>Account</);
  assert.match(html, /class="asapn-popover-description"[^>]*>Manage preferences</);
  assert.match(html, /class="asapn-popover-footer"/);
  assert.match(html, /class="asapn-popover-arrow"/);
});

test("supports all 12 placements, 3 sizes, showArrow={false}, and disabled={true}", () => {
  for (const placement of PLACEMENTS) {
    const html = renderToStaticMarkup(
      React.createElement(
        Popover,
        { open: true, placement },
        React.createElement(PopoverTrigger, null, "T"),
        React.createElement(PopoverContent, null, placement),
      ),
    );
    assert.match(html, new RegExp(`asapn-popover-${placement}`));
    assert.match(html, new RegExp(`data-placement="${placement}"`));
  }

  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(
        Popover,
        { open: true, size },
        React.createElement(PopoverTrigger, null, "T"),
        React.createElement(PopoverContent, null, size),
      ),
    );
    assert.match(html, new RegExp(`asapn-popover-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }

  const noArrowHtml = renderToStaticMarkup(
    React.createElement(
      Popover,
      { open: true, showArrow: false },
      React.createElement(PopoverTrigger, null, "T"),
      React.createElement(PopoverContent, null, "No arrow"),
    ),
  );
  assert.doesNotMatch(noArrowHtml, /asapn-popover-arrow/);

  const disabledHtml = renderToStaticMarkup(
    React.createElement(
      Popover,
      { open: true, disabled: true },
      React.createElement(PopoverTrigger, null, "T"),
      React.createElement(PopoverContent, null, "Hidden"),
    ),
  );
  assert.match(disabledHtml, /disabled=""/);
  assert.doesNotMatch(disabledHtml, /role="dialog"/);
});

test("exports usePopover hook and getPopoverContentClassName builds expected classes", () => {
  assert.equal(typeof usePopover, "function");
  assert.equal(
    getPopoverContentClassName({ placement: "top-end", size: "lg", className: "custom" }),
    "asapn-popover-content asapn-popover-top-end asapn-popover-lg custom",
  );
});
