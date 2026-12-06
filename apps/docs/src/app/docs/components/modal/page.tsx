import { ModalPlayground } from "@/components/modal-playground";

export default function ModalDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Modal / Dialog</h1>
      <p className="docs-lead">
        Accessible modal dialogs built with <code>.asapn-modal</code> and{" "}
        <code>@asapn/react</code>. Includes <code>ModalHeader</code>,{" "}
        <code>ModalContent</code>, <code>ModalFooter</code>, the <code>useModal</code> hook, six
        sizes (<code>xs</code>..<code>full</code>), custom placements, nested dialog stacking, and
        focus trapping.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Configure sizes, placements, backdrop styles, <code>preventClose</code>, and nested
        dialogs, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <ModalPlayground />
      </div>

      <h2 id="accessibility">Focus Management, Stacking &amp; Accessibility</h2>
      <p>
        When opened, <code>Modal</code> locks body scrolling, traps <code>Tab</code> and{" "}
        <code>Shift+Tab</code> navigation within the topmost dialog, announces{" "}
        <code>role=&quot;dialog&quot;</code> with <code>aria-modal=&quot;true&quot;</code>, and
        restores focus to the trigger element on close.
      </p>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Modal, useModal, Button } from "@asapn/react";\n\nconst { open, onOpen, onClose } = useModal();\n\n<Modal open={open} onClose={onClose} title="Confirm">\n  Are you sure you want to continue?\n</Modal>`}</code>
      </div>
    </article>
  );
}
