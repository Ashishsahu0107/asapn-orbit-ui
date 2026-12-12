import { CopyCode, TokenReference } from "@/components/token-docs";

export default function BlurPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">EFFECTS</div>
      <h1>Blur</h1>
      <p className="docs-lead">Blur and backdrop filters for overlays, glass surfaces, and ambient depth.</p>
      <h2 id="blur">Backdrop and Glass</h2>
      <div className="blur-preview"><div className="blur-shape one" /><div className="blur-shape two" /><div className="glass-preview">Glass surface</div></div>
      <TokenReference tokens={["--backdrop-blur","--glow-blur","--color-header-bg","--color-backdrop"]} />
      <CopyCode code={`.glass {\n  background: var(--color-header-bg);\n  backdrop-filter: var(--backdrop-blur);\n  border: var(--border-default);\n}`} />
    </article>
  );
}
