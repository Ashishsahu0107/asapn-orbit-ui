import { Toast } from "@asapn/react";
import { ToastPlayground } from "@/components/toast-playground";

export default function ToastDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Toast</h1>
      <p className="docs-lead">
        Global, accessible notification system built with <code>.asapn-toast</code> and{" "}
        <code>@asapn/react</code>. Supports programmatic <code>toast</code> helpers, promise
        transitions, six viewport positions, hover/focus pause, swipe dismissal, and{" "}
        <code>role=&quot;status&quot;</code> / <code>role=&quot;alert&quot;</code> live regions.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Launch live toasts across all six viewport positions, test <code>toast.promise()</code>,
        or inspect the inline toast preview below.
      </p>
      <div className="docs-showcase-wrap">
        <ToastPlayground />
      </div>

      <h2 id="variants">Notification Variants</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Toast variant="default" title="Default" description="General notification update." duration={0} />
        <Toast variant="success" title="Success" description="Profile updated successfully." duration={0} />
        <Toast variant="info" title="Info" description="New updates are available." duration={0} />
        <Toast variant="warning" title="Warning" description="Please review your information." duration={0} />
        <Toast
          variant="error"
          title="Error"
          description="Something went wrong while saving."
          duration={0}
          action={{ label: "Retry" }}
        />
        <Toast variant="loading" title="Uploading files..." description="Preparing assets." duration={0} />
      </div>

      <h2 id="usage">Usage &amp; Promise API</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { toast, Toaster } from "@asapn/react";

function App() {
  return (
    <>
      <Toaster position="bottom-right" maxVisible={5} />
      <button onClick={() => toast.success("Changes saved successfully")}>
        Save Changes
      </button>
    </>
  );
}

// Promise-based loading -> success/error transition
toast.promise(saveProfile(), {
  loading: "Saving profile...",
  success: "Profile saved successfully",
  error: "Failed to save profile",
});`}</code>
      </div>
    </article>
  );
}
