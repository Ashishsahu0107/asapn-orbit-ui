import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CommandPalette,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
  CommandShortcut,
  CommandLoading,
  filterCommands,
  groupCommands,
  fuzzyMatchScore,
  matchesShortcut,
  getCommandPaletteClassName,
} from "../dist/index.js";

const sampleCommands = [
  {
    id: "dashboard",
    label: "Open Dashboard",
    description: "View metrics",
    category: "Navigation",
    keywords: ["home", "overview"],
    shortcut: ["G", "D"],
  },
  {
    id: "settings",
    label: "Open Settings",
    category: "Navigation",
    keywords: ["preferences"],
  },
  {
    id: "billing",
    label: "Billing Portal",
    category: "Account",
    disabled: true,
  },
];

test("filters, scores, groups commands, and matches keyboard shortcuts", () => {
  assert.ok(fuzzyMatchScore("dash", "Open Dashboard") > 0);
  assert.ok(fuzzyMatchScore("odsh", "Open Dashboard") > 0);
  assert.equal(fuzzyMatchScore("xyz", "Open Dashboard"), 0);

  assert.equal(filterCommands(sampleCommands, "home").length, 1);
  assert.equal(filterCommands(sampleCommands, "navigation").length, 2);
  assert.equal(filterCommands(sampleCommands, "pref", false).length, 1);

  const groups = groupCommands(sampleCommands);
  assert.deepEqual(
    groups.map((g) => g.heading),
    ["Navigation", "Account"],
  );

  assert.equal(
    matchesShortcut(
      { key: "k", ctrlKey: true, metaKey: false, altKey: false, shiftKey: false },
      "mod+k",
    ),
    true,
  );
  assert.equal(
    matchesShortcut(
      { key: "k", ctrlKey: false, metaKey: true, altKey: false, shiftKey: false },
      "mod+k",
    ),
    true,
  );
  assert.equal(
    matchesShortcut(
      { key: "p", ctrlKey: true, metaKey: false, altKey: false, shiftKey: false },
      "mod+k",
    ),
    false,
  );
});

test("renders accessible CommandPalette in modal, inline, loading, and empty states", () => {
  const closedHtml = renderToStaticMarkup(
    React.createElement(CommandPalette, {
      open: false,
      commands: sampleCommands,
    }),
  );
  assert.equal(closedHtml, "");

  const openHtml = renderToStaticMarkup(
    React.createElement(CommandPalette, {
      open: true,
      commands: sampleCommands,
      size: "lg",
    }),
  );

  assert.match(openHtml, /role="dialog"/);
  assert.match(openHtml, /aria-modal="true"/);
  assert.match(openHtml, /class="asapn-cmd asapn-cmd-lg"/);
  assert.match(openHtml, /role="combobox"/);
  assert.match(openHtml, /role="listbox"/);
  assert.match(openHtml, /3 results available/);
  assert.match(openHtml, /Open Dashboard/);
  assert.match(openHtml, /aria-disabled="true"/);

  const loadingHtml = renderToStaticMarkup(
    React.createElement(CommandPalette, {
      inline: true,
      commands: [],
      loading: true,
    }),
  );
  assert.match(loadingHtml, /asapn-cmd-inline/);
  assert.match(loadingHtml, /Loading commands\.\.\./);

  const emptyHtml = renderToStaticMarkup(
    React.createElement(CommandPalette, {
      inline: true,
      commands: [],
      emptyMessage: "Nothing matched.",
    }),
  );
  assert.match(emptyHtml, /Nothing matched\./);
});

test("supports compound CommandDialog subcomponents", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      CommandDialog,
      { open: true, size: "sm" },
      React.createElement(CommandInput, { placeholder: "Type..." }),
      React.createElement(
        CommandList,
        null,
        React.createElement(
          CommandGroup,
          { heading: "Actions" },
          React.createElement(
            CommandItem,
            { shortcut: ["Ctrl", "S"], description: "Save file" },
            "Save",
          ),
        ),
        React.createElement(CommandSeparator, null),
        React.createElement(CommandEmpty, null, "No matches"),
        React.createElement(CommandLoading, { label: "Fetching..." }),
        React.createElement(CommandShortcut, { keys: ["Esc"] }),
      ),
    ),
  );

  assert.match(html, /asapn-cmd-sm/);
  assert.match(html, /role="separator"/);
  assert.match(html, /Save file/);
  assert.match(html, /Fetching\.\.\./);
  assert.equal(getCommandPaletteClassName({ size: "sm", inline: true }), "asapn-cmd asapn-cmd-sm asapn-cmd-inline");
});
