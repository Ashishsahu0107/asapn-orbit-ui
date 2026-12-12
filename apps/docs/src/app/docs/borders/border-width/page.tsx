import { CopyCode, TokenReference } from "@/components/token-docs";

export default function BorderWidthPage() {
  const tokens=["--border-width-thin","--border-width-medium"];
  return (
    <article className="docs-article">
      <div className="section-kicker">BORDERS</div>
      <h1>Border Width</h1>
      <p className="docs-lead">Thin and medium widths for controls, surfaces, focus states, and emphasized boundaries.</p>
      <h2 id="border-width">Width Scale</h2>
      <div className="border-preview-grid"><div style={{borderWidth:"var(--border-width-thin)"}}><code>Thin · var(--border-width-thin)</code></div><div style={{borderWidth:"var(--border-width-medium)"}}><code>Medium · var(--border-width-medium)</code></div></div>
      <TokenReference tokens={tokens} />
      <CopyCode code={`.control { border: var(--border-default); }\n.control:focus-visible { border-width: var(--border-width-medium); }`} />
    </article>
  );
}
