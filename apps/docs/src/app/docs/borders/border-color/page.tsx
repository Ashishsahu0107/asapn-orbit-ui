import { CopyCode, TokenReference } from "@/components/token-docs";

export default function BorderColorPage() {
  const tokens=["--color-border","--color-border-strong","--color-primary-border","--color-primary-border-hover"];
  return (
    <article className="docs-article">
      <div className="section-kicker">BORDERS</div>
      <h1>Border Color</h1>
      <p className="docs-lead">Neutral, strong, primary, and focus border colors that adapt to the active theme.</p>
      <h2 id="border-color">Color Scale</h2>
      <div className="border-preview-grid">{tokens.map((token)=><div key={token} style={{borderColor:`var(${token})`}}><code>{token}</code></div>)}</div>
      <TokenReference tokens={tokens} />
      <CopyCode code={`.panel {\n  border: var(--border-width-thin) solid var(--color-border);\n}\n.panel:hover { border-color: var(--color-border-strong); }`} />
    </article>
  );
}
