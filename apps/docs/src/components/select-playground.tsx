"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Layers3 } from "lucide-react";
import {
  Select,
  type SelectOptionsInput,
  type SelectSize,
  type SelectState,
} from "@asapn/react";

const sizes: SelectSize[] = ["xs", "sm", "md", "lg", "xl"];
const states: SelectState[] = ["default", "error", "success", "warning"];

const sampleOptions: SelectOptionsInput = [
  {
    label: "Core",
    options: [
      { value: "tokens", label: "Design Tokens" },
      { value: "utilities", label: "Utility Engine" },
      { value: "themes", label: "Light & Dark Themes" },
    ],
  },
  {
    label: "Components",
    options: [
      { value: "button", label: "Button" },
      { value: "input", label: "Input" },
      { value: "textarea", label: "Textarea" },
      { value: "select", label: "Select (Beta)", disabled: true },
    ],
  },
];

export function SelectPlayground() {
  const [size, setSize] = useState<SelectSize>("md");
  const [state, setState] = useState<SelectState>("default");
  const [multiple, setMultiple] = useState(false);
  const [searchable, setSearchable] = useState(true);
  const [clearable, setClearable] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [required, setRequired] = useState(false);
  const [fullWidth, setFullWidth] = useState(true);
  const [singleValue, setSingleValue] = useState<string>("tokens");
  const [multiValue, setMultiValue] = useState<string[]>(["tokens", "button"]);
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

  const helperMessage =
    state === "error"
      ? "Please select at least one module."
      : state === "success"
        ? "Module configuration verified."
        : state === "warning"
          ? "Some selected modules are in preview."
          : "Choose one or more ASAPN UI packages.";

  const reactProps = [
    `label="Framework module"`,
    `options={options}`,
    multiple ? "multiple" : null,
    searchable ? "searchable" : null,
    clearable ? "clearable" : null,
    size !== "md" ? `size="${size}"` : null,
    state !== "default" ? `state="${state}"` : null,
    required ? "required" : null,
    disabled ? "disabled" : null,
    fullWidth ? "fullWidth" : null,
    state === "error"
      ? `errorMessage="${helperMessage}"`
      : `helperText="${helperMessage}"`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `<Select\n  ${reactProps}\n/>`;

  const htmlClasses = [
    "asapn-select",
    `asapn-select-${size}`,
    state !== "default" ? `asapn-select-${state}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const htmlCode = `<div class="${fullWidth ? "asapn-field asapn-field-full" : "asapn-field"}">\n  <label for="native-select" class="asapn-label">Framework module</label>\n  <div class="asapn-select-wrap">\n    <select id="native-select" class="${htmlClasses}"${required ? " required" : ""}${disabled ? " disabled" : ""}>\n      <option value="tokens">Design Tokens</option>\n      <option value="button">Button</option>\n      <option value="input">Input</option>\n    </select>\n  </div>\n  <p class="${state !== "default" ? `asapn-helper asapn-helper-${state}` : "asapn-helper"}">${helperMessage}</p>\n</div>`;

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
        <span>SELECT PLAYGROUND</span>
        <span className="showcase-count">Interactive preview</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Select sizes and states">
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

          <div className="showcase-controls" aria-label="Select options">
            <button
              type="button"
              className={multiple ? "control-pill active" : "control-pill"}
              onClick={() => setMultiple((prev) => !prev)}
            >
              multiple
            </button>
            <button
              type="button"
              className={searchable ? "control-pill active" : "control-pill"}
              onClick={() => setSearchable((prev) => !prev)}
            >
              searchable
            </button>
            <button
              type="button"
              className={clearable ? "control-pill active" : "control-pill"}
              onClick={() => setClearable((prev) => !prev)}
            >
              clearable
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
            <Select
              key={multiple ? "multi" : "single"}
              options={sampleOptions}
              value={multiple ? multiValue : singleValue}
              onChange={(next) => {
                if (multiple && Array.isArray(next)) {
                  setMultiValue(next);
                } else if (!multiple && typeof next === "string") {
                  setSingleValue(next);
                }
              }}
              multiple={multiple}
              searchable={searchable}
              clearable={clearable}
              size={size}
              state={state}
              disabled={disabled}
              required={required}
              fullWidth={fullWidth}
              leftIcon={<Layers3 size={15} />}
              label="Framework module"
              placeholder="Select module..."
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
