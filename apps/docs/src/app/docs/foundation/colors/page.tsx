import { CopyCode, TokenReference } from "@/components/token-docs";

export default function ColorsPage() {
  const tokens = [
    "--color-primary", "--color-primary-strong", "--color-primary-soft",
    "--color-success", "--color-warning", "--color-info", "--color-danger",
    "--color-bg", "--color-surface", "--color-surface-soft", "--color-text",
    "--color-text-muted", "--color-border", "--color-border-strong",
  ];
  return (
    <article className="docs-article">
      <div className="section-kicker">FOUNDATION</div>
      <h1>Colors</h1>
      <p className="docs-lead">A centralized palette for brand actions, semantic states, surfaces, text, and borders across both themes.</p>
      <h2 id="color">Color Palette</h2>
      <div className="color-preview-grid">
        {["--color-primary","--color-success","--color-warning","--color-info","--color-danger","--color-bg","--color-surface","--color-text","--color-border"].map((token) => (
          <div className="color-preview" key={token}>
            <span className="color-preview-swatch" style={{ background: `var(${token})` }} />
            <code>{token}</code>
          </div>
        ))}
      </div>
      <h2 id="theme-values">Light and Dark Themes</h2>
      <p>Brand, surface, text, and semantic variables change automatically when <code>data-theme=&quot;dark&quot;</code> is applied.</p>
      <TokenReference tokens={tokens} />
      <h2 id="usage">CSS Usage</h2>
      <CopyCode code={`.button-primary {\n  color: var(--color-text-on-primary);\n  background: var(--color-primary);\n  border: var(--border-width-thin) solid var(--color-primary);\n}`} />
    </article>
  );
}
