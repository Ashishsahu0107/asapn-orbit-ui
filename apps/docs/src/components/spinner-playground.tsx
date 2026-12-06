"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import {
  ButtonLoader,
  LoadingOverlay,
  Spinner,
  getSpinnerClassName,
  type SpinnerColor,
  type SpinnerSize,
  type SpinnerSpeed,
  type SpinnerVariant,
} from "@asapn/react";

const variants: SpinnerVariant[] = [
  "circular",
  "dots",
  "pulse",
  "ring",
  "bars",
  "dual-ring",
  "orbit",
  "custom",
];
const sizes: SpinnerSize[] = ["sm", "md", "lg", "xl"];
const colors: SpinnerColor[] = [
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "neutral",
];
const speeds: SpinnerSpeed[] = ["slow", "normal", "fast"];

export function SpinnerPlayground() {
  const [variant, setVariant] = useState<SpinnerVariant>("circular");
  const [size, setSize] = useState<SpinnerSize>("lg");
  const [color, setColor] = useState<SpinnerColor>("primary");
  const [speed, setSpeed] = useState<SpinnerSpeed>("normal");
  const [showLabel, setShowLabel] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  const spClass = getSpinnerClassName({ variant, size, color, speed });

  const reactProps = [
    `variant="${variant}"`,
    `size="${size}"`,
    color !== "primary" ? `color="${color}"` : null,
    speed !== "normal" ? `speed="${speed}"` : null,
    showLabel ? `label="Loading..."` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode =
    variant === "custom"
      ? `<Spinner ${reactProps}>\n  <Sparkles size={20} />\n</Spinner>`
      : `<Spinner ${reactProps} />`;

  const htmlCode = `<span role="status" aria-live="polite" class="${spClass}">\n  <span class="asapn-spinner-graphic" aria-hidden="true"></span>\n  ${showLabel ? `<span class="asapn-spinner-label">Loading...</span>` : ""}\n</span>`;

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
        <span>SPINNER &amp; LOADER PLAYGROUND</span>
        <span className="showcase-count">
          {variant} · {size} · {color}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Spinner variants">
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

          <div className="showcase-controls" aria-label="Spinner sizes, colors, and speeds">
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
            {speeds.map((item) => (
              <button
                key={item}
                type="button"
                className={speed === item ? "control-pill active" : "control-pill"}
                onClick={() => setSpeed(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Loader pattern toggles">
            <button
              type="button"
              className={showLabel ? "control-pill active" : "control-pill"}
              onClick={() => setShowLabel((prev) => !prev)}
            >
              label
            </button>
            <button
              type="button"
              className={overlayOpen ? "control-pill active" : "control-pill"}
              onClick={() => setOverlayOpen((prev) => !prev)}
            >
              overlay
            </button>
            <button
              type="button"
              className={submitting ? "control-pill active" : "control-pill"}
              onClick={() => setSubmitting((prev) => !prev)}
            >
              button loading
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <LoadingOverlay
              visible={overlayOpen}
              variant={variant}
              size={size}
              color={color}
              label="Loading your data..."
            >
              <div className="asapn-surface asapn-p-4 asapn-flex asapn-items-center asapn-justify-between asapn-gap-4 asapn-flex-wrap">
                <Spinner
                  variant={variant}
                  size={size}
                  color={color}
                  speed={speed}
                  label={showLabel ? "Loading..." : undefined}
                >
                  {variant === "custom" ? <Sparkles size={20} /> : undefined}
                </Spinner>

                <ButtonLoader
                  loading={submitting}
                  loadingText="Submitting..."
                  onClick={() => setSubmitting((prev) => !prev)}
                >
                  Submit
                </ButtonLoader>
              </div>
            </LoadingOverlay>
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
