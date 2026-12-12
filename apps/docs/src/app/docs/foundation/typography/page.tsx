import { CopyCode, TokenReference } from "@/components/token-docs";

export default function TypographyPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">FOUNDATION</div>
      <h1>Typography</h1>
      <p className="docs-lead">Responsive type families and a consistent scale for display, headings, body copy, labels, and code.</p>
      <h2 id="typography">Type System</h2>
      <div className="type-preview">
        <div className="type-preview-hero">Aa</div>
        <div><h3>Manrope display</h3><p className="type-preview-body">DM Sans is used for clear, readable interface copy.</p></div>
      </div>
      <h2 id="scale">Font Sizes and Weights</h2>
      <TokenReference tokens={["--font-display","--font-body","--text-xs","--text-sm","--text-base","--text-lg","--text-2xl","--text-hero","--font-weight-medium","--font-weight-semibold","--font-weight-bold"]} />
      <h2 id="responsive">Heading and Body Styles</h2>
      <div className="type-specimens">
        <h3 style={{ fontSize: "var(--text-3xl)", letterSpacing: "var(--tracking-heading)", lineHeight: "var(--leading-snug)" }}>Heading style</h3>
        <p style={{ fontSize: "var(--text-base)", lineHeight: "var(--leading-normal)" }}>Body text uses responsive, accessible line height and neutral foreground tokens.</p>
      </div>
      <h2 id="usage">CSS Usage</h2>
      <CopyCode code={`.heading {\n  font-family: var(--font-display);\n  font-size: var(--text-3xl);\n  font-weight: var(--font-weight-bold);\n  line-height: var(--leading-snug);\n  letter-spacing: var(--tracking-heading);\n}`} />
    </article>
  );
}
