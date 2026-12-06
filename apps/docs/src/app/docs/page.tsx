import Link from "next/link";
import { ArrowRight, BookOpen, Code2, Layers3 } from "lucide-react";

export default function DocsHomePage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">DOCUMENTATION</div>
      <h1>Introduction to ASAPN UI</h1>
      <p className="docs-lead">Welcome to ASAPN UI — a modern, developer-first UI framework for building consistent and thoughtful user interfaces.</p>
      <div className="docs-callout"><BookOpen size={18} /><p><b>Early preview</b><br />ASAPN UI is being built. This documentation structure is the starting point and will grow alongside the component library.</p></div>
      <h2 id="workflow">Designed to fit your workflow</h2>
      <p>Use class-based CSS for quick styling, or bring reusable React components into your application. Customize the visual system with design tokens that keep your product consistent.</p>
      <div className="docs-card-grid"><div><Code2 size={19} /><b>Simple to adopt</b><span>Start small and add components as your project needs them.</span></div><div><Layers3 size={19} /><b>Built as a system</b><span>Shared tokens and patterns keep interfaces visually aligned.</span></div></div>
      <h2 id="whats-next">What&apos;s next?</h2>
      <p>Start with installation, then explore foundations and components as they become available.</p>
      <Link className="docs-next" href="/docs/installation">Continue to installation <ArrowRight size={15} /></Link>
      <div id="installation" data-toc-label="Installation" className="docs-code"><div className="docs-code-top">TERMINAL <span>bash</span></div><code>npm install @asapn/core</code></div>
    </article>
  );
}
