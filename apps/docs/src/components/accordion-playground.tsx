"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, HelpCircle, Layers3, ShieldCheck } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  getAccordionClassName,
  type AccordionSize,
  type AccordionType,
  type AccordionVariant,
} from "@asapn/react";

const variants: AccordionVariant[] = ["default", "bordered", "separated", "filled", "minimal"];
const sizes: AccordionSize[] = ["sm", "md", "lg"];

export function AccordionPlayground() {
  const [type, setType] = useState<AccordionType>("single");
  const [variant, setVariant] = useState<AccordionVariant>("bordered");
  const [size, setSize] = useState<AccordionSize>("md");
  const [collapsible, setCollapsible] = useState(true);
  const [lazy, setLazy] = useState(false);
  const [codeFormat, setCodeFormat] = useState<"react" | "html">("react");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const accClass = getAccordionClassName({ variant, size });

  const reactProps = [
    `type="${type}"`,
    type === "single" && collapsible ? "collapsible" : null,
    type === "single" && !collapsible ? "collapsible={false}" : null,
    variant !== "default" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    lazy ? "lazy" : null,
    `defaultValue="item-1"`,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Accordion ${reactProps}>\n  <AccordionItem value="item-1">\n    <AccordionTrigger>What is ASAPN UI?</AccordionTrigger>\n    <AccordionContent>ASAPN UI is a modern frontend UI framework.</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="item-2">\n    <AccordionTrigger>Is it responsive?</AccordionTrigger>\n    <AccordionContent>Yes, components are designed for responsive layouts.</AccordionContent>\n  </AccordionItem>\n</Accordion>`;

  const htmlCode = `<div class="${accClass}">\n  <div class="asapn-accordion-item" data-state="open">\n    <h3 class="asapn-accordion-heading">\n      <button type="button" class="asapn-accordion-trigger" aria-expanded="true">\n        <span class="asapn-accordion-trigger-main">What is ASAPN UI?</span>\n      </button>\n    </h3>\n    <div role="region" class="asapn-accordion-panel" data-state="open">\n      <div class="asapn-accordion-panel-inner">\n        <div class="asapn-accordion-panel-body">ASAPN UI is a modern frontend UI framework.</div>\n      </div>\n    </div>\n  </div>\n</div>`;

  const activeCode = codeFormat === "react" ? reactCode : htmlCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="component-showcase">
      <div className="showcase-header">
        <span>ACCORDION PLAYGROUND</span>
        <span className="showcase-count">
          {type} · {variant} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Accordion variants">
            {variants.map((item) => (
              <button
                key={item}
                type="button"
                className={variant === item ? "control-pill active" : "control-pill"}
                onClick={() => setVariant(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Accordion type, sizes, and options">
            {(["single", "multiple"] as AccordionType[]).map((item) => (
              <button
                key={item}
                type="button"
                className={type === item ? "control-pill active" : "control-pill"}
                onClick={() => setType(item)}
              >
                {item}
              </button>
            ))}
            {sizes.map((item) => (
              <button
                key={item}
                type="button"
                className={size === item ? "control-pill active" : "control-pill"}
                onClick={() => setSize(item)}
              >
                {item}
              </button>
            ))}
            {type === "single" && (
              <button
                type="button"
                className={collapsible ? "control-pill active" : "control-pill"}
                onClick={() => setCollapsible((prev) => !prev)}
              >
                collapsible
              </button>
            )}
            <button
              type="button"
              className={lazy ? "control-pill active" : "control-pill"}
              onClick={() => setLazy((prev) => !prev)}
            >
              lazy
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Accordion
              key={type}
              type={type}
              variant={variant}
              size={size}
              collapsible={collapsible}
              lazy={lazy}
              defaultValue={type === "multiple" ? ["item-1"] : "item-1"}
            >
              <AccordionItem value="item-1">
                <AccordionTrigger
                  leftIcon={<HelpCircle size={16} />}
                  description="Overview of the framework"
                >
                  What is ASAPN UI?
                </AccordionTrigger>
                <AccordionContent>
                  ASAPN UI is a modular, token-driven UI framework with standalone CSS and
                  accessible React primitives.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger
                  leftIcon={<Layers3 size={16} />}
                  description="Breakpoints and fluid containers"
                >
                  Is it responsive?
                </AccordionTrigger>
                <AccordionContent>
                  Yes, every component adapts smoothly across XS through XXL screen sizes in both
                  Light and Dark themes.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" disabled>
                <AccordionTrigger leftIcon={<ShieldCheck size={16} />}>
                  Enterprise SSO (disabled)
                </AccordionTrigger>
                <AccordionContent>Disabled content</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      <div className="showcase-code">
        <div className="showcase-code-bar">
          <div className="showcase-controls">
            <button
              type="button"
              className={codeFormat === "react" ? "control-pill active" : "control-pill"}
              onClick={() => {
                setCodeFormat("react");
                setCopied(false);
              }}
            >
              React
            </button>
            <button
              type="button"
              className={codeFormat === "html" ? "control-pill active" : "control-pill"}
              onClick={() => {
                setCodeFormat("html");
                setCopied(false);
              }}
            >
              HTML
            </button>
          </div>
          <button
            type="button"
            className="copy-button"
            onClick={handleCopy}
            aria-label="Copy code snippet"
          >
            {copied ? (
              <>
                <Check size={12} /> Copied
              </>
            ) : (
              <>
                <Copy size={12} /> Copy
              </>
            )}
          </button>
        </div>
        <pre>
          <code>{activeCode}</code>
        </pre>
      </div>
    </div>
  );
}
