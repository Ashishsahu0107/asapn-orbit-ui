"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonCard,
  SkeletonGroup,
  SkeletonInput,
  SkeletonList,
  SkeletonTable,
  getSkeletonClassName,
  type SkeletonAnimation,
  type SkeletonSpeed,
} from "@asapn/react";

const animations: SkeletonAnimation[] = ["shimmer", "pulse", "wave", "none"];
const speeds: SkeletonSpeed[] = ["slow", "normal", "fast"];
type Preset = "profile" | "card" | "list" | "table" | "form";
const presets: Preset[] = ["profile", "card", "list", "table", "form"];

export function SkeletonPlayground() {
  const [animation, setAnimation] = useState<SkeletonAnimation>("shimmer");
  const [speed, setSpeed] = useState<SkeletonSpeed>("normal");
  const [preset, setPreset] = useState<Preset>("profile");
  const [loading, setLoading] = useState(true);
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

  const skClass = getSkeletonClassName({ variant: "rounded", animation, speed });

  const reactCode =
    preset === "card"
      ? `<SkeletonCard animation="${animation}" speed="${speed}" hasAvatar />`
      : preset === "list"
        ? `<SkeletonList items={3} animation="${animation}" speed="${speed}" />`
        : preset === "table"
          ? `<SkeletonTable rows={3} columns={4} animation="${animation}" speed="${speed}" />`
          : preset === "form"
            ? `<SkeletonGroup direction="column">\n  <SkeletonInput animation="${animation}" speed="${speed}" />\n  <SkeletonButton animation="${animation}" speed="${speed}" />\n</SkeletonGroup>`
            : `<SkeletonGroup loading={${loading}}>\n  <SkeletonAvatar size="lg" animation="${animation}" speed="${speed}" />\n  <SkeletonText lines={2} lastLineWidth="65%" animation="${animation}" speed="${speed}" />\n</SkeletonGroup>`;

  const htmlCode = `<div role="status" aria-busy="true" class="asapn-skeleton-group">\n  <span class="asapn-skeleton-sr-only">Loading content</span>\n  <span aria-hidden="true" class="${skClass}" style="width: 48px; height: 48px; border-radius: 9999px;"></span>\n  <div class="asapn-skeleton-text-stack">\n    <span aria-hidden="true" class="asapn-skeleton asapn-skeleton-text asapn-skeleton-${animation}"></span>\n    <span aria-hidden="true" class="asapn-skeleton asapn-skeleton-text asapn-skeleton-${animation}" style="width: 65%;"></span>\n  </div>\n</div>`;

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
        <span>SKELETON PLAYGROUND</span>
        <span className="showcase-count">
          {preset} · {animation} · {speed}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Skeleton presets">
            {presets.map((item) => (
              <button
                key={item}
                type="button"
                className={preset === item ? "control-pill active" : "control-pill"}
                onClick={() => setPreset(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Skeleton animations and speeds">
            {animations.map((item) => (
              <button
                key={item}
                type="button"
                className={animation === item ? "control-pill active" : "control-pill"}
                onClick={() => setAnimation(item)}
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
                speed: {item}
              </button>
            ))}
            <button
              type="button"
              className={loading ? "control-pill active" : "control-pill"}
              onClick={() => setLoading((prev) => !prev)}
            >
              loading: {loading ? "on" : "off"}
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            {!loading ? (
              <div className="asapn-text-sm">
                <strong>Content loaded!</strong> Toggle <code>loading: on</code> to inspect the{" "}
                <code>{preset}</code> skeleton layout.
              </div>
            ) : preset === "card" ? (
              <SkeletonCard animation={animation} speed={speed} hasAvatar />
            ) : preset === "list" ? (
              <SkeletonList items={3} animation={animation} speed={speed} />
            ) : preset === "table" ? (
              <SkeletonTable rows={3} columns={4} animation={animation} speed={speed} />
            ) : preset === "form" ? (
              <SkeletonGroup direction="column">
                <SkeletonInput animation={animation} speed={speed} />
                <SkeletonInput animation={animation} speed={speed} />
                <SkeletonButton animation={animation} speed={speed} />
              </SkeletonGroup>
            ) : (
              <SkeletonGroup>
                <SkeletonAvatar size="lg" animation={animation} speed={speed} />
                <div className="asapn-skeleton-text-stack">
                  <Skeleton width="160px" height="16px" animation={animation} speed={speed} />
                  <Skeleton width="110px" height="12px" animation={animation} speed={speed} />
                </div>
              </SkeletonGroup>
            )}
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
