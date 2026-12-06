"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import {
  Badge,
  getBadgeClassName,
  type BadgeAppearance,
  type BadgeShape,
  type BadgeSize,
  type BadgeVariant,
} from "@asapn/react";

const variants: BadgeVariant[] = [
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
];
const sizes: BadgeSize[] = ["xs", "sm", "md", "lg"];
const appearances: BadgeAppearance[] = ["soft", "solid", "outline"];
const shapes: BadgeShape[] = ["pill", "rounded"];

export function BadgePlayground() {
  const [variant, setVariant] = useState<BadgeVariant>("primary");
  const [size, setSize] = useState<BadgeSize>("md");
  const [appearance, setAppearance] = useState<BadgeAppearance>("soft");
  const [shape, setShape] = useState<BadgeShape>("pill");
  const [dot, setDot] = useState(true);
  const [withIcon, setWithIcon] = useState(false);
  const [dismissible, setDismissible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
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

  const badgeClass = getBadgeClassName({
    variant,
    size,
    appearance,
    shape,
  });

  const reactProps = [
    variant !== "neutral" ? `variant="${variant}"` : null,
    appearance !== "soft" ? `appearance="${appearance}"` : null,
    size !== "md" ? `size="${size}"` : null,
    shape !== "pill" ? `shape="${shape}"` : null,
    dot ? "dot" : null,
    withIcon ? "leftIcon={<Sparkles size={11} />}" : null,
    dismissible ? `dismissible onDismiss={() => {}}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Badge${reactProps ? ` ${reactProps}` : ""}>Status</Badge>`;

  const htmlCode = `<span class="${badgeClass}">${dot ? `\n  <span class="asapn-badge-dot" aria-hidden="true"></span>` : ""}\n  <span>Status</span>${dismissible ? `\n  <button type="button" class="asapn-badge-close" aria-label="Dismiss badge">×</button>` : ""}\n</span>`;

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
        <span>BADGE PLAYGROUND</span>
        <span className="showcase-count">Interactive preview</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Badge variants">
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

          <div className="showcase-controls" aria-label="Badge appearance, sizes, and options">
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
            {shapes.map((item) => (
              <button
                key={item}
                type="button"
                className={shape === item ? "control-pill active" : "control-pill"}
                onClick={() => setShape(item)}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              className={dot ? "control-pill active" : "control-pill"}
              onClick={() => setDot((prev) => !prev)}
            >
              dot
            </button>
            <button
              type="button"
              className={withIcon ? "control-pill active" : "control-pill"}
              onClick={() => setWithIcon((prev) => !prev)}
            >
              icon
            </button>
            <button
              type="button"
              className={dismissible ? "control-pill active" : "control-pill"}
              onClick={() => {
                setDismissible((prev) => !prev);
                setDismissed(false);
              }}
            >
              dismissible
            </button>
          </div>

          <div className="showcase-canvas">
            {dismissed ? (
              <button
                type="button"
                className="button button-small button-quiet"
                onClick={() => setDismissed(false)}
              >
                Restore badge
              </button>
            ) : (
              <Badge
                variant={variant}
                appearance={appearance}
                size={size}
                shape={shape}
                dot={dot}
                leftIcon={withIcon ? <Sparkles size={11} /> : undefined}
                dismissible={dismissible}
                onDismiss={() => setDismissed(true)}
              >
                Status
              </Badge>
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
