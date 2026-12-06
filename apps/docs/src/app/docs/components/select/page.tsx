import { Select, type SelectOptionsInput } from "@asapn/react";
import { SelectPlayground } from "@/components/select-playground";

const roleOptions: SelectOptionsInput = [
  { value: "admin", label: "Administrator" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
  { value: "guest", label: "Guest (Suspended)", disabled: true },
];

export default function SelectDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Select</h1>
      <p className="docs-lead">
        Accessible single-select and multi-select controls with search filtering, grouped and
        disabled options, clearable state, and full keyboard navigation built on{" "}
        <code>.asapn-select</code> and <code>@asapn/react</code>.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch between single and multi-select, toggle search and clearable controls, and copy the
        React or native HTML select snippet.
      </p>
      <div className="docs-showcase-wrap">
        <SelectPlayground />
      </div>

      <h2 id="native-html">Native HTML Select</h2>
      <p>
        For zero-JavaScript or basic form scenarios, pair <code>.asapn-select-wrap</code> with a
        native <code>&lt;select class=&quot;asapn-select&quot;&gt;</code> element.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <div className="asapn-field asapn-field-full">
          <label htmlFor="native-role-select" className="asapn-label">
            Workspace role
          </label>
          <div className="asapn-select-wrap">
            <select id="native-role-select" className="asapn-select asapn-select-md" defaultValue="editor">
              <option value="admin">Administrator</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
        </div>
      </div>

      <h2 id="sizes-states">Sizes &amp; Validation States</h2>
      <p>
        Five sizes (<code>xs</code>..<code>xl</code>) and validation states (<code>error</code>,{" "}
        <code>success</code>, <code>warning</code>, <code>disabled</code>) match ASAPN UI inputs.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Select
          options={roleOptions}
          size="sm"
          defaultValue="viewer"
          label="Small select"
          fullWidth
        />
        <Select
          options={roleOptions}
          label="Error state"
          errorMessage="Please select an active role."
          required
          fullWidth
        />
        <Select
          options={roleOptions}
          state="success"
          defaultValue="admin"
          label="Success state"
          helperText="Permissions configured."
          fullWidth
        />
        <Select
          options={roleOptions}
          defaultValue="editor"
          label="Disabled state"
          disabled
          fullWidth
        />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Select } from "@asapn/react";\n\n<Select label="Role" options={options} searchable clearable fullWidth />`}</code>
      </div>
    </article>
  );
}
