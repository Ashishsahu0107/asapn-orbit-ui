import Link from "next/link";
import { ArrowRight, PackageCheck, Terminal } from "lucide-react";

export default function InstallationPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">GETTING STARTED</div>
      <h1>Installation</h1>
      <p className="docs-lead">
        Add ASAPN UI tokens and core styles to your project in minutes. Start with the token
        package and import it into your global stylesheet.
      </p>

      <h2 id="packages">Install packages</h2>
      <p>
        Install the design tokens package from your workspace or package manager to access all
        centralized CSS variables.
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          TERMINAL <span>bash</span>
        </div>
        <code>npm install @asapn/tokens @asapn/core</code>
      </div>

      <h2 id="import-tokens">Import the stylesheet</h2>
      <p>
        Import the token stylesheet once at the top of your application entry CSS so every
        component and utility shares the same visual primitives.
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          GLOBALS.CSS <span>css</span>
        </div>
        <code>@import &quot;@asapn/tokens/tokens.css&quot;;</code>
      </div>

      <h2 id="next-steps">Next steps</h2>
      <div className="docs-card-grid">
        <div>
          <PackageCheck size={19} />
          <b>Explore foundations</b>
          <span>Review the color, typography, spacing, and elevation tokens.</span>
        </div>
        <div>
          <Terminal size={19} />
          <b>Configure themes</b>
          <span>Enable Light and Dark mode with zero-flash initialization.</span>
        </div>
      </div>

      <Link className="docs-next" href="/docs/foundations">
        Continue to Foundations <ArrowRight size={15} />
      </Link>
    </article>
  );
}
