import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as asapnReact from "../dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");
const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
const require = createRequire(import.meta.url);

const EXPECTED_COMPONENTS = [
  "Button",
  "Input",
  "Textarea",
  "Select",
  "Checkbox",
  "Radio",
  "Switch",
  "Badge",
  "Alert",
  "Avatar",
  "Card",
  "Modal",
  "DropdownMenu",
  "Tooltip",
  "Popover",
  "Tabs",
  "Accordion",
  "Breadcrumb",
  "Pagination",
  "Progress",
  "Skeleton",
  "Spinner",
  "Toast",
  "Toaster",
  "NotificationCenter",
  "CommandPalette",
  "DatePicker",
  "Calendar",
  "TimePicker",
  "Slider",
  "ToggleGroup",
  "RadioCardGroup",
  "RadioCard",
  "ChoiceCardGroup",
  "ChoiceCard",
  "FileUpload",
  "FileDropzone",
  "ImageUpload",
  "AvatarUpload",
  "DataTable",
];

test("package.json has valid publishing metadata, sideEffects, and React 18/19 peerDependencies", () => {
  assert.equal(pkgJson.name, "@asapn/react");
  assert.equal(pkgJson.version, "0.1.0");
  assert.equal(pkgJson.private, undefined);
  assert.equal(pkgJson.sideEffects, false);
  assert.equal(pkgJson.peerDependencies.react, "^18.0.0 || ^19.0.0");
  assert.equal(pkgJson.peerDependencies["react-dom"], "^18.0.0 || ^19.0.0");
  assert.ok(pkgJson.dependencies["@asapn/core"]);
});

test("root entry exports all components and does not bundle React", () => {
  for (const name of EXPECTED_COMPONENTS) {
    assert.ok(asapnReact[name], `Missing export: ${name}`);
  }

  const buttonDist = fs.readFileSync(path.join(pkgRoot, "dist/components/button.js"), "utf8");
  assert.match(buttonDist, /from\s+["']react["']/);
  assert.ok(buttonDist.length < 10000);
});

test("all component subpath exports resolve in both ESM and CommonJS with declarations", async () => {
  const subpaths = Object.keys(pkgJson.exports).filter((k) => k !== ".");
  assert.ok(subpaths.includes("./slider"));
  assert.ok(subpaths.includes("./toggle-group"));
  assert.ok(subpaths.includes("./choice-card"));
  assert.ok(subpaths.includes("./file-upload"));
  assert.ok(subpaths.includes("./data-table"));
  assert.equal(subpaths.length, 33);

  for (const sub of subpaths) {
    const entry = pkgJson.exports[sub];
    assert.ok(fs.existsSync(path.join(pkgRoot, entry.types)), `Missing types for ${sub}`);
    assert.ok(fs.existsSync(path.join(pkgRoot, entry.import)), `Missing ESM for ${sub}`);
    assert.ok(fs.existsSync(path.join(pkgRoot, entry.require)), `Missing CJS for ${sub}`);

    const esmMod = await import(path.join(pkgRoot, entry.import).replace(/\\/g, "/").replace(/^([A-Za-z]:)/, "file:///$1"));
    const cjsMod = require(path.join(pkgRoot, entry.require));
    assert.ok(Object.keys(esmMod).length > 0, `Empty ESM module for ${sub}`);
    assert.ok(Object.keys(cjsMod).length > 0, `Empty CJS module for ${sub}`);
  }
});
