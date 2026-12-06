"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, Sparkles } from "lucide-react";
import { Button, getButtonClassName, type ButtonSize, type ButtonVariant } from "@asapn/react";

const variants: ButtonVariant[] = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "link",
  "danger",
  "success",
];

const sizes: ButtonSize[] = ["xs", "sm", "md", "lg", "xl"];

export function ButtonPlayground() {
  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [fullWidth, setFullWidth] = useState(false);
  const [withLeftIcon, setWithLeftIcon] = useState(false);
  const [withRightIcon, setWithRightIcon] = useState(true);
  const [codeFormat, setCodeFormat] = useState<"react" | "html">("react");
  const [copied, setCopied] = useState(false);
  const [clicks, setClicks] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const classList = getButtonClassName({
    variant,
    size,
    loading,
    disabled,
    fullWidth,
  });

  const reactProps = [
    variant !== "primary" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    loading ? "loading" : null,
    disabled ? "disabled" : null,
    fullWidth ? "fullWidth" : null,
    withLeftIcon && !loading ? "leftIcon={<Sparkles size={15} />}" : null,
    withRightIcon && !loading ? "rightIcon={<ArrowRight size={15} />}" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Button${reactProps ? ` ${reactProps}` : ""}>\n  Continue\n</Button>`;

  const htmlAttrs = [
    `type="button"`,
    `class="${classList}"`,
    disabled || loading ? "disabled" : null,
    loading ? `aria-busy="true"` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const htmlCode = `<button ${htmlAttrs}>\n  ${loading ? `<span class="asapn-btn-spinner" aria-hidden="true"></span>\n  ` : ""}<span>Continue</span>\n</button>`;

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
        <span>BUTTON PLAYGROUND</span>
        <span className="showcase-count">
          {clicks > 0 ? `Clicked ${clicks}×` : "Interactive preview"}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Button variants">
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

          <div className="showcase-controls" aria-label="Button sizes and states">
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
            <button
              type="button"
              className={loading ? "control-pill active" : "control-pill"}
              onClick={() => setLoading((prev) => !prev)}
            >
              loading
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
              className={fullWidth ? "control-pill active" : "control-pill"}
              onClick={() => setFullWidth((prev) => !prev)}
            >
              fullWidth
            </button>
            <button
              type="button"
              className={withLeftIcon ? "control-pill active" : "control-pill"}
              onClick={() => setWithLeftIcon((prev) => !prev)}
            >
              leftIcon
            </button>
            <button
              type="button"
              className={withRightIcon ? "control-pill active" : "control-pill"}
              onClick={() => setWithRightIcon((prev) => !prev)}
            >
              rightIcon
            </button>
          </div>

          <div className="showcase-canvas">
            <Button
              variant={variant}
              size={size}
              loading={loading}
              disabled={disabled}
              fullWidth={fullWidth}
              leftIcon={withLeftIcon ? <Sparkles size={15} /> : undefined}
              rightIcon={withRightIcon ? <ArrowRight size={15} /> : undefined}
              onClick={() => setClicks((count) => count + 1)}
            >
              Continue
            </Button>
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
