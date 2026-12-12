"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, Search } from "lucide-react";
import { Input, getInputWrapClassName, type InputSize, type InputState, type InputType } from "@asapn/react";

const types: InputType[] = ["text", "email", "password", "number", "search", "tel", "url"];
const sizes: InputSize[] = ["xs", "sm", "md", "lg", "xl"];
const states: InputState[] = ["default", "error", "success", "warning"];

export function InputPlayground() {
  const [type, setType] = useState<InputType>("email");
  const [size, setSize] = useState<InputSize>("md");
  const [state, setState] = useState<InputState>("default");
  const [disabled, setDisabled] = useState(false);
  const [required, setRequired] = useState(false);
  const [fullWidth, setFullWidth] = useState(true);
  const [withLeftIcon, setWithLeftIcon] = useState(true);
  const [value, setValue] = useState("alex@asapn.dev");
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

  const wrapClass = getInputWrapClassName({ size, state, disabled });
  const helperMessage =
    state === "error"
      ? "Please enter a valid value."
      : state === "success"
        ? "Looks good!"
        : state === "warning"
          ? "Check this value before continuing."
          : "We will never share your information.";

  const reactProps = [
    `label="Workspace field"`,
    type !== "text" ? `type="${type}"` : null,
    size !== "md" ? `size="${size}"` : null,
    state !== "default" ? `state="${state}"` : null,
    required ? "required" : null,
    disabled ? "disabled" : null,
    fullWidth ? "fullWidth" : null,
    withLeftIcon ? "leftIcon={<Mail size={15} />}" : null,
    state === "error"
      ? `errorMessage="${helperMessage}"`
      : `helperText="${helperMessage}"`,
    `placeholder="Enter ${type}..."`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `import { useState } from "react";
import { Input } from "@asapn/react";

export default function InputExample() {
  const [value, setValue] = useState("");

  return (
    <Input
      ${reactProps.replace(/\n  /g, "\n      ").replace(/"/g, '"')}
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}`;

  const htmlCode = `<div class="${fullWidth ? "asapn-field asapn-field-full" : "asapn-field"}">\n  <label for="demo-input" class="asapn-label">Workspace field</label>\n  <div class="${wrapClass}">\n    <input id="demo-input" type="${type}" class="asapn-input" placeholder="Enter ${type}..."${required ? " required" : ""}${disabled ? " disabled" : ""}${state === "error" ? ' aria-invalid="true"' : ""} />\n  </div>\n  <p class="${state !== "default" ? `asapn-helper asapn-helper-${state}` : "asapn-helper"}">${helperMessage}</p>\n</div>`;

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
        <span>INPUT PLAYGROUND</span>
        <span className="showcase-count">Interactive preview</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Input types">
            {types.map((item) => (
              <button
                key={item}
                type="button"
                className={type === item ? "control-pill active" : "control-pill"}
                onClick={() => setType(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Input sizes and states">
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
            <button
              type="button"
              className={withLeftIcon ? "control-pill active" : "control-pill"}
              onClick={() => setWithLeftIcon((prev) => !prev)}
            >
              leftIcon
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Input
              type={type}
              size={size}
              state={state}
              label="Workspace field"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`Enter ${type}...`}
              helperText={state === "error" ? undefined : helperMessage}
              errorMessage={state === "error" ? helperMessage : undefined}
              disabled={disabled}
              required={required}
              fullWidth={fullWidth}
              leftIcon={
                withLeftIcon ? (
                  type === "search" ? (
                    <Search size={15} />
                  ) : (
                    <Mail size={15} />
                  )
                ) : undefined
              }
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
