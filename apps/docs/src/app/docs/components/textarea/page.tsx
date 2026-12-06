import { Textarea } from "@asapn/react";
import { TextareaPlayground } from "@/components/textarea-playground";

export default function TextareaDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Textarea</h1>
      <p className="docs-lead">
        Multi-line text input built with <code>.asapn-textarea</code> and{" "}
        <code>@asapn/react</code>. Supports five sizes, validation states, configurable rows and
        columns, character limits with an optional live counter, and resize controls.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Experiment with sizes, validation states, live character counting, and resize behavior,
        then copy the generated React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <TextareaPlayground />
      </div>

      <h2 id="sizes">Sizes</h2>
      <p>
        Five size presets (<code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>,{" "}
        <code>xl</code>) scale padding, font size, and border radius consistently.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Textarea size="xs" rows={2} placeholder="Extra small (xs)" fullWidth />
        <Textarea size="sm" rows={2} placeholder="Small (sm)" fullWidth />
        <Textarea size="md" rows={2} placeholder="Medium (md)" fullWidth />
        <Textarea size="lg" rows={2} placeholder="Large (lg)" fullWidth />
        <Textarea size="xl" rows={2} placeholder="Extra large (xl)" fullWidth />
      </div>

      <h2 id="character-limits">Character Limits &amp; Resize Modes</h2>
      <p>
        Use <code>minLength</code>, <code>maxLength</code>, and <code>showCount</code> for
        enforced character limits and live feedback, and <code>resizable</code> to control
        resize handles.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Textarea
          label="Release notes"
          defaultValue="Initial design token release."
          minLength={10}
          maxLength={120}
          showCount
          rows={3}
          helperText="Minimum 10 characters, maximum 120 characters."
          fullWidth
          required
        />
        <Textarea
          label="Fixed height note"
          resizable={false}
          rows={3}
          placeholder="Resize handle is disabled (resizable={false})"
          fullWidth
        />
      </div>

      <h2 id="states">Validation &amp; Disabled States</h2>
      <p>
        Accessible labels, helper text, and error messages are linked via <code>htmlFor</code> and{" "}
        <code>aria-describedby</code>, with <code>aria-invalid</code> and{" "}
        <code>role=&quot;alert&quot;</code> on errors.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Textarea
          label="Error state"
          defaultValue="Too short"
          errorMessage="Please provide at least 20 characters."
          rows={2}
          fullWidth
        />
        <Textarea
          label="Success state"
          state="success"
          defaultValue="Verified workspace description."
          helperText="Ready to publish."
          rows={2}
          fullWidth
        />
        <Textarea
          label="Warning state"
          state="warning"
          defaultValue="Draft content"
          helperText="Consider adding more detail."
          rows={2}
          fullWidth
        />
        <Textarea
          label="Disabled state"
          defaultValue="Read-only notes"
          rows={2}
          disabled
          fullWidth
        />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Textarea } from "@asapn/react";\n\n<Textarea label="Bio" rows={4} maxLength={200} showCount fullWidth />`}</code>
      </div>
    </article>
  );
}
