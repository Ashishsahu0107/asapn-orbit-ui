import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ComponentShowcase } from "@/components/component-showcase";

export default function ComponentsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Component Library</h1>
      <p className="docs-lead">
        Minimal, accessible interface primitives styled through centralized CSS variables.
        Explore live interactive previews and copyable JSX examples below.
      </p>

      <h2 id="interactive-preview">Interactive Preview</h2>
      <p>
        Switch between Buttons, Inputs, Cards, Badges, and Alerts to inspect states, variants,
        and markup.
      </p>
      <div className="docs-showcase-wrap">
        <ComponentShowcase />
      </div>

      <h2 id="conventions">Class &amp; Token Conventions</h2>
      <p>
        Every component inherits surface, border, typography, and focus tokens from{" "}
        <code>@asapn/tokens</code>, ensuring visual consistency across Light and Dark themes.
      </p>

      <Link className="docs-next" href="/docs/customization">
        Continue to Customization <ArrowRight size={15} />
      </Link>
    </article>
  );
}
