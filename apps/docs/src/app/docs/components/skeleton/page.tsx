import {
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonCard,
  SkeletonCircle,
  SkeletonGroup,
  SkeletonImage,
  SkeletonInput,
  SkeletonList,
  SkeletonTable,
  SkeletonText,
} from "@asapn/react";
import { SkeletonPlayground } from "@/components/skeleton-playground";

export default function SkeletonDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Skeleton</h1>
      <p className="docs-lead">
        Token-driven loading placeholders built with <code>.asapn-skeleton</code> and{" "}
        <code>@asapn/react</code>. Supports shimmer, pulse, wave, and static modes, layout
        presets for cards, lists, tables, and profiles, plus reduced-motion and screen-reader
        accessibility.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test layout presets, animation styles, speed presets, and conditional loading, then copy the
        React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <SkeletonPlayground />
      </div>

      <h2 id="shapes-and-animations">Shapes &amp; Animation Variants</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <SkeletonGroup>
          <SkeletonCircle size={44} animation="pulse" />
          <SkeletonAvatar size="lg" shape="rounded" animation="shimmer" />
          <Skeleton width="180px" height="44px" variant="rounded" animation="wave" />
          <Skeleton width="120px" height="44px" variant="rectangle" animation="none" />
        </SkeletonGroup>
        <SkeletonText lines={3} lastLineWidth="55%" animation="pulse" />
      </div>

      <h2 id="controls-and-media">Image, Input &amp; Button Skeletons</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <SkeletonImage height={140} animation="shimmer" />
        <SkeletonInput size="md" />
        <div className="asapn-flex asapn-gap-3">
          <SkeletonButton size="sm" />
          <SkeletonButton size="md" />
          <SkeletonButton size="lg" />
        </div>
      </div>

      <h2 id="compositions">Card, List &amp; Table Compositions</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <SkeletonCard hasImage hasAvatar lines={2} hasFooter />
        <SkeletonList items={2} hasAvatar lines={2} />
        <SkeletonTable rows={3} columns={4} hasHeader />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonGroup } from "@asapn/react";

<Skeleton width="100%" height="180px" variant="rounded" animation="shimmer" />

<SkeletonText lines={4} lastLineWidth="65%" animation="pulse" />

<SkeletonGroup>
  <SkeletonAvatar size="lg" />
  <div>
    <Skeleton width="160px" height="16px" />
    <Skeleton width="110px" height="12px" />
  </div>
</SkeletonGroup>`}</code>
      </div>
    </article>
  );
}
