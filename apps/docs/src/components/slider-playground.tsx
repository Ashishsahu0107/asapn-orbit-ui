"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Slider,
  getSliderClassName,
  type SliderColor,
  type SliderSize,
  type SliderValue,
  type SliderVariant,
} from "@asapn/react";

const variants: SliderVariant[] = [
  "default",
  "filled",
  "outlined",
  "stepped",
  "segmented",
  "labeled",
];
const colors: SliderColor[] = ["primary", "secondary", "success", "warning", "danger"];
const sizes: SliderSize[] = ["sm", "md", "lg"];

export function SliderPlayground() {
  const [variant, setVariant] = useState<SliderVariant>("default");
  const [color, setColor] = useState<SliderColor>("primary");
  const [size, setSize] = useState<SliderSize>("md");
  const [isRange, setIsRange] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [showMarks, setShowMarks] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);
  const [singleVal, setSingleVal] = useState<SliderValue>(50);
  const [rangeVal, setRangeVal] = useState<SliderValue>([20, 80]);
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

  const slClass = getSliderClassName({
    variant,
    size,
    color,
    orientation: vertical ? "vertical" : "horizontal",
  });

  const reactCode = isRange
    ? `<Slider\n  value={priceRange}\n  onValueChange={setPriceRange}\n  min={0}\n  max={100}\n  step={5}\n  minDistance={10}\n  variant="${variant}"\n  color="${color}"\n  size="${size}"\n  ${showTooltip ? "showTooltip\n  " : ""}showValue\n/>`
    : `<Slider\n  value={volume}\n  onValueChange={setVolume}\n  min={0}\n  max={100}\n  step={5}\n  variant="${variant}"\n  color="${color}"\n  size="${size}"\n  orientation="${vertical ? "vertical" : "horizontal"}"\n  ${showTooltip ? "showTooltip\n  " : ""}${showMarks ? "marks={[0, 25, 50, 75, 100]}\n  " : ""}showValue\n/>`;

  const htmlCode = `<div class="${slClass}">\n  <div class="asapn-slider-control">\n    <div class="asapn-slider-track">\n      <div class="asapn-slider-range" style="left: 0%; width: 50%"></div>\n    </div>\n    <button type="button" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" class="asapn-slider-thumb" style="left: 50%"></button>\n  </div>\n</div>`;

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
        <span>SLIDER PLAYGROUND</span>
        <span className="showcase-count">
          {variant} · {color} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Slider variants">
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

          <div className="showcase-controls" aria-label="Slider colors, sizes, and options">
            {colors.map((item) => (
              <button
                key={item}
                type="button"
                className={color === item ? "control-pill active" : "control-pill"}
                onClick={() => setColor(item)}
              >
                {item}
              </button>
            ))}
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
              className={isRange ? "control-pill active" : "control-pill"}
              onClick={() => setIsRange((prev) => !prev)}
            >
              range
            </button>
            <button
              type="button"
              className={vertical ? "control-pill active" : "control-pill"}
              onClick={() => setVertical((prev) => !prev)}
            >
              vertical
            </button>
            <button
              type="button"
              className={showMarks ? "control-pill active" : "control-pill"}
              onClick={() => setShowMarks((prev) => !prev)}
            >
              marks
            </button>
            <button
              type="button"
              className={showTooltip ? "control-pill active" : "control-pill"}
              onClick={() => setShowTooltip((prev) => !prev)}
            >
              tooltip
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Slider
              label={isRange ? "Price Range" : "Volume"}
              value={isRange ? rangeVal : singleVal}
              onValueChange={isRange ? setRangeVal : setSingleVal}
              min={0}
              max={100}
              step={5}
              minDistance={10}
              variant={variant}
              color={color}
              size={size}
              orientation={vertical ? "vertical" : "horizontal"}
              marks={showMarks ? [0, 25, 50, 75, 100] : undefined}
              showTooltip={showTooltip}
              showValue
              formatValue={(v) => (isRange ? `$${v}` : `${v}%`)}
            />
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
