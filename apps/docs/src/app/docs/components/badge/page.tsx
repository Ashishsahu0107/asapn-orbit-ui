import { Sparkles } from "lucide-react";
import { Badge } from "@asapn/react";
import { BadgePlayground } from "@/components/badge-playground";

export default function BadgeDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Badge</h1>
      <p className="docs-lead">
        Compact status indicators and labels built with <code>.asapn-badge</code> and{" "}
        <code>@asapn/react</code>. Supports seven semantic variants, soft/solid/outline styles,
        pill/rounded shapes, status dots, icons, and accessible dismissible controls.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Customize variants, appearances, sizes, shapes, and dismissible controls, then copy the
        React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <BadgePlayground />
      </div>

      <h2 id="variants">Variants &amp; Appearances</h2>
      <p>
        Combine seven semantic colors with <code>soft</code>, <code>solid</code>, and{" "}
        <code>outline</code> styles.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <div className="asapn-cluster asapn-justify-center">
          <Badge variant="primary">Primary</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="success" dot>
            Success
          </Badge>
          <Badge variant="warning" dot>
            Warning
          </Badge>
          <Badge variant="danger">Danger</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="neutral">Neutral</Badge>
        </div>
        <div className="asapn-cluster asapn-justify-center">
          <Badge variant="primary" appearance="solid">
            Solid
          </Badge>
          <Badge variant="success" appearance="solid">
            Deployed
          </Badge>
          <Badge variant="primary" appearance="outline">
            Outline
          </Badge>
          <Badge variant="warning" appearance="outline" shape="rounded">
            Rounded
          </Badge>
          <Badge variant="primary" leftIcon={<Sparkles size={11} />}>
            With icon
          </Badge>
        </div>
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Four size presets (<code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>)
        fit inline metadata, tables, and cards.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Badge variant="primary" size="xs">
          XS
        </Badge>
        <Badge variant="primary" size="sm">
          SM
        </Badge>
        <Badge variant="primary" size="md">
          MD
        </Badge>
        <Badge variant="primary" size="lg">
          LG
        </Badge>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Badge } from "@asapn/react";\n\n<Badge variant="success" dot>Operational</Badge>`}</code>
      </div>
    </article>
  );
}
