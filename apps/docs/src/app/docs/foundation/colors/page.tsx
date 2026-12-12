import { CopyCode, TokenReference } from "@/components/token-docs";

export default function ColorsPage() {
  const tokens = [
    "--orbit-text-primary", "--orbit-text-secondary", "--orbit-surface-default", "--orbit-surface-muted",
    "--orbit-primary", "--orbit-primary-hover", "--orbit-primary-deep", "--orbit-primary-light", "--orbit-primary-pale",
    "--orbit-success", "--orbit-success-dark", "--orbit-success-deep", "--orbit-success-light", "--orbit-success-tint",
    "--orbit-warning", "--orbit-warning-dark", "--orbit-warning-deep", "--orbit-warning-light", "--orbit-warning-tint",
    "--orbit-error", "--orbit-error-dark", "--orbit-error-deep", "--orbit-error-light", "--orbit-error-tint",
    "--orbit-info", "--orbit-info-dark", "--orbit-info-deep", "--orbit-info-light", "--orbit-info-tint",
    "--orbit-accent", "--orbit-accent-dark", "--orbit-accent-deep", "--orbit-accent-light", "--orbit-accent-tint",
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
        {["--orbit-primary","--orbit-success","--orbit-warning","--orbit-error","--orbit-info","--orbit-surface-default","--orbit-surface-muted","--orbit-text-primary","--orbit-accent"].map((token) => (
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
