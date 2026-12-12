import { Globe, Mail, Phone, Search } from "lucide-react";
import { Input } from "@asapn/react";
import { InputPlayground } from "@/components/input-playground";
import {
  ComponentApi,
  ComponentImport,
  LiveComponentPreview,
  ReusableCode,
  UsageGuidelines,
} from "@/components/component-documentation";

export default function InputDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Input</h1>
      <p className="docs-lead">
        Accessible, token-driven form inputs built with <code>.asapn-input</code> and{" "}
        <code>@asapn/react</code>. Supports seven HTML input types, five sizes, validation states,
        leading/trailing icons, and built-in password visibility toggling.
      </p>

      <ComponentImport code={`import { Input } from "@asapn/react";`} />

      <LiveComponentPreview>
        <InputPlayground />
      </LiveComponentPreview>

      <ReusableCode
        code={`import { useState } from "react";
import { Input } from "@asapn/react";

export default function InputExample() {
  const [email, setEmail] = useState("");

  return (
    <Input
      type="email"
      size="md"
      label="Email"
      placeholder="you@asapn.dev"
      value={email}
      onChange={(event) => setEmail(event.target.value)}
      helperText="We will never share your email."
      fullWidth
      required
    />
  );
}`}
      />

      <ComponentApi>
        <table className="component-api-table">
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td><code>type</code></td><td><code>InputType</code></td><td><code>text</code></td><td>HTML input type.</td></tr>
            <tr><td><code>size</code></td><td><code>InputSize</code></td><td><code>md</code></td><td>Control height and typography.</td></tr>
            <tr><td><code>state</code></td><td><code>InputState</code></td><td><code>default</code></td><td>Validation appearance.</td></tr>
            <tr><td><code>label</code></td><td><code>ReactNode</code></td><td>-</td><td>Accessible field label.</td></tr>
            <tr><td><code>fullWidth</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Expands the field to its container.</td></tr>
          </tbody>
        </table>
      </ComponentApi>

      <UsageGuidelines>
        <p>Use labels for every input, pair validation messages with <code>errorMessage</code>, and manage editable values with controlled React state.</p>
      </UsageGuidelines>

      <h2 id="types">Input Types &amp; Icons</h2>
      <p>
        Supports <code>text</code>, <code>email</code>, <code>password</code>, <code>number</code>,{" "}
        <code>search</code>, <code>tel</code>, and <code>url</code> with optional leading and
        trailing icons.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Input
          type="email"
          label="Email"
          placeholder="you@asapn.dev"
          leftIcon={<Mail size={15} />}
          fullWidth
          required
        />
        <Input
          type="password"
          label="Password"
          defaultValue="asapn-design-system"
          helperText="Click the eye icon to toggle visibility."
          fullWidth
        />
        <Input
          type="search"
          label="Search"
          placeholder="Search components..."
          leftIcon={<Search size={15} />}
          fullWidth
        />
        <div className="asapn-cols-2 asapn-w-full">
          <Input
            type="tel"
            label="Phone"
            placeholder="+1 (555) 010-9988"
            leftIcon={<Phone size={15} />}
            fullWidth
          />
          <Input
            type="url"
            label="Website"
            placeholder="https://asapn.dev"
            leftIcon={<Globe size={15} />}
            fullWidth
          />
        </div>
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Five size presets (<code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>,{" "}
        <code>xl</code>) matching ASAPN UI button heights.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Input size="xs" placeholder="Extra small (xs)" fullWidth />
        <Input size="sm" placeholder="Small (sm)" fullWidth />
        <Input size="md" placeholder="Medium (md)" fullWidth />
        <Input size="lg" placeholder="Large (lg)" fullWidth />
        <Input size="xl" placeholder="Extra large (xl)" fullWidth />
      </div>

      <h2 id="states">Validation &amp; Disabled States</h2>
      <p>
        Labels, helper text, and error messages are automatically linked via <code>htmlFor</code>{" "}
        and <code>aria-describedby</code>, with <code>aria-invalid</code> and{" "}
        <code>role=&quot;alert&quot;</code> for errors.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Input
          label="Error state"
          defaultValue="invalid-email"
          errorMessage="Please enter a valid email address."
          fullWidth
        />
        <Input
          label="Success state"
          state="success"
          defaultValue="available-handle"
          helperText="This workspace handle is available."
          fullWidth
        />
        <Input
          label="Warning state"
          state="warning"
          defaultValue="legacy-token"
          helperText="This token name will be deprecated in v1."
          fullWidth
        />
        <Input
          label="Disabled state"
          defaultValue="Read-only workspace"
          disabled
          fullWidth
        />
      </div>

    </article>
  );
}
