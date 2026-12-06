import { Avatar, AvatarGroup } from "@asapn/react";
import { AvatarPlayground } from "@/components/avatar-playground";

export default function AvatarDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Avatar</h1>
      <p className="docs-lead">
        Accessible user and entity representations built with <code>.asapn-avatar</code> and{" "}
        <code>@asapn/react</code>. Supports six sizes, circular and rounded-square shapes,
        automatic image error fallbacks, status indicators, and overlapping <code>AvatarGroup</code>{" "}
        stacks.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Configure sizes, shapes, background variants, borders, and status indicator positions,
        then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <AvatarPlayground />
      </div>

      <h2 id="sizes">Sizes &amp; Shapes</h2>
      <p>
        Six proportional sizes (<code>xs</code>, <code>sm</code>, <code>md</code>,{" "}
        <code>lg</code>, <code>xl</code>, <code>2xl</code>) in circular or rounded-square shapes.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Avatar name="Ada Lovelace" size="xs" />
        <Avatar name="Grace Hopper" size="sm" variant="info" />
        <Avatar name="Alan Turing" size="md" variant="success" />
        <Avatar name="Margaret Hamilton" size="lg" variant="warning" shape="rounded" />
        <Avatar name="Tim Berners-Lee" size="xl" variant="neutral" />
        <Avatar alt="Fallback user" size="2xl" variant="danger" />
      </div>

      <h2 id="status-group">Status Indicators &amp; AvatarGroup</h2>
      <p>
        Display accessible presence indicators (<code>online</code>, <code>away</code>,{" "}
        <code>busy</code>, <code>offline</code>) or stack avatars with configurable{" "}
        <code>max</code> overflow counts.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <div className="asapn-cluster asapn-justify-center">
          <Avatar name="Online User" status="online" />
          <Avatar name="Away User" status="away" variant="warning" />
          <Avatar name="Busy User" status="busy" variant="danger" />
          <Avatar name="Offline User" status="offline" variant="neutral" />
        </div>

        <AvatarGroup max={3} size="md">
          <Avatar name="Ada Lovelace" variant="primary" />
          <Avatar name="Grace Hopper" variant="info" />
          <Avatar name="Alan Turing" variant="success" />
          <Avatar name="Margaret Hamilton" variant="warning" />
          <Avatar name="Katherine Johnson" variant="danger" />
        </AvatarGroup>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Avatar, AvatarGroup } from "@asapn/react";\n\n<AvatarGroup max={3}>\n  <Avatar name="Ada Lovelace" status="online" />\n  <Avatar name="Grace Hopper" />\n  <Avatar name="Alan Turing" />\n  <Avatar name="Margaret Hamilton" />\n</AvatarGroup>`}</code>
      </div>
    </article>
  );
}
