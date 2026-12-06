import Link from "next/link";
import { ArrowRight, Layers3, Palette, Ruler, Type } from "lucide-react";

export default function FoundationsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">FOUNDATIONS</div>
      <h1>Design Foundations</h1>
      <p className="docs-lead">
        ASAPN UI is built on a centralized token architecture in <code>@asapn/tokens</code>.
        Every color, font, space, border, radius, shadow, and transition is defined once.
      </p>

      <h2 id="colors">Colors</h2>
      <p>
        Semantic surface, text, border, and brand accent variables adapt automatically between
        Light and Dark themes without hardcoding values in components.
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          COLOR TOKENS <span>css</span>
        </div>
        <code>
          --color-bg · --color-surface · --color-text · --color-primary · --color-border
        </code>
      </div>

      <h2 id="typography">Typography</h2>
      <p>
        Manrope powers display headings with tight tracking, while DM Sans provides clean,
        readable body copy and UI labels.
      </p>
      <div className="docs-card-grid">
        <div>
          <Type size={19} />
          <b>Display &amp; Body</b>
          <span>
            <code>--font-display</code> (Manrope) and <code>--font-body</code> (DM Sans).
          </span>
        </div>
        <div>
          <Ruler size={19} />
          <b>Type Scale</b>
          <span>
            Consistent scale from <code>--text-3xs</code> to <code>--text-hero</code>.
          </span>
        </div>
      </div>

      <h2 id="spacing-elevation">Spacing, Radii &amp; Shadows</h2>
      <p>
        Layout rhythm uses a predictable spacing scale (<code>--space-1</code> through{" "}
        <code>--space-28</code>), paired with subtle border radii and theme-tuned elevation
        shadows.
      </p>
      <div className="docs-card-grid">
        <div>
          <Palette size={19} />
          <b>Borders &amp; Radii</b>
          <span>
            <code>--border-default</code>, <code>--radius-sm</code> through{" "}
            <code>--radius-3xl</code>.
          </span>
        </div>
        <div>
          <Layers3 size={19} />
          <b>Motion &amp; Elevation</b>
          <span>
            <code>--shadow-xs</code> to <code>--shadow-xl</code> and{" "}
            <code>--transition-theme</code>.
          </span>
        </div>
      </div>

      <Link className="docs-next" href="/docs/components">
        Continue to Components <ArrowRight size={15} />
      </Link>
    </article>
  );
}
