import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@asapn/react";
import { PopoverPlayground } from "@/components/popover-playground";

export default function PopoverDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Popover</h1>
      <p className="docs-lead">
        Interactive, rich-content floating panels built with <code>.asapn-popover</code> and{" "}
        <code>@asapn/react</code>. Supports twelve placements with collision detection, forms and
        nested popovers, optional modal focus trapping, and full keyboard accessibility.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test placements, sizes, arrows, nested popovers, and modal mode, then copy the React or
        HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <PopoverPlayground />
      </div>

      <h2 id="examples">Sizes, Disabled &amp; Action Popovers</h2>
      <p>
        Popovers adapt cleanly across <code>sm</code>, <code>md</code>, and <code>lg</code>{" "}
        widths and support action buttons or disabled triggers.
      </p>
      <div className="showcase-canvas asapn-mt-4">
        <Popover size="sm" placement="top">
          <PopoverTrigger>Small popover</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Quick confirm</PopoverTitle>
              <PopoverDescription>Apply this preset?</PopoverDescription>
            </PopoverHeader>
            <PopoverFooter>
              <Button size="xs" variant="primary">Apply</Button>
            </PopoverFooter>
          </PopoverContent>
        </Popover>

        <Popover disabled>
          <PopoverTrigger>Disabled popover</PopoverTrigger>
          <PopoverContent>Hidden while disabled</PopoverContent>
        </Popover>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle, PopoverDescription, PopoverFooter } from "@asapn/react";\n\n<Popover placement="bottom-start">\n  <PopoverTrigger>Open Settings</PopoverTrigger>\n  <PopoverContent>\n    <PopoverHeader>\n      <PopoverTitle>Account Settings</PopoverTitle>\n      <PopoverDescription>Manage your account preferences.</PopoverDescription>\n    </PopoverHeader>\n    <PopoverFooter>\n      <button>Save Changes</button>\n    </PopoverFooter>\n  </PopoverContent>\n</Popover>`}</code>
      </div>
    </article>
  );
}
