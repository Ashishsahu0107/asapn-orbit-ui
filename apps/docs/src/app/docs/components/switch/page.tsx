import { Switch } from "@asapn/react";
import { SwitchPlayground } from "@/components/switch-playground";

export default function SwitchDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Switch</h1>
      <p className="docs-lead">
        Accessible binary toggle switches built with <code>.asapn-switch</code>,{" "}
        <code>role=&quot;switch&quot;</code>, and <code>@asapn/react</code>. Supports five sizes,
        left/right label positioning, smooth thumb transitions, and native form behavior.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Toggle sizes, label positioning, disabled, required, and error states, then copy the
        React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <SwitchPlayground />
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Five size presets (<code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>,{" "}
        <code>xl</code>) scale track width, height, and thumb dimensions proportionally.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Switch size="xs" defaultChecked label="XS" />
        <Switch size="sm" defaultChecked label="SM" />
        <Switch size="md" defaultChecked label="MD" />
        <Switch size="lg" defaultChecked label="LG" />
        <Switch size="xl" defaultChecked label="XL" />
      </div>

      <h2 id="states-positioning">Label Positioning &amp; States</h2>
      <p>
        Supports left or right label alignment, descriptions, helper text, disabled state, and
        validation errors.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Switch
          label="Right label (default)"
          description="Standard toggle alignment"
        />
        <Switch
          labelPosition="left"
          defaultChecked
          label="Left label"
          description="Great for settings rows"
        />
        <Switch
          disabled
          defaultChecked
          label="Disabled on"
        />
        <Switch
          errorMessage="Consent is required to continue."
          required
          label="Error state"
        />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Switch } from "@asapn/react";\n\n<Switch label="Dark mode" labelPosition="left" defaultChecked />`}</code>
      </div>
    </article>
  );
}
