import Link from "next/link";
import { ArrowRight, Moon, Sun } from "lucide-react";

export default function ThemesPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">THEMES</div>
      <h1>Light &amp; Dark Themes</h1>
      <p className="docs-lead">
        ASAPN UI supports Light and Dark modes out of the box using CSS variable overrides on{" "}
        <code>:root[data-theme=&quot;dark&quot;]</code>, persisted preference, and zero-flash
        initialization.
      </p>

      <h2 id="how-it-works">How theming works</h2>
      <div className="docs-card-grid">
        <div>
          <Sun size={19} />
          <b>Light theme default</b>
          <span>
            Defined on <code>:root</code> with <code>color-scheme: light</code>.
          </span>
        </div>
        <div>
          <Moon size={19} />
          <b>Dark theme override</b>
          <span>
            Activated via <code>data-theme=&quot;dark&quot;</code> on <code>&lt;html&gt;</code>.
          </span>
        </div>
      </div>

      <h2 id="flash-prevention">Preventing theme flash</h2>
      <p>
        An inline initialization script in the document head reads{" "}
        <code>localStorage.getItem(&quot;asapn-theme&quot;)</code> or falls back to{" "}
        <code>prefers-color-scheme: dark</code> before first paint.
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          THEME HOOK <span>tsx</span>
        </div>
        <code>{`const { theme, setTheme, toggleTheme } = useTheme();`}</code>
      </div>

      <Link className="docs-next" href="/docs">
        Back to Introduction <ArrowRight size={15} />
      </Link>
    </article>
  );
}
