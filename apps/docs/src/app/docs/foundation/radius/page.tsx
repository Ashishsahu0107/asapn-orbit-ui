import { CopyCode, TokenReference } from "@/components/token-docs";

export default function RadiusPage() {
  const tokens=["--radius-xs","--radius-sm","--radius-md","--radius-lg","--radius-xl","--radius-2xl","--radius-full"];
  return (
    <article className="docs-article">
      <div className="section-kicker">FOUNDATION</div>
      <h1>Radius</h1>
      <p className="docs-lead">A border radius scale for controls, cards, panels, and pill-shaped elements.</p>
      <h2 id="radius">Radius Scale</h2>
      <div className="radius-preview-grid">
        {tokens.map((token) => <div key={token}><span style={{ borderRadius:`var(${token})` }} /><code>{token}</code></div>)}
      </div>
      <TokenReference tokens={tokens} />
      <CopyCode code={`.card {\n  border-radius: var(--radius-card);\n}\n.avatar {\n  border-radius: var(--radius-full);\n}`} />
    </article>
  );
}
