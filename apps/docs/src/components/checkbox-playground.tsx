"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Checkbox,
  getCheckboxControlClassName,
  getCheckboxLabelClassName,
  type CheckboxSize,
} from "@asapn/react";

const sizes: CheckboxSize[] = ["xs", "sm", "md", "lg", "xl"];

export function CheckboxPlayground() {
  const [size, setSize] = useState<CheckboxSize>("md");
  const [checked, setChecked] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [required, setRequired] = useState(false);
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

  const reactProps = [
    `label="Accept terms and conditions"`,
    size !== "md" ? `size="${size}"` : null,
    indeterminate ? "indeterminate" : null,
    !indeterminate && checked ? "defaultChecked" : null,
    disabled ? "disabled" : null,
    required ? "required" : null,
    invalid ? `errorMessage="Please accept the terms to continue."` : `helperText="You can update this preference anytime."`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `<Checkbox\n  ${reactProps}\n/>`;

  const labelClass = getCheckboxLabelClassName({ disabled, invalid });
  const controlClass = getCheckboxControlClassName({ size });

  const htmlCode = `<div class="asapn-checkbox-field">\n  <label class="${labelClass}">\n    <span class="${controlClass}">\n      <input type="checkbox" class="asapn-checkbox"${checked && !indeterminate ? " checked" : ""}${disabled ? " disabled" : ""}${required ? " required" : ""}${invalid ? ' aria-invalid="true"' : ""} />\n      <span class="asapn-checkbox-box" aria-hidden="true">\n        <span class="asapn-checkbox-indicator">✓</span>\n      </span>\n    </span>\n    <span class="asapn-checkbox-text">Accept terms and conditions</span>\n  </label>\n</div>`;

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
        <span>CHECKBOX PLAYGROUND</span>
        <span className="showcase-count">Interactive preview</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Checkbox sizes and states">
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
              className={indeterminate ? "control-pill active" : "control-pill"}
              onClick={() => setIndeterminate((prev) => !prev)}
            >
              indeterminate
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
              className={invalid ? "control-pill active" : "control-pill"}
              onClick={() => setInvalid((prev) => !prev)}
            >
              error
            </button>
            <button
              type="button"
              className={required ? "control-pill active" : "control-pill"}
              onClick={() => setRequired((prev) => !prev)}
            >
              required
            </button>
          </div>

          <div className="showcase-canvas">
            <Checkbox
              size={size}
              label="Accept terms and conditions"
              checked={checked}
              indeterminate={indeterminate}
              onChange={(e) => {
                setIndeterminate(false);
                setChecked(e.target.checked);
              }}
              disabled={disabled}
              required={required}
              errorMessage={invalid ? "Please accept the terms to continue." : undefined}
              helperText={!invalid ? "You can update this preference anytime." : undefined}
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
