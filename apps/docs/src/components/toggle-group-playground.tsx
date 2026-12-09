"use client";

import { useEffect, useRef, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Check, Copy } from "lucide-react";
import {
  Switch,
  SwitchDescription,
  SwitchLabel,
  ToggleGroup,
  ToggleGroupItem,
  getToggleGroupClassName,
  type ToggleGroupSize,
  type ToggleGroupType,
  type ToggleGroupValue,
  type ToggleGroupVariant,
} from "@asapn/react";

const variants: ToggleGroupVariant[] = [
  "default",
  "pill",
  "segmented",
  "outlined",
  "filled",
  "icon",
  "vertical",
];
const sizes: ToggleGroupSize[] = ["sm", "md", "lg"];

export function ToggleGroupPlayground() {
  const [type, setType] = useState<ToggleGroupType>("single");
  const [variant, setVariant] = useState<ToggleGroupVariant>("segmented");
  const [size, setSize] = useState<ToggleGroupSize>("md");
  const [fullWidth, setFullWidth] = useState(false);
  const [singleVal, setSingleVal] = useState<ToggleGroupValue>("center");
  const [multiVal, setMultiVal] = useState<ToggleGroupValue>(["left", "right"]);
  const [darkMode, setDarkMode] = useState(true);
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

  const tgClass = getToggleGroupClassName({ variant, size, fullWidth });

  const reactCode = `<ToggleGroup\n  type="${type}"\n  value={value}\n  onValueChange={setValue}\n  variant="${variant}"\n  size="${size}"\n  ${fullWidth ? "fullWidth\n" : ""}>\n  <ToggleGroupItem value="left">Left</ToggleGroupItem>\n  <ToggleGroupItem value="center">Center</ToggleGroupItem>\n  <ToggleGroupItem value="right">Right</ToggleGroupItem>\n</ToggleGroup>`;

  const htmlCode = `<div role="${type === "single" ? "radiogroup" : "group"}" class="${tgClass}">\n  <button type="button" class="asapn-tg-item" data-state="on">Left</button>\n  <button type="button" class="asapn-tg-item" data-state="off">Center</button>\n  <button type="button" class="asapn-tg-item" data-state="off">Right</button>\n</div>`;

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
        <span>SWITCH &amp; TOGGLE GROUP PLAYGROUND</span>
        <span className="showcase-count">
          {type} · {variant} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Toggle group variants">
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

          <div className="showcase-controls" aria-label="Toggle group options">
            {(["single", "multiple"] as ToggleGroupType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={type === t ? "control-pill active" : "control-pill"}
                onClick={() => setType(t)}
              >
                {t}
              </button>
            ))}
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                className={size === s ? "control-pill active" : "control-pill"}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
            <button
              type="button"
              className={fullWidth ? "control-pill active" : "control-pill"}
              onClick={() => setFullWidth((prev) => !prev)}
            >
              fullWidth
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <ToggleGroup
              type={type}
              value={type === "single" ? singleVal : multiVal}
              onValueChange={type === "single" ? setSingleVal : setMultiVal}
              variant={variant}
              size={size}
              fullWidth={fullWidth}
              label="Text alignment"
            >
              <ToggleGroupItem value="left" icon={<AlignLeft size={14} />}>
                Left
              </ToggleGroupItem>
              <ToggleGroupItem value="center" icon={<AlignCenter size={14} />}>
                Center
              </ToggleGroupItem>
              <ToggleGroupItem value="right" icon={<AlignRight size={14} />}>
                Right
              </ToggleGroupItem>
            </ToggleGroup>

            <Switch
              checked={darkMode}
              onCheckedChange={setDarkMode}
              variant="labeled"
              color="success"
              onLabel="ON"
              offLabel="OFF"
            >
              <SwitchLabel>Dark Mode</SwitchLabel>
              <SwitchDescription>Enable the dark appearance.</SwitchDescription>
            </Switch>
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
