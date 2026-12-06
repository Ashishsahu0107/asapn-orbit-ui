"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Layers3 } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  getCardClassName,
  type CardOrientation,
  type CardSize,
  type CardVariant,
} from "@asapn/react";

const variants: CardVariant[] = ["default", "bordered", "elevated", "outlined", "interactive"];
const sizes: CardSize[] = ["sm", "md", "lg", "xl"];

export function CardPlayground() {
  const [variant, setVariant] = useState<CardVariant>("elevated");
  const [size, setSize] = useState<CardSize>("md");
  const [orientation, setOrientation] = useState<CardOrientation>("vertical");
  const [clicks, setClicks] = useState(0);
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

  const isInteractive = variant === "interactive";
  const cardClass = getCardClassName({ variant, size, orientation });

  const reactProps = [
    variant !== "default" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    orientation !== "vertical" ? `orientation="${orientation}"` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Card${reactProps ? ` ${reactProps}` : ""}>\n  <CardHeader\n    icon={<Layers3 size={17} />}\n    title="Design system"\n    description="Centralized tokens and components"\n  />\n  <CardContent>\n    Build consistent interfaces across Light and Dark themes.\n  </CardContent>${
    !isInteractive
      ? `\n  <CardFooter>\n    <Badge variant="primary">v0.1</Badge>\n    <Button size="xs">Explore</Button>\n  </CardFooter>`
      : ""
  }\n</Card>`;

  const htmlCode = `<article class="${cardClass}">\n  <div class="asapn-card-header">\n    <div class="asapn-card-header-main">\n      <div>\n        <h3 class="asapn-card-title">Design system</h3>\n        <p class="asapn-card-description">Centralized tokens and components</p>\n      </div>\n    </div>\n  </div>\n  <div class="asapn-card-content">\n    Build consistent interfaces across Light and Dark themes.\n  </div>\n</article>`;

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
        <span>CARD PLAYGROUND</span>
        <span className="showcase-count">
          {isInteractive && clicks > 0 ? `Clicked ${clicks}×` : "Interactive preview"}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Card variants">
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

          <div className="showcase-controls" aria-label="Card sizes and orientation">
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
              className={orientation === "horizontal" ? "control-pill active" : "control-pill"}
              onClick={() =>
                setOrientation((prev) => (prev === "vertical" ? "horizontal" : "vertical"))
              }
            >
              {orientation}
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Card
              variant={variant}
              size={size}
              orientation={orientation}
              onClick={isInteractive ? () => setClicks((c) => c + 1) : undefined}
            >
              <CardHeader
                icon={<Layers3 size={17} />}
                title="Design system"
                description="Centralized tokens and components"
                action={<Badge variant="primary">v0.1</Badge>}
              />
              <CardContent>
                Build consistent interfaces across Light and Dark themes with zero hardcoded
                colors.
              </CardContent>
              {!isInteractive && (
                <CardFooter>
                  <div className="asapn-cluster">
                    <Avatar name="Ada Lovelace" size="xs" />
                    <span className="asapn-text-sm asapn-text-muted">ASAPN Core</span>
                  </div>
                  <Button size="xs" variant="secondary">
                    Explore
                  </Button>
                </CardFooter>
              )}
            </Card>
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
