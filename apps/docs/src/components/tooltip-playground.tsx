"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  getTooltipContentClassName,
  type TooltipPlacement,
  type TooltipSize,
} from "@asapn/react";

const placements: TooltipPlacement[] = [
  "top",
  "top-start",
  "top-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
  "right",
  "right-start",
  "right-end",
];

const sizes: TooltipSize[] = ["sm", "md", "lg"];

export function TooltipPlayground() {
  const [placement, setPlacement] = useState<TooltipPlacement>("top");
  const [size, setSize] = useState<TooltipSize>("md");
  const [delay, setDelay] = useState<number>(200);
  const [arrow, setArrow] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [controlledOpen, setControlledOpen] = useState(false);
  const [controlled, setControlled] = useState(false);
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

  const contentClass = getTooltipContentClassName({ placement, size });

  const reactProps = [
    placement !== "top" ? `placement="${placement}"` : null,
    size !== "md" ? `size="${size}"` : null,
    delay !== 200 ? `delay={${delay}}` : null,
    !arrow ? "arrow={false}" : null,
    disabled ? "disabled" : null,
    controlled ? "open={open} onOpenChange={setOpen}" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Tooltip${reactProps ? ` ${reactProps}` : ""}>\n  <TooltipTrigger asChild>\n    <Button variant="secondary">Hover or focus me</Button>\n  </TooltipTrigger>\n  <TooltipContent>\n    This is a helpful tooltip.\n  </TooltipContent>\n</Tooltip>`;

  const htmlCode = `<span class="asapn-tooltip">\n  <button type="button" class="asapn-btn asapn-btn-secondary asapn-btn-md" aria-describedby="tip-1">\n    Hover or focus me\n  </button>\n  <div id="tip-1" role="tooltip" class="${contentClass}">\n    <span>This is a helpful tooltip.</span>${arrow ? `\n    <span class="asapn-tooltip-arrow" aria-hidden="true"></span>` : ""}\n  </div>\n</span>`;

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
        <span>TOOLTIP PLAYGROUND</span>
        <span className="showcase-count">
          {placement} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Tooltip placements">
            {placements.map((item) => (
              <button
                key={item}
                type="button"
                className={placement === item ? "control-pill active" : "control-pill"}
                onClick={() => setPlacement(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Tooltip sizes and options">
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
            {[0, 200, 500].map((ms) => (
              <button
                key={ms}
                type="button"
                className={delay === ms ? "control-pill active" : "control-pill"}
                onClick={() => setDelay(ms)}
              >
                {ms}ms
              </button>
            ))}
            <button
              type="button"
              className={arrow ? "control-pill active" : "control-pill"}
              onClick={() => setArrow((prev) => !prev)}
            >
              arrow
            </button>
            <button
              type="button"
              className={disabled ? "control-pill active" : "control-pill"}
              onClick={() => setDisabled((prev) => !prev)}
            >
              disabled
            </button>
            <button
              type="button"
              className={controlled ? "control-pill active" : "control-pill"}
              onClick={() => setControlled((prev) => !prev)}
            >
              controlled
            </button>
          </div>

          <div className="showcase-canvas">
            <Tooltip
              placement={placement}
              size={size}
              delay={delay}
              arrow={arrow}
              disabled={disabled}
              open={controlled ? controlledOpen : undefined}
              onOpenChange={controlled ? setControlledOpen : undefined}
            >
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  onClick={
                    controlled
                      ? () => setControlledOpen((prev) => !prev)
                      : undefined
                  }
                >
                  {controlled ? "Click to toggle" : "Hover or focus me"}
                </Button>
              </TooltipTrigger>
              <TooltipContent>This is a helpful tooltip.</TooltipContent>
            </Tooltip>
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
