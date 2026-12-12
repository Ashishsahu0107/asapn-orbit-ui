import { CopyCode } from "@/components/token-docs";

export default function BorderStylePage() {
  const styles=["solid","dashed","dotted","double","none"];
  return (
    <article className="docs-article">
      <div className="section-kicker">BORDERS</div>
      <h1>Border Style</h1>
      <p className="docs-lead">Use style deliberately for hierarchy, separators, upload areas, and emphasis.</p>
      <h2 id="border-style">Style Examples</h2>
      <div className="border-style-grid">{styles.map((style)=><div key={style} style={{borderStyle:style,borderColor:"var(--color-border-strong)"}}><code>{style}</code></div>)}</div>
      <CopyCode code={`.upload-zone {\n  border: var(--border-width-medium) dashed var(--color-primary-border);\n}\n.no-border { border: none; }`} />
    </article>
  );
}
