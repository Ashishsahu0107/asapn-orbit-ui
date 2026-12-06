import Link from "next/link";
import { ArrowRight, SlidersHorizontal } from "lucide-react";

export default function CustomizationPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">CUSTOMIZATION</div>
      <h1>Customization</h1>
      <p className="docs-lead">
        Tailor ASAPN UI to your brand without rewriting component styles. Override CSS variables
        at the root or scope them to any container.
      </p>

      <h2 id="override-tokens">Override global tokens</h2>
      <p>
        Redefine accent colors, radii, or font families in your own stylesheet after importing{" "}
        <code>@asapn/tokens/tokens.css</code>.
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          CUSTOM.CSS <span>css</span>
        </div>
        <code>
          {`:root { --color-primary: #4f46e5; --radius-lg: 12px; }`}
        </code>
      </div>

      <h2 id="scoped-tokens">Scoped overrides</h2>
      <div className="docs-callout">
        <SlidersHorizontal size={18} />
        <p>
          <b>Scoped theming</b>
          <br />
          Because components read CSS custom properties at runtime, wrapping any section in a
          class that overrides <code>--color-primary</code> or <code>--radius-card</code> updates
          nested components immediately.
        </p>
      </div>

      <Link className="docs-next" href="/docs/themes">
        Continue to Themes <ArrowRight size={15} />
      </Link>
    </article>
  );
}
