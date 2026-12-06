import {
  CircularProgress,
  Progress,
  ProgressLabel,
  ProgressValue,
  SegmentedProgress,
} from "@asapn/react";
import { ProgressPlayground } from "@/components/progress-playground";

export default function ProgressDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Progress</h1>
      <p className="docs-lead">
        Accessible linear, segmented, and circular progress indicators built with{" "}
        <code>.asapn-progress</code> and <code>@asapn/react</code>. Supports determinate and
        indeterminate states, semantic colors, custom bounds, and reduced-motion preferences.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test variants, semantic colors, sizes, determinate updates, and indeterminate mode, then
        copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <ProgressPlayground />
      </div>

      <h2 id="variants">Linear Variants &amp; Semantic Colors</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Progress value={45} variant="default" color="primary" label="Default" showValue />
        <Progress value={68} variant="rounded" color="success" label="Rounded Success" showValue />
        <Progress value={55} variant="striped" color="warning" label="Striped Warning" showValue />
        <Progress value={82} variant="animated" color="danger" label="Animated Danger" showValue />
        <Progress value={74} variant="gradient" color="primary" label="Gradient" showValue />
        <Progress indeterminate label="Processing your request" />
      </div>

      <h2 id="segmented-and-circular">Segmented &amp; Circular Progress</h2>
      <p>
        Use <code>SegmentedProgress</code> for multi-part completion tracking and{" "}
        <code>CircularProgress</code> for compact radial indicators.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <SegmentedProgress
          label="Workspace Storage"
          showValue
          showLegend
          variant="rounded"
          segments={[
            { value: 90, label: "Code", color: "primary" },
            { value: 65, label: "Media", color: "success" },
            { value: 40, label: "Backups", color: "warning" },
          ]}
        />
        <div className="asapn-flex asapn-items-center asapn-gap-6 asapn-flex-wrap">
          <CircularProgress value={35} size="sm" color="neutral" showValue label="Small" />
          <CircularProgress value={75} size="md" color="success" showValue label="Medium" />
          <CircularProgress value={92} size="lg" color="primary" showValue label="Large" />
          <CircularProgress indeterminate size="md" color="warning" label="Syncing" />
        </div>
      </div>

      <h2 id="usage">Compound Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Progress, ProgressLabel, ProgressValue, CircularProgress } from "@asapn/react";

<Progress value={65} max={100} variant="rounded" color="primary">
  <ProgressLabel>Uploading files</ProgressLabel>
  <ProgressValue showValue />
</Progress>

<CircularProgress value={75} size="lg" showValue color="success" />`}</code>
      </div>

      <h2 id="compound-preview">Live Compound Preview</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Progress
          value={65}
          max={100}
          variant="rounded"
          color="primary"
          startLabel="0 MB"
          endLabel="100 MB"
          description="Synchronizing workspace assets"
        >
          <ProgressLabel>Uploading files</ProgressLabel>
          <ProgressValue showValue />
        </Progress>
      </div>
    </article>
  );
}
