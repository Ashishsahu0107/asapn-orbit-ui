import { Alert, Button } from "@asapn/react";
import { AlertPlayground } from "@/components/alert-playground";

export default function AlertDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Alert</h1>
      <p className="docs-lead">
        Contextual status and feedback banners built with <code>.asapn-alert</code> and{" "}
        <code>@asapn/react</code>. Uses <code>role=&quot;alert&quot;</code> for urgent warnings
        and errors, and <code>role=&quot;status&quot;</code> for informational updates.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Customize variants, fill styles, sizes, borders, actions, and dismissible controls, then
        copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <AlertPlayground />
      </div>

      <h2 id="variants">Variants &amp; Appearances</h2>
      <p>
        Six semantic variants (<code>primary</code>, <code>success</code>, <code>warning</code>,{" "}
        <code>danger</code>, <code>info</code>, <code>neutral</code>) with <code>soft</code>,{" "}
        <code>solid</code>, and <code>outline</code> styles.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Alert
          variant="info"
          title="Documentation updated"
          description="New token guides are available."
        />
        <Alert
          variant="success"
          title="Deployment complete"
          description="Production build finished with zero warnings."
        />
        <Alert
          variant="warning"
          title="Token deprecation"
          description="Review custom overrides before upgrading."
        />
        <Alert
          variant="danger"
          appearance="solid"
          title="Action required"
          description="API key verification failed."
          actions={
            <Button size="xs" variant="secondary">
              Retry
            </Button>
          }
        />
      </div>

      <h2 id="sizes-modes">Sizes &amp; Icon-only Mode</h2>
      <p>
        Choose <code>sm</code>, <code>md</code>, or <code>lg</code>, or use <code>iconOnly</code>{" "}
        for compact status indicators.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Alert variant="success" size="sm" iconOnly title="All systems operational" />
        <Alert variant="warning" size="sm" iconOnly title="Degraded performance" />
        <Alert variant="danger" size="sm" iconOnly title="Service outage" />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Alert } from "@asapn/react";\n\n<Alert variant="success" title="Saved" description="Your preferences were updated." dismissible />`}</code>
      </div>
    </article>
  );
}
