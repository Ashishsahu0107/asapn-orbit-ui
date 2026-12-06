"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  CircularProgress,
  Progress,
  getProgressClassName,
  type ProgressColor,
  type ProgressSize,
  type ProgressVariant,
} from "@asapn/react";

const variants: ProgressVariant[] = ["default", "rounded", "striped", "animated", "gradient"];
const sizes: ProgressSize[] = ["sm", "md", "lg"];
const colors: ProgressColor[] = ["primary", "success", "warning", "danger", "neutral"];

export function ProgressPlayground() {
  const [variant, setVariant] = useState<ProgressVariant>("rounded");
  const [size, setSize] = useState<ProgressSize>("md");
  const [color, setColor] = useState<ProgressColor>("primary");
  const [value, setValue] = useState(65);
  const [showValue, setShowValue] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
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

  const pgsClass = getProgressClassName({ variant, size, color, indeterminate });

  const reactProps = [
    indeterminate ? "indeterminate" : `value={${value}}`,
    variant !== "default" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    color !== "primary" ? `color="${color}"` : null,
    showValue && !indeterminate ? "showValue" : null,
    `label="Uploading assets"`,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Progress ${reactProps} />`;

  const htmlCode = `<div class="${pgsClass}">\n  <div class="asapn-progress-header">\n    <span class="asapn-progress-label">Uploading assets</span>\n    ${indeterminate ? "" : `<span class="asapn-progress-value">${value}%</span>`}\n  </div>\n  <div role="progressbar" aria-valuemin="0" aria-valuemax="100"${indeterminate ? "" : ` aria-valuenow="${value}"`} aria-label="Uploading assets" class="asapn-progress-track">\n    <div class="asapn-progress-indicator"${indeterminate ? "" : ` style="width: ${value}%"`}></div>\n  </div>\n</div>`;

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
        <span>PROGRESS PLAYGROUND</span>
        <span className="showcase-count">
          {variant} · {color} · {indeterminate ? "indeterminate" : `${value}%`}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Progress variants">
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

          <div className="showcase-controls" aria-label="Progress colors and sizes">
            {colors.map((item) => (
              <button
                key={item}
                type="button"
                className={color === item ? "control-pill active" : "control-pill"}
                onClick={() => setColor(item)}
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
          </div>

          <div className="showcase-controls" aria-label="Progress value and options">
            <button
              type="button"
              className="control-pill"
              onClick={() => setValue((prev) => Math.max(0, prev - 15))}
              disabled={indeterminate}
            >
              -15%
            </button>
            <button
              type="button"
              className="control-pill"
              onClick={() => setValue((prev) => Math.min(100, prev + 15))}
              disabled={indeterminate}
            >
              +15%
            </button>
            <button
              type="button"
              className={showValue ? "control-pill active" : "control-pill"}
              onClick={() => setShowValue((prev) => !prev)}
            >
              showValue
            </button>
            <button
              type="button"
              className={indeterminate ? "control-pill active" : "control-pill"}
              onClick={() => setIndeterminate((prev) => !prev)}
            >
              indeterminate
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Progress
              value={value}
              variant={variant}
              size={size}
              color={color}
              showValue={showValue}
              indeterminate={indeterminate}
              label="Uploading assets"
            />
            <CircularProgress
              value={value}
              size={size}
              color={color}
              showValue={showValue}
              indeterminate={indeterminate}
              ariaLabel="Circular upload progress"
            />
          </div>
        </div>
      </div>

      <div className="showcase-code">
        <div className="showcase-code-bar">
          <div className="showcase-tabs" role="tablist" aria-label="Code format">
            <button
              type="button"
              role="tab"
              aria-selected={codeFormat === "react"}
              className={codeFormat === "react" ? "code-tab active" : "code-tab"}
              onClick={() => setCodeFormat("react")}
            >
              React
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={codeFormat === "html"}
              className={codeFormat === "html" ? "code-tab active" : "code-tab"}
              onClick={() => setCodeFormat("html")}
            >
              HTML
            </button>
          </div>

          <button type="button" className="copy-button" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <pre>
          <code>{activeCode}</code>
        </pre>
      </div>
    </div>
  );
}
