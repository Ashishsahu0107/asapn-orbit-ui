"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Avatar,
  getAvatarClassName,
  type AvatarShape,
  type AvatarSize,
  type AvatarStatus,
  type AvatarStatusPosition,
  type AvatarVariant,
} from "@asapn/react";

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
const variants: AvatarVariant[] = ["primary", "neutral", "success", "warning", "danger", "info"];
const statuses: Array<AvatarStatus | "none"> = ["online", "away", "busy", "offline", "none"];
const positions: AvatarStatusPosition[] = ["bottom-right", "top-right", "bottom-left", "top-left"];

export function AvatarPlayground() {
  const [size, setSize] = useState<AvatarSize>("lg");
  const [shape, setShape] = useState<AvatarShape>("circle");
  const [variant, setVariant] = useState<AvatarVariant>("primary");
  const [status, setStatus] = useState<AvatarStatus | "none">("online");
  const [statusPosition, setStatusPosition] = useState<AvatarStatusPosition>("bottom-right");
  const [bordered, setBordered] = useState(true);
  const [mode, setMode] = useState<"initials" | "fallback">("initials");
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

  const avatarClass = getAvatarClassName({
    size,
    shape,
    variant,
    bordered,
  });

  const reactProps = [
    mode === "initials" ? `name="Ada Lovelace"` : `alt="Workspace member"`,
    size !== "md" ? `size="${size}"` : null,
    shape !== "circle" ? `shape="${shape}"` : null,
    variant !== "primary" ? `variant="${variant}"` : null,
    bordered ? "bordered" : null,
    status !== "none" ? `status="${status}"` : null,
    status !== "none" && statusPosition !== "bottom-right"
      ? `statusPosition="${statusPosition}"`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Avatar ${reactProps} />`;

  const htmlCode = `<span class="${avatarClass}" role="img" aria-label="${mode === "initials" ? "Ada Lovelace" : "User avatar"}">\n  <span class="asapn-avatar-initials" aria-hidden="true">${mode === "initials" ? "AL" : "U"}</span>${status !== "none" ? `\n  <span role="status" aria-label="Status: ${status}" class="asapn-avatar-status asapn-avatar-status-${status} asapn-avatar-status-${statusPosition}"></span>` : ""}\n</span>`;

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
        <span>AVATAR PLAYGROUND</span>
        <span className="showcase-count">Interactive preview</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Avatar sizes and shapes">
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
            {(["circle", "rounded"] as AvatarShape[]).map((item) => (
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
              className={mode === "initials" ? "control-pill active" : "control-pill"}
              onClick={() =>
                setMode((prev) => (prev === "initials" ? "fallback" : "initials"))
              }
            >
              {mode}
            </button>
            <button
              type="button"
              className={bordered ? "control-pill active" : "control-pill"}
              onClick={() => setBordered((prev) => !prev)}
            >
              bordered
            </button>
          </div>

          <div className="showcase-controls" aria-label="Avatar variants and status">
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
            {statuses.map((item) => (
              <button
                key={item}
                type="button"
                className={status === item ? "control-pill active" : "control-pill"}
                onClick={() => setStatus(item)}
              >
                {item}
              </button>
            ))}
            {status !== "none" &&
              positions.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  className={statusPosition === pos ? "control-pill active" : "control-pill"}
                  onClick={() => setStatusPosition(pos)}
                >
                  {pos}
                </button>
              ))}
          </div>

          <div className="showcase-canvas">
            <Avatar
              name={mode === "initials" ? "Ada Lovelace" : undefined}
              alt={mode === "initials" ? "Ada Lovelace" : "Workspace member"}
              size={size}
              shape={shape}
              variant={variant}
              bordered={bordered}
              status={status === "none" ? undefined : status}
              statusPosition={statusPosition}
            />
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
