import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distRoot = path.resolve(__dirname, "../dist");

const requiredFiles = [
  "styles.css",
  "styles.min.css",
  "tokens.css",
  "themes.css",
  "base.css",
  "layout.css",
  "components.css",
  "utilities.css",
  "animations.css",
  "responsive.css",
];

for (const file of requiredFiles) {
  const full = path.join(distRoot, file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing built CSS file: ${file}`);
  }
  const content = fs.readFileSync(full, "utf8");
  if (content.trim().length === 0) {
    throw new Error(`Empty built CSS file: ${file}`);
  }
  if (/^\s*@import\s+/m.test(content)) {
    throw new Error(`Unresolved @import found in ${file}`);
  }
}

const fullStyles = fs.readFileSync(path.join(distRoot, "styles.css"), "utf8");
for (const marker of [
  ".asapn-theme-light",
  ".asapn-theme-dark",
  ".asapn-container",
  ".asapn-btn",
  ".asapn-fade-in",
]) {
  if (!fullStyles.includes(marker)) {
    throw new Error(`Expected selector "${marker}" missing from dist/styles.css`);
  }
}

console.log("CSS validation passed for all @asapn/core dist bundles.");
