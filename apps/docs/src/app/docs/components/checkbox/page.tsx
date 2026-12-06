import { Star } from "lucide-react";
import { Checkbox, CheckboxGroup } from "@asapn/react";
import { CheckboxPlayground } from "@/components/checkbox-playground";

export default function CheckboxDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Checkbox</h1>
      <p className="docs-lead">
        Accessible, semantic checkboxes and checkbox groups built with <code>.asapn-checkbox</code>{" "}
        and <code>@asapn/react</code>. Supports five sizes, indeterminate state, custom
        indicators, validation states, and full keyboard navigation.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Toggle sizes, indeterminate, disabled, required, and error states, then copy the React or
        HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <CheckboxPlayground />
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Five size presets (<code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>,{" "}
        <code>xl</code>) scale smoothly across compact toolbars and touch-friendly forms.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Checkbox size="xs" defaultChecked label="XS" />
        <Checkbox size="sm" defaultChecked label="SM" />
        <Checkbox size="md" defaultChecked label="MD" />
        <Checkbox size="lg" defaultChecked label="LG" />
        <Checkbox size="xl" defaultChecked label="XL" />
      </div>

      <h2 id="states">States &amp; Custom Icons</h2>
      <p>
        Supports checked, unchecked, indeterminate (<code>aria-checked=&quot;mixed&quot;</code>),
        disabled, error, and custom check icons.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Checkbox label="Unchecked default" />
        <Checkbox defaultChecked label="Checked default" />
        <Checkbox indeterminate label="Indeterminate selection" />
        <Checkbox disabled defaultChecked label="Disabled checked" />
        <Checkbox
          errorMessage="This field is required."
          required
          label="Error state"
        />
        <Checkbox
          defaultChecked
          checkIcon={<Star size={11} />}
          label="Custom check icon"
        />
      </div>

      <h2 id="group">Checkbox Group</h2>
      <p>
        Use <code>CheckboxGroup</code> for multi-selection lists with shared state, orientation,
        and group-level validation.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <CheckboxGroup
          label="Notification channels"
          defaultValue={["email", "in-app"]}
          orientation="horizontal"
          helperText="Choose how you want to receive updates."
        >
          <Checkbox value="email" label="Email" />
          <Checkbox value="in-app" label="In-app" />
          <Checkbox value="sms" label="SMS" />
        </CheckboxGroup>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Checkbox, CheckboxGroup } from "@asapn/react";\n\n<CheckboxGroup label="Permissions" defaultValue={["read"]}>\n  <Checkbox value="read" label="Read" />\n  <Checkbox value="write" label="Write" />\n</CheckboxGroup>`}</code>
      </div>
    </article>
  );
}
