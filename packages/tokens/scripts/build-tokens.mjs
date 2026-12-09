import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");
const srcRoot = path.join(pkgRoot, "src");
const distRoot = path.join(pkgRoot, "dist");

fs.mkdirSync(path.join(distRoot, "cjs"), { recursive: true });
fs.writeFileSync(
  path.join(distRoot, "cjs/package.json"),
  JSON.stringify({ type: "commonjs" }, null, 2) + "\n",
  "utf8",
);

const tokensCss = fs.readFileSync(path.join(srcRoot, "tokens.css"), "utf8");
fs.writeFileSync(path.join(distRoot, "tokens.css"), tokensCss, "utf8");

const cssEntry = fs.readFileSync(path.join(srcRoot, "css.css"), "utf8");
const bundledCss = cssEntry.replace(/^\s*@import\s+["']\.\/tokens\.css["'];\s*$/m, tokensCss);
fs.writeFileSync(path.join(distRoot, "css.css"), bundledCss, "utf8");

const esmEntry = pathToFileURL(path.join(distRoot, "esm/index.js")).href;
const { tokens } = await import(esmEntry);
fs.writeFileSync(
  path.join(distRoot, "tokens.json"),
  JSON.stringify(tokens, null, 2) + "\n",
  "utf8",
);

console.log("Built @asapn/tokens CSS, ESM, CJS, and tokens.json into packages/tokens/dist");
