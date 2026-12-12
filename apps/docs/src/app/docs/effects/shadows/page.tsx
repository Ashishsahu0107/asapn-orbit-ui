import { CopyCode, TokenReference } from "@/components/token-docs";

export default function ShadowsPage() {
  const tokens=["--shadow-xs","--shadow-sm","--shadow-md","--shadow-lg","--shadow-xl","--shadow-primary-sm"];
  return (
    <article className="docs-article">
      <div className="section-kicker">EFFECTS</div>
      <h1>Shadows</h1>
      <p className="docs-lead">Theme-aware elevation for cards, dropdowns, dialogs, focus states, and hover feedback.</p>
      <h2 id="shadows">Shadow Scale</h2>
      <div className="shadow-preview-grid">
        {tokens.map((token)=><div key={token} style={{boxShadow:`var(${token})`}}><code>{token}</code></div>)}
      </div>
      <TokenReference tokens={tokens} />
      <h2 id="usage">Live Usage</h2>
      <div className="shadow-usage"><div className="shadow-card">Card</div><div className="shadow-dropdown">Dropdown</div><div className="shadow-hover">Hover elevation</div></div>
      <CopyCode code={`.card { box-shadow: var(--shadow-sm); }\n.card:hover { box-shadow: var(--shadow-md); }\n.modal { box-shadow: var(--shadow-xl); }`} />
    </article>
  );
}
