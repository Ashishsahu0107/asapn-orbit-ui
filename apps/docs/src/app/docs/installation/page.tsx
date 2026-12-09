import Link from "next/link";
import { ArrowRight, PackageCheck, Terminal } from "lucide-react";

export default function InstallationPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">GETTING STARTED</div>
      <h1>Installation</h1>
      <p className="docs-lead">
        Install <code>@asapn/react</code> and <code>@asapn/core</code> to use accessible,
        tree-shakeable React components with framework-independent CSS tokens.
      </p>

      <h2 id="packages">Install packages</h2>
      <p>
        Install both the React component library and the core CSS framework (React 18 and React 19
        are supported as peer dependencies).
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          TERMINAL <span>bash</span>
        </div>
        <code>npm install @asapn/react @asapn/core</code>
      </div>

      <h2 id="import-styles">Import the core stylesheet</h2>
      <p>
        Import <code>@asapn/core/styles.css</code> once in your application entry point (or{" "}
        <code>@import &quot;@asapn/core/styles.css&quot;;</code> inside your global CSS).
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          APP.TSX <span>tsx</span>
        </div>
        <code>{`import "@asapn/core/styles.css";
import { Button, Card, Input } from "@asapn/react";`}</code>
      </div>

      <h2 id="subpath-imports">Tree-shaking &amp; subpath imports</h2>
      <p>
        <code>@asapn/react</code> sets <code>sideEffects: false</code> and exports ESM, CommonJS,
        and TypeScript declarations for both the root entry and individual component subpaths.
      </p>
      <div className="docs-code">
        <div className="docs-code-top">
          SUBPATH <span>tsx</span>
        </div>
        <code>{`import { Button } from "@asapn/react/button";
import { Modal, ModalHeader, ModalContent } from "@asapn/react/modal";
import { DatePicker } from "@asapn/react/date-picker";`}</code>
      </div>

      <h2 id="rsc">React Server Components</h2>
      <p>
        Interactive components (such as <code>Modal</code>, <code>DropdownMenu</code>,{" "}
        <code>Tabs</code>, <code>Accordion</code>, <code>DatePicker</code>,{" "}
        <code>CommandPalette</code>, and <code>Toaster</code>) include the{" "}
        <code>&quot;use client&quot;</code> directive and can be imported directly into Next.js App
        Router pages.
      </p>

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
