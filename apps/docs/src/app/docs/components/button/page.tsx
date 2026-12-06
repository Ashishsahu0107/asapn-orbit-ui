import { ArrowRight, Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@asapn/react";
import { ButtonPlayground } from "@/components/button-playground";

export default function ButtonDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Button</h1>
      <p className="docs-lead">
        Accessible, token-driven action triggers built with <code>.asapn-btn</code> and{" "}
        <code>@asapn/react</code>. Supports seven semantic variants, five sizes, loading and
        disabled states, and leading/trailing icons.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Configure variants, sizes, icons, and states below, then copy the generated React or
        plain HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <ButtonPlayground />
      </div>

      <h2 id="variants">Variants</h2>
      <p>
        Use semantic variants to communicate action hierarchy across Light and Dark themes.
      </p>
      <div className="showcase-canvas asapn-mt-4 asapn-justify-center">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="success">Success</Button>
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Five proportional size presets (<code>xs</code>, <code>sm</code>, <code>md</code>,{" "}
        <code>lg</code>, <code>xl</code>) align cleanly with form controls and toolbars.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Button size="xs">Extra Small</Button>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="xl">Extra Large</Button>
      </div>

      <h2 id="states">States &amp; Icons</h2>
      <p>
        Built-in loading, disabled, full-width, and leading/trailing icon support with keyboard
        focus rings and reduced-motion awareness.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <div className="asapn-cluster asapn-justify-center">
          <Button loading>Saving</Button>
          <Button loading loadingText="Submitting...">
            Submit
          </Button>
          <Button disabled>Disabled</Button>
          <Button variant="primary" leftIcon={<Plus size={15} />}>
            New project
          </Button>
          <Button variant="outline" rightIcon={<ArrowRight size={15} />}>
            Continue
          </Button>
          <Button variant="danger" leftIcon={<Trash2 size={15} />}>
            Delete
          </Button>
          <Button variant="success" leftIcon={<Check size={15} />}>
            Confirm
          </Button>
        </div>
        <Button variant="secondary" fullWidth>
          Full-width action
        </Button>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Button } from "@asapn/react";\n\n<Button variant="primary" size="md">Get started</Button>`}</code>
      </div>
    </article>
  );
}
