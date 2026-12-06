import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Button,
  DropdownMenu,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
  DropdownGroup,
  DropdownSeparator,
  DropdownSub,
  DropdownSubTrigger,
  DropdownSubContent,
  useDropdown,
  getDropdownContentClassName,
  getDropdownItemClassName,
} from "../dist/index.js";

const SIZES = ["sm", "md", "lg"];
const PLACEMENTS = ["bottom-start", "bottom-end", "top-start", "top-end"];

test("renders closed dropdown trigger with accessible ARIA menu attributes", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      DropdownMenu,
      null,
      React.createElement(DropdownTrigger, null, "Actions"),
      React.createElement(
        DropdownContent,
        null,
        React.createElement(DropdownItem, null, "Edit"),
      ),
    ),
  );
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /role="menu"/);
});

test("renders open dropdown with groups, separators, icons, descriptions, and item states", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      DropdownMenu,
      { defaultOpen: true, size: "lg", placement: "bottom-end" },
      React.createElement(
        DropdownTrigger,
        { asChild: true },
        React.createElement(Button, { variant: "primary" }, "Menu"),
      ),
      React.createElement(
        DropdownContent,
        null,
        React.createElement(
          DropdownGroup,
          { label: "Workspace" },
          React.createElement(
            DropdownItem,
            {
              active: true,
              leftIcon: React.createElement("span", null, "L"),
              rightIcon: React.createElement("span", null, "R"),
              description: "Edit details",
            },
            "Settings",
          ),
          React.createElement(DropdownItem, { disabled: true }, "Disabled"),
        ),
        React.createElement(DropdownSeparator, null),
        React.createElement(DropdownItem, { destructive: true }, "Delete"),
      ),
    ),
  );
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /role="menu"/);
  assert.match(html, /asapn-dropdown-lg/);
  assert.match(html, /asapn-dropdown-bottom-end/);
  assert.match(html, /role="group"/);
  assert.match(html, /class="asapn-dropdown-group-label"[^>]*>Workspace</);
  assert.match(html, /role="separator"/);
  assert.match(html, /asapn-dropdown-item-active/);
  assert.match(html, /class="asapn-dropdown-item-desc"[^>]*>Edit details</);
  assert.match(html, /asapn-dropdown-item-disabled/);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /asapn-dropdown-item-destructive/);
});

test("supports all 3 sizes, 4 placements, and nested submenu trigger", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(
        DropdownMenu,
        { open: true, size },
        React.createElement(DropdownTrigger, null, "Open"),
        React.createElement(
          DropdownContent,
          null,
          React.createElement(DropdownItem, null, "Item"),
        ),
      ),
    );
    assert.match(html, new RegExp(`asapn-dropdown-${size}`));
  }

  for (const placement of PLACEMENTS) {
    const html = renderToStaticMarkup(
      React.createElement(
        DropdownMenu,
        { open: true, placement },
        React.createElement(DropdownTrigger, null, "Open"),
        React.createElement(
          DropdownContent,
          null,
          React.createElement(DropdownItem, null, "Item"),
        ),
      ),
    );
    assert.match(html, new RegExp(`asapn-dropdown-${placement}`));
  }

  const subHtml = renderToStaticMarkup(
    React.createElement(
      DropdownMenu,
      { open: true },
      React.createElement(DropdownTrigger, null, "Open"),
      React.createElement(
        DropdownContent,
        null,
        React.createElement(
          DropdownSub,
          null,
          React.createElement(DropdownSubTrigger, null, "More"),
          React.createElement(
            DropdownSubContent,
            null,
            React.createElement(DropdownItem, null, "Nested item"),
          ),
        ),
      ),
    ),
  );
  assert.match(subHtml, /class="asapn-dropdown-submenu"/);
  assert.match(subHtml, /aria-haspopup="menu"/);
  assert.match(subHtml, />More</);
});

test("exports useDropdown hook and class helpers build expected strings", () => {
  assert.equal(typeof useDropdown, "function");
  assert.equal(
    getDropdownContentClassName({ size: "sm", placement: "top-end", animated: false }),
    "asapn-dropdown-content asapn-dropdown-top-end asapn-dropdown-sm",
  );
  assert.equal(
    getDropdownItemClassName({ active: true, destructive: true, disabled: true }),
    "asapn-dropdown-item asapn-dropdown-item-active asapn-dropdown-item-destructive asapn-dropdown-item-disabled",
  );
});
