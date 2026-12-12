import { CopyCode } from "@/components/token-docs";

export default function SpacingExamplesPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">FOUNDATION</div>
      <h1>Spacing Examples</h1>
      <p className="docs-lead">Practical combinations for cards, sections, forms, and page layouts.</p>
      <h2 id="spacing-example">Practical Combinations</h2>
      <div className="spacing-example-grid">
        <div className="spacing-example-card"><span className="spacing-example-icon" /><b>Card</b><p>16px padding, 12px internal gap</p></div>
        <div className="spacing-example-section"><b>Section</b><p>32px top and bottom, 24px content gap</p></div>
        <div className="spacing-example-form"><label>Form field</label><input aria-label="Example" placeholder="value" /></div>
      </div>
      <CopyCode code={`.card { padding: var(--space-4); gap: var(--space-3); }\n.section { padding-block: var(--space-8); }\n.form { display: grid; gap: var(--space-3); }`} />
    </article>
  );
}
