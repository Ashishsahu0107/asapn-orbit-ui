import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import {
  tokens,
  colors,
  typography,
  spacing,
  breakpoints,
  shadows,
  radii,
  zIndex,
  transitions,
  opacity,
  themes,
} from "../dist/esm/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);

test("exports typed token categories in both ESM and CommonJS", () => {
  assert.equal(colors.primary, "var(--color-primary)");
  assert.equal(spacing[4], "var(--space-4)");
  assert.ok(typography.fontFamily.body.includes("DM Sans") || typography.fontFamily.body.includes("--font-body"));
  assert.equal(breakpoints.md, "768px");
  assert.equal(shadows.md, "var(--shadow-md)");
  assert.equal(radii.md, "var(--radius-md)");
  assert.equal(zIndex.overlay, "var(--z-overlay)");
  assert.equal(transitions.fast, "var(--transition-fast)");
  assert.equal(opacity[50], "0.5");
  assert.equal(tokens.color.primary, colors.primary);

  const cjs = require(path.join(pkgRoot, "dist/cjs/index.js"));
  assert.equal(cjs.colors.primary, colors.primary);
  assert.equal(cjs.breakpoints.lg, "1024px");
});

test("preserves consistent light and dark theme values across CSS and JS/JSON", () => {
  assert.equal(themes.light.primary, "#2563EB");
  assert.equal(themes.dark.primary, "#2563EB");
  assert.equal(themes.light.bg, "#FFFFFF");
  assert.equal(themes.dark.bg, "#0d0e14");

  const json = JSON.parse(fs.readFileSync(path.join(pkgRoot, "dist/tokens.json"), "utf8"));
  assert.equal(json.themes.light.primary, "#2563EB");
  assert.equal(json.themes.dark.primary, "#2563EB");
});

test("emits valid CSS token entrypoints with --color-* and --asapn-* variables", () => {
  const tokensCss = fs.readFileSync(path.join(pkgRoot, "dist/tokens.css"), "utf8");
  const cssEntry = fs.readFileSync(path.join(pkgRoot, "dist/css.css"), "utf8");

  assert.match(tokensCss, /--orbit-primary:\s*#2563EB/);
  assert.match(tokensCss, /--color-focus-ring:\s*var\(--color-primary\)/);
  assert.match(tokensCss, /--shadow-focus:/);
  assert.match(tokensCss, /:root\[data-theme="dark"\]/);
  assert.match(cssEntry, /--asapn-primary:\s*var\(--color-primary\)/);
  assert.match(cssEntry, /--asapn-text-inverse:\s*var\(--color-text-on-primary\)/);
  assert.match(cssEntry, /--asapn-radius-md:\s*var\(--radius-md\)/);
  assert.doesNotMatch(cssEntry, /^\s*@import\s+/m);
});
