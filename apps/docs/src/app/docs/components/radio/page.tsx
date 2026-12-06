import { Radio, RadioGroup } from "@asapn/react";
import { RadioPlayground } from "@/components/radio-playground";

export default function RadioDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Radio</h1>
      <p className="docs-lead">
        Accessible single-selection radio controls and radio groups built with{" "}
        <code>.asapn-radio</code> and <code>@asapn/react</code>. Supports five sizes,
        descriptions, horizontal/vertical layouts, and native arrow-key navigation.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test sizes, orientation, disabled, required, and error states, then copy the React or
        HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <RadioPlayground />
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Five size presets (<code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>,{" "}
        <code>xl</code>) keep radio controls proportional across any layout.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Radio name="size-demo" size="xs" defaultChecked label="XS" />
        <Radio name="size-demo" size="sm" label="SM" />
        <Radio name="size-demo" size="md" label="MD" />
        <Radio name="size-demo" size="lg" label="LG" />
        <Radio name="size-demo" size="xl" label="XL" />
      </div>

      <h2 id="group-layouts">Group Layouts &amp; States</h2>
      <p>
        Use <code>RadioGroup</code> for vertical or horizontal single selection with shared{" "}
        <code>name</code>, validation, and disabled state propagation.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <RadioGroup
          label="Billing cycle"
          orientation="horizontal"
          defaultValue="annual"
          helperText="Save 20% with annual billing."
        >
          <Radio value="monthly" label="Monthly" />
          <Radio value="annual" label="Annual" />
        </RadioGroup>

        <RadioGroup
          label="Deployment region"
          errorMessage="Please select an available region."
          required
        >
          <Radio value="us" label="US East" description="Low latency for North America" />
          <Radio value="eu" label="EU Central" description="GDPR-compliant region" />
          <Radio value="ap" label="Asia Pacific" disabled description="Maintenance in progress" />
        </RadioGroup>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Radio, RadioGroup } from "@asapn/react";\n\n<RadioGroup label="Theme" defaultValue="light">\n  <Radio value="light" label="Light" />\n  <Radio value="dark" label="Dark" />\n</RadioGroup>`}</code>
      </div>
    </article>
  );
}
