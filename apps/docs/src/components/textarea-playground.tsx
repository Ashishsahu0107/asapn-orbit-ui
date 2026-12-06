"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Textarea,
  getTextareaClassName,
  type TextareaSize,
  type TextareaState,
} from "@asapn/react";

const sizes: TextareaSize[] = ["xs", "sm", "md", "lg", "xl"];
const states: TextareaState[] = ["default", "error", "success", "warning"];

export function TextareaPlayground() {
  const [size, setSize] = useState<TextareaSize>("md");
  const [state, setState] = useState<TextareaState>("default");
  const [resizable, setResizable] = useState(true);
  const [showCount, setShowCount] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [required, setRequired] = useState(false);
  const [fullWidth, setFullWidth] = useState(true);
  const [value, setValue] = useState("Built with centralized CSS tokens.");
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

  const maxLength = 160;
  const textareaClass = getTextareaClassName({
    size,
    state,
    resizable,
    disabled,
    fullWidth,
  });

  const helperMessage =
    state === "error"
      ? "Description must be at least 10 characters."
      : state === "success"
        ? "Description looks great."
        : state === "warning"
          ? "Keep it concise for preview cards."
          : "Share a brief summary for your team.";

  const reactProps = [
    `label="Project summary"`,
    size !== "md" ? `size="${size}"` : null,
    state !== "default" ? `state="${state}"` : null,
    `rows={4}`,
    `maxLength={${maxLength}}`,
    showCount ? "showCount" : null,
    !resizable ? "resizable={false}" : null,
    required ? "required" : null,
    disabled ? "disabled" : null,
    fullWidth ? "fullWidth" : null,
    state === "error"
      ? `errorMessage="${helperMessage}"`
      : `helperText="${helperMessage}"`,
    `placeholder="Write a summary..."`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `<Textarea\n  ${reactProps}\n/>`;

  const htmlCode = `<div class="${fullWidth ? "asapn-field asapn-field-full" : "asapn-field"}">\n  <label for="demo-textarea" class="asapn-label">Project summary</label>\n  <textarea id="demo-textarea" rows="4" maxlength="${maxLength}" class="${textareaClass}" placeholder="Write a summary..."${required ? " required" : ""}${disabled ? " disabled" : ""}${state === "error" ? ' aria-invalid="true"' : ""}></textarea>\n  <div class="asapn-field-footer">\n    <p class="${state !== "default" ? `asapn-helper asapn-helper-${state}` : "asapn-helper"}">${helperMessage}</p>${showCount ? `\n    <span class="asapn-textarea-counter">${value.length}/${maxLength}</span>` : ""}\n  </div>\n</div>`;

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
        <span>TEXTAREA PLAYGROUND</span>
        <span className="showcase-count">Interactive preview</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Textarea sizes">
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
            {states.map((item) => (
              <button
                key={item}
                type="button"
                className={state === item ? "control-pill active" : "control-pill"}
                onClick={() => setState(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Textarea options">
            <button
              type="button"
              className={showCount ? "control-pill active" : "control-pill"}
              onClick={() => setShowCount((prev) => !prev)}
            >
              showCount
            </button>
            <button
              type="button"
              className={resizable ? "control-pill active" : "control-pill"}
              onClick={() => setResizable((prev) => !prev)}
            >
              resizable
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
              className={required ? "control-pill active" : "control-pill"}
              onClick={() => setRequired((prev) => !prev)}
            >
              required
            </button>
            <button
              type="button"
              className={fullWidth ? "control-pill active" : "control-pill"}
              onClick={() => setFullWidth((prev) => !prev)}
            >
              fullWidth
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Textarea
              size={size}
              state={state}
              label="Project summary"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={4}
              maxLength={maxLength}
              showCount={showCount}
              resizable={resizable}
              disabled={disabled}
              required={required}
              fullWidth={fullWidth}
              placeholder="Write a summary..."
              helperText={state === "error" ? undefined : helperMessage}
              errorMessage={state === "error" ? helperMessage : undefined}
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
