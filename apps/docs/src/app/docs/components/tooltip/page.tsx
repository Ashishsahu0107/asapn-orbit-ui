import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@asapn/react";
import { TooltipPlayground } from "@/components/tooltip-playground";

export default function TooltipDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Tooltip</h1>
      <p className="docs-lead">
        Accessible, viewport-aware contextual hints built with <code>.asapn-tooltip</code> and{" "}
        <code>@asapn/react</code>. Supports twelve placements, three sizes, configurable delays
        and offsets, optional arrows, and controlled or uncontrolled visibility.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Explore all 12 placements, sizes, hover delays, arrow toggles, disabled state, and
        controlled mode, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <TooltipPlayground />
      </div>

      <h2 id="placements">Placements</h2>
      <p>
        Supports <code>top</code>, <code>bottom</code>, <code>left</code>, and <code>right</code>{" "}
        with <code>-start</code> and <code>-end</code> alignments, automatically flipping when
        viewport space is constrained.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Tooltip placement="top" delay={0}>
          <TooltipTrigger asChild>
            <Button size="sm" variant="outline">Top</Button>
          </TooltipTrigger>
          <TooltipContent>Top placement</TooltipContent>
        </Tooltip>

        <Tooltip placement="bottom" delay={0}>
          <TooltipTrigger asChild>
            <Button size="sm" variant="outline">Bottom</Button>
          </TooltipTrigger>
          <TooltipContent>Bottom placement</TooltipContent>
        </Tooltip>

        <Tooltip placement="left" delay={0}>
          <TooltipTrigger asChild>
            <Button size="sm" variant="outline">Left</Button>
          </TooltipTrigger>
          <TooltipContent>Left placement</TooltipContent>
        </Tooltip>

        <Tooltip placement="right" delay={0}>
          <TooltipTrigger asChild>
            <Button size="sm" variant="outline">Right</Button>
          </TooltipTrigger>
          <TooltipContent>Right placement</TooltipContent>
        </Tooltip>
      </div>

      <h2 id="sizes-variants">Sizes, Delay &amp; Disabled</h2>
      <p>
        Choose between <code>sm</code>, <code>md</code>, and <code>lg</code>, disable the arrow
        with <code>arrow=&#123;false&#125;</code>, or suppress the tooltip with{" "}
        <code>disabled</code>.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Tooltip size="sm" delay={0}>
          <TooltipTrigger asChild>
            <Button size="sm" variant="secondary">Small</Button>
          </TooltipTrigger>
          <TooltipContent>Compact hint</TooltipContent>
        </Tooltip>

        <Tooltip size="lg" delay={400} arrow={false}>
          <TooltipTrigger asChild>
            <Button size="sm" variant="secondary">400ms · No arrow</Button>
          </TooltipTrigger>
          <TooltipContent>Appears after 400ms without an arrow indicator.</TooltipContent>
        </Tooltip>

        <Tooltip disabled>
          <TooltipTrigger asChild>
            <Button size="sm" variant="ghost">Disabled tooltip</Button>
          </TooltipTrigger>
          <TooltipContent>This will not appear</TooltipContent>
        </Tooltip>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Tooltip, TooltipTrigger, TooltipContent } from "@asapn/react";\n\n<Tooltip placement="top" delay={300}>\n  <TooltipTrigger>Hover me</TooltipTrigger>\n  <TooltipContent>This is a helpful tooltip.</TooltipContent>\n</Tooltip>`}</code>
      </div>
    </article>
  );
}
