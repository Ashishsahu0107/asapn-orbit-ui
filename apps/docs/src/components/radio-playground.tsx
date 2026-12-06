"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Radio,
  RadioGroup,
  getRadioControlClassName,
  getRadioLabelClassName,
  type RadioSize,
} from "@asapn/react";

const sizes: RadioSize[] = ["xs", "sm", "md", "lg", "xl"];

export function RadioPlayground() {
  const [size, setSize] = useState<RadioSize>("md");
  const [orientation, setOrientation] = useState<"vertical" | "horizontal">("vertical");
  const [value, setValue] = useState("pro");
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

  const groupProps = [
    `label="Subscription plan"`,
    `name="plan"`,
    `value="${value}"`,
    size !== "md" ? `size="${size}"` : null,
    orientation !== "vertical" ? `orientation="${orientation}"` : null,
    disabled ? "disabled" : null,
    required ? "required" : null,
    invalid
      ? `errorMessage="Please choose an eligible plan."`
      : `helperText="Use arrow keys to switch between options."`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `<RadioGroup\n  ${groupProps}\n>\n  <Radio value="starter" label="Starter" description="For personal prototypes" />\n  <Radio value="pro" label="Pro" description="For production teams" />\n</RadioGroup>`;

  const labelClass = getRadioLabelClassName({ disabled, invalid });
  const controlClass = getRadioControlClassName({ size });
  const groupClass =
    orientation === "horizontal"
      ? "asapn-radio-group asapn-radio-group-horizontal"
      : "asapn-radio-group";

  const htmlCode = `<fieldset role="radiogroup" class="${groupClass}"${disabled ? " disabled" : ""}>\n  <legend class="asapn-label">Subscription plan</legend>\n  <div class="asapn-radio-group-items">\n    <div class="asapn-radio-field">\n      <label class="${labelClass}">\n        <span class="${controlClass}">\n          <input type="radio" name="plan" value="starter" class="asapn-radio"${value === "starter" ? " checked" : ""} />\n          <span class="asapn-radio-circle" aria-hidden="true"><span class="asapn-radio-dot"></span></span>\n        </span>\n        <span class="asapn-radio-content"><span class="asapn-radio-text">Starter</span></span>\n      </label>\n    </div>\n    <div class="asapn-radio-field">\n      <label class="${labelClass}">\n        <span class="${controlClass}">\n          <input type="radio" name="plan" value="pro" class="asapn-radio"${value === "pro" ? " checked" : ""} />\n          <span class="asapn-radio-circle" aria-hidden="true"><span class="asapn-radio-dot"></span></span>\n        </span>\n        <span class="asapn-radio-content"><span class="asapn-radio-text">Pro</span></span>\n      </label>\n    </div>\n  </div>\n</fieldset>`;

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
        <span>RADIO PLAYGROUND</span>
        <span className="showcase-count">Selected: {value}</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Radio sizes and layout">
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

          <div className="showcase-canvas showcase-canvas-col">
            <RadioGroup
              label="Subscription plan"
              name="playground-plan"
              size={size}
              orientation={orientation}
              value={value}
              onChange={setValue}
              disabled={disabled}
              required={required}
              errorMessage={invalid ? "Please choose an eligible plan." : undefined}
              helperText={!invalid ? "Use arrow keys to switch between options." : undefined}
            >
              <Radio
                value="starter"
                label="Starter"
                description="For personal prototypes"
              />
              <Radio
                value="pro"
                label="Pro"
                description="For production teams"
              />
            </RadioGroup>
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
