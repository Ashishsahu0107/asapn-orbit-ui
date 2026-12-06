"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Switch,
  getSwitchControlClassName,
  getSwitchLabelClassName,
  type SwitchLabelPosition,
  type SwitchSize,
} from "@asapn/react";

const sizes: SwitchSize[] = ["xs", "sm", "md", "lg", "xl"];

export function SwitchPlayground() {
  const [size, setSize] = useState<SwitchSize>("md");
  const [labelPosition, setLabelPosition] = useState<SwitchLabelPosition>("right");
  const [checked, setChecked] = useState(true);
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
    `label="Email notifications"`,
    `description="Receive alerts for workspace activity"`,
    size !== "md" ? `size="${size}"` : null,
    labelPosition !== "right" ? `labelPosition="${labelPosition}"` : null,
    checked ? "defaultChecked" : null,
    disabled ? "disabled" : null,
    required ? "required" : null,
    invalid
      ? `errorMessage="Notifications must be enabled for admins."`
      : `helperText="You can change this anytime."`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `<Switch\n  ${reactProps}\n/>`;

  const labelClass = getSwitchLabelClassName({ labelPosition, disabled, invalid });
  const controlClass = getSwitchControlClassName({ size });

  const htmlCode = `<div class="asapn-switch-field">\n  <label class="${labelClass}">\n    <span class="${controlClass}">\n      <input type="checkbox" role="switch" aria-checked="${checked}" class="asapn-switch"${checked ? " checked" : ""}${disabled ? " disabled" : ""}${required ? " required" : ""}${invalid ? ' aria-invalid="true"' : ""} />\n      <span class="asapn-switch-track" aria-hidden="true"><span class="asapn-switch-thumb"></span></span>\n    </span>\n    <span class="asapn-switch-content">\n      <span class="asapn-switch-text">Email notifications</span>\n    </span>\n  </label>\n</div>`;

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
        <span>SWITCH PLAYGROUND</span>
        <span className="showcase-count">State: {checked ? "On" : "Off"}</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Switch sizes and states">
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
              className={labelPosition === "left" ? "control-pill active" : "control-pill"}
              onClick={() =>
                setLabelPosition((prev) => (prev === "right" ? "left" : "right"))
              }
            >
              label: {labelPosition}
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
            <Switch
              size={size}
              labelPosition={labelPosition}
              label="Email notifications"
              description="Receive alerts for workspace activity"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              disabled={disabled}
              required={required}
              errorMessage={
                invalid ? "Notifications must be enabled for admins." : undefined
              }
              helperText={!invalid ? "You can change this anytime." : undefined}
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
