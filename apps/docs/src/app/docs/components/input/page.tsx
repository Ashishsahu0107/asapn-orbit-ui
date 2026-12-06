import { Globe, Mail, Phone, Search } from "lucide-react";
import { Input } from "@asapn/react";
import { InputPlayground } from "@/components/input-playground";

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

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test input types, sizes, validation states, and accessibility attributes, then copy the
        React or plain HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <InputPlayground />
      </div>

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

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Input } from "@asapn/react";\n\n<Input type="email" label="Email" placeholder="you@asapn.dev" required fullWidth />`}</code>
      </div>
    </article>
  );
}
