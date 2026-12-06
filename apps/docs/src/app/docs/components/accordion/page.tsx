import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@asapn/react";
import { AccordionPlayground } from "@/components/accordion-playground";

export default function AccordionDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Accordion</h1>
      <p className="docs-lead">
        WAI-ARIA compliant collapsible disclosure panels built with <code>.asapn-accordion</code>{" "}
        and <code>@asapn/react</code>. Supports single and multiple expansion modes, five visual
        variants, smooth CSS Grid height transitions, and keyboard navigation.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch between variants, single/multiple modes, sizes, and lazy mounting, then copy the
        React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <AccordionPlayground />
      </div>

      <h2 id="variants">Separated &amp; Filled Variants</h2>
      <p>
        Use <code>separated</code> for card-like disclosure items or <code>filled</code> for soft
        contained sections.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Accordion type="multiple" variant="separated" defaultValue={["a"]}>
          <AccordionItem value="a">
            <AccordionTrigger>Zero-dependency CSS</AccordionTrigger>
            <AccordionContent>
              All styles work independently without Tailwind CSS.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Accessible by default</AccordionTrigger>
            <AccordionContent>
              Supports ArrowUp, ArrowDown, Home, End, Enter, and Space keys.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@asapn/react";\n\n<Accordion type="single" collapsible variant="bordered">\n  <AccordionItem value="item-1">\n    <AccordionTrigger>What is ASAPN UI?</AccordionTrigger>\n    <AccordionContent>ASAPN UI is a modern frontend UI framework.</AccordionContent>\n  </AccordionItem>\n</Accordion>`}</code>
      </div>
    </article>
  );
}
