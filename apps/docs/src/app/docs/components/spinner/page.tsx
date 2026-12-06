import {
  ButtonLoader,
  InlineLoader,
  Loader,
  LoadingOverlay,
  Spinner,
} from "@asapn/react";
import { SpinnerPlayground } from "@/components/spinner-playground";

export default function SpinnerDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Spinner &amp; Loader</h1>
      <p className="docs-lead">
        Accessible CSS-animated spinners and loading patterns built with{" "}
        <code>.asapn-spinner</code> and <code>@asapn/react</code>. Includes eight spinner variants,
        inline and button loaders, container overlays, full-page loaders, and anti-flicker{" "}
        <code>delay</code> / <code>minDuration</code> timing controls.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Explore spinner variants, sizes, semantic colors, speeds, overlays, and button loading
        states, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <SpinnerPlayground />
      </div>

      <h2 id="variants">All Spinner Variants</h2>
      <div className="showcase-canvas asapn-flex-wrap asapn-gap-6 asapn-mt-4">
        <Spinner variant="circular" label="Circular" />
        <Spinner variant="dots" label="Dots" />
        <Spinner variant="pulse" label="Pulse" />
        <Spinner variant="ring" label="Ring" />
        <Spinner variant="bars" label="Bars" />
        <Spinner variant="dual-ring" label="Dual Ring" />
        <Spinner variant="orbit" label="Orbit" />
      </div>

      <h2 id="sizes-and-colors">Sizes &amp; Colors</h2>
      <div className="showcase-canvas asapn-flex-wrap asapn-gap-6 asapn-mt-4">
        <Spinner size="sm" color="primary" />
        <Spinner size="md" color="success" />
        <Spinner size="lg" color="warning" />
        <Spinner size="xl" color="danger" thickness={5} />
      </div>

      <h2 id="patterns">Inline, Button &amp; Overlay Patterns</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <div className="asapn-flex asapn-items-center asapn-gap-4 asapn-flex-wrap">
          <InlineLoader label="Syncing changes..." />
          <ButtonLoader loading loadingText="Saving...">
            Save
          </ButtonLoader>
          <Loader align="start" variant="dots" label="Fetching rows..." />
        </div>
        <LoadingOverlay visible label="Loading your data..." backdrop>
          <div className="asapn-surface asapn-p-6">
            Protected container content while loading overlay is active.
          </div>
        </LoadingOverlay>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Spinner, LoadingOverlay, ButtonLoader } from "@asapn/react";

<Spinner variant="circular" size="lg" color="primary" label="Loading..." />

<LoadingOverlay visible={isLoading} label="Loading your data..." backdrop>
  <DataTable />
</LoadingOverlay>

<ButtonLoader loading={isSubmitting}>Submit</ButtonLoader>`}</code>
      </div>
    </article>
  );
}
