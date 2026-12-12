import { CopyCode, TokenReference } from "@/components/token-docs";

export default function SpacingPage() {
  const tokens = ["--space-1","--space-2","--space-3","--space-4","--space-6","--space-8","--space-12","--space-16","--space-24"];
  return (
    <article className="docs-article">
      <div className="section-kicker">FOUNDATION</div>
      <h1>Spacing</h1>
      <p className="docs-lead">A 4px-based scale for consistent padding, margin, gap, and responsive layout rhythm.</p>
      <h2 id="spacing">Spacing Scale</h2>
      <div className="spacing-preview">
        {tokens.map((token) => <div key={token}><span style={{ width: `var(${token})` }} /><code>{token}</code></div>)}
      </div>
      <TokenReference tokens={tokens} />
      <h2 id="usage">CSS Usage</h2>
      <CopyCode code={`.panel {\n  display: flex;\n  gap: var(--space-4);\n  padding: var(--space-6);\n  margin-block: var(--space-8);\n}`} />
    </article>
  );
}
