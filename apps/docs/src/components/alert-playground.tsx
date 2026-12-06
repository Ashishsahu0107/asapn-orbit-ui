"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Alert,
  Button,
  getAlertClassName,
  getAlertRole,
  type AlertAppearance,
  type AlertSize,
  type AlertVariant,
} from "@asapn/react";

const variants: AlertVariant[] = ["primary", "success", "warning", "danger", "info", "neutral"];
const appearances: AlertAppearance[] = ["soft", "solid", "outline"];
const sizes: AlertSize[] = ["sm", "md", "lg"];

export function AlertPlayground() {
  const [variant, setVariant] = useState<AlertVariant>("info");
  const [appearance, setAppearance] = useState<AlertAppearance>("soft");
  const [size, setSize] = useState<AlertSize>("md");
  const [bordered, setBordered] = useState(true);
  const [dismissible, setDismissible] = useState(true);
  const [withActions, setWithActions] = useState(false);
  const [dismissKey, setDismissKey] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);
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

  const alertClass = getAlertClassName({
    variant,
    appearance,
    size,
    bordered,
  });
  const role = getAlertRole(variant);

  const reactProps = [
    variant !== "info" ? `variant="${variant}"` : null,
    appearance !== "soft" ? `appearance="${appearance}"` : null,
    size !== "md" ? `size="${size}"` : null,
    !bordered ? "bordered={false}" : null,
    `title="System update"`,
    `description="All CSS variables are synced across Light and Dark themes."`,
    withActions
      ? `actions={<Button size="xs" variant="secondary">Review</Button>}`
      : null,
    dismissible ? "dismissible" : null,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `<Alert\n  ${reactProps}\n/>`;

  const htmlCode = `<div role="${role}" class="${alertClass}">\n  <div class="asapn-alert-body">\n    <div class="asapn-alert-title">System update</div>\n    <p class="asapn-alert-description">All CSS variables are synced across Light and Dark themes.</p>\n  </div>${dismissible ? `\n  <button type="button" class="asapn-alert-close" aria-label="Dismiss alert">×</button>` : ""}\n</div>`;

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
        <span>ALERT PLAYGROUND</span>
        <span className="showcase-count">role=&quot;{role}&quot;</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Alert variants">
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

          <div className="showcase-controls" aria-label="Alert appearances, sizes, and options">
            {appearances.map((item) => (
              <button
                key={item}
                type="button"
                className={appearance === item ? "control-pill active" : "control-pill"}
                onClick={() => setAppearance(item)}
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
            <button
              type="button"
              className={bordered ? "control-pill active" : "control-pill"}
              onClick={() => setBordered((prev) => !prev)}
            >
              bordered
            </button>
            <button
              type="button"
              className={withActions ? "control-pill active" : "control-pill"}
              onClick={() => setWithActions((prev) => !prev)}
            >
              actions
            </button>
            <button
              type="button"
              className={dismissible ? "control-pill active" : "control-pill"}
              onClick={() => {
                setDismissible((prev) => !prev);
                setIsDismissed(false);
                setDismissKey((k) => k + 1);
              }}
            >
              dismissible
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            {isDismissed ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsDismissed(false);
                  setDismissKey((k) => k + 1);
                }}
              >
                Restore alert
              </Button>
            ) : (
              <Alert
                key={dismissKey}
                variant={variant}
                appearance={appearance}
                size={size}
                bordered={bordered}
                dismissible={dismissible}
                onDismiss={() => setIsDismissed(true)}
                title="System update"
                description="All CSS variables are synced across Light and Dark themes."
                actions={
                  withActions ? (
                    <>
                      <Button size="xs" variant="secondary">
                        Review
                      </Button>
                      <Button size="xs" variant="ghost">
                        Learn more
                      </Button>
                    </>
                  ) : undefined
                }
              />
            )}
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
