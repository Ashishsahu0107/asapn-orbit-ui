import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");
const srcRoot = path.join(pkgRoot, "src");
const distRoot = path.join(pkgRoot, "dist");
const require = createRequire(import.meta.url);

function resolveImportPath(specifier, fromFile) {
  if (specifier.startsWith(".")) {
    return path.resolve(path.dirname(fromFile), specifier);
  }
  if (specifier.startsWith("@asapn/tokens/")) {
    const sub = specifier.slice("@asapn/tokens/".length);
    return path.resolve(pkgRoot, "../tokens/src", sub);
  }
  if (specifier === "@asapn/themes/themes.css") {
    return path.resolve(pkgRoot, "../themes/src/index.css");
  }
  if (specifier.startsWith("@asapn/themes/")) {
    const sub = specifier.slice("@asapn/themes/".length);
    return path.resolve(pkgRoot, "../themes/src", sub);
  }
  return require.resolve(specifier, { paths: [path.dirname(fromFile), pkgRoot] });
}

function bundleCss(entryFile, seen = new Set()) {
  const abs = path.resolve(entryFile);
  if (seen.has(abs)) return "";
  seen.add(abs);

  const raw = fs.readFileSync(abs, "utf8");
  const lines = raw.split(/\r?\n/);
  const out = [];

  for (const line of lines) {
    const match = /^\s*@import\s+["']([^"']+)["']\s*;\s*$/.exec(line);
    if (match) {
      const target = resolveImportPath(match[1], abs);
      if (!fs.existsSync(target)) {
        throw new Error(`Unresolved CSS import "${match[1]}" from ${abs}`);
      }
      const nested = bundleCss(target, seen);
      if (nested) out.push(nested);
    } else {
      out.push(line);
    }
  }

  return out.join("\n");
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function validateBraces(css, label) {
  let depth = 0;
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") depth -= 1;
    if (depth < 0) {
      throw new Error(`CSS validation failed in ${label}: unexpected '}' at index ${i}`);
    }
  }
  if (depth !== 0) {
    throw new Error(`CSS validation failed in ${label}: unclosed '{' (depth ${depth})`);
  }
}

const entries = [
  { out: "styles.css", src: "index.css", minify: true },
  { out: "tokens.css", src: "tokens/index.css" },
  { out: "themes.css", src: "themes/index.css" },
  { out: "base.css", src: "base/index.css" },
  { out: "layout.css", src: "layout/index.css" },
  { out: "components.css", src: "components/index.css" },
  { out: "utilities.css", src: "utilities/index.css" },
  { out: "animations.css", src: "animations/index.css" },
  { out: "responsive.css", src: "responsive/index.css" },
];

fs.mkdirSync(distRoot, { recursive: true });

for (const entry of entries) {
  const bundled = bundleCss(path.join(srcRoot, entry.src));
  validateBraces(bundled, entry.out);
  fs.writeFileSync(path.join(distRoot, entry.out), `${bundled.trim()}\n`, "utf8");

  if (entry.minify) {
    const min = minifyCss(bundled);
    validateBraces(min, "styles.min.css");
    fs.writeFileSync(path.join(distRoot, "styles.min.css"), `${min}\n`, "utf8");
  }
}

console.log(`Built ${entries.length} CSS bundles + styles.min.css into packages/core/dist`);
