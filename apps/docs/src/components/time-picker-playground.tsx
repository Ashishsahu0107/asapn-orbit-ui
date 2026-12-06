"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  TimePicker,
  TimeRangePicker,
  TimeSlotPicker,
  getTimePickerClassName,
  type TimePickerFormat,
  type TimePickerSize,
  type TimePickerVariant,
  type TimeRangeValue,
  type TimeSlot,
} from "@asapn/react";

type DemoMode = TimePickerVariant | "range" | "slots";
const modes: DemoMode[] = [
  "default",
  "inline",
  "compact",
  "wheel",
  "dropdown",
  "digital",
  "range",
  "slots",
];
const sizes: TimePickerSize[] = ["sm", "md", "lg"];

const sampleSlots: TimeSlot[] = [
  { value: "09:00" },
  { value: "09:30" },
  { value: "10:00", disabled: true },
  { value: "13:00" },
  { value: "14:30" },
  { value: "18:00" },
  { value: "19:30" },
];

export function TimePickerPlayground() {
  const [mode, setMode] = useState<DemoMode>("default");
  const [size, setSize] = useState<TimePickerSize>("md");
  const [format, setFormat] = useState<TimePickerFormat>("24h");
  const [showSeconds, setShowSeconds] = useState(false);
  const [time, setTime] = useState<string | null>("09:30");
  const [range, setRange] = useState<TimeRangeValue>({ start: "09:00", end: "17:00" });
  const [slot, setSlot] = useState<string | null>("09:30");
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

  const tpClass = getTimePickerClassName({ size });

  const reactCode =
    mode === "range"
      ? `<TimeRangePicker\n  value={timeRange}\n  onChange={setTimeRange}\n  format="${format}"\n  size="${size}"\n/>`
      : mode === "slots"
        ? `<TimeSlotPicker\n  slots={availableSlots}\n  value={selectedSlot}\n  onChange={setSelectedSlot}\n  format="${format}"\n/>`
        : `<TimePicker\n  value={time}\n  onChange={setTime}\n  variant="${mode}"\n  format="${format}"\n  size="${size}"\n  minuteStep={15}\n  ${showSeconds ? "showSeconds\n  " : ""}placeholder="Select time"\n/>`;

  const htmlCode = `<div class="${tpClass}">\n  <div class="asapn-tp-input-wrap">\n    <input type="text" class="asapn-tp-input" value="09:30" />\n  </div>\n</div>`;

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
        <span>TIME PICKER PLAYGROUND</span>
        <span className="showcase-count">
          {mode} · {format} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Time picker variants">
            {modes.map((item) => (
              <button
                key={item}
                type="button"
                className={mode === item ? "control-pill active" : "control-pill"}
                onClick={() => setMode(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Time picker format and sizes">
            {(["24h", "12h"] as TimePickerFormat[]).map((f) => (
              <button
                key={f}
                type="button"
                className={format === f ? "control-pill active" : "control-pill"}
                onClick={() => setFormat(f)}
              >
                {f}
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
              className={showSeconds ? "control-pill active" : "control-pill"}
              onClick={() => setShowSeconds((prev) => !prev)}
            >
              seconds
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            {mode === "range" ? (
              <TimeRangePicker
                value={range}
                onChange={setRange}
                format={format}
                size={size}
                minuteStep={15}
              />
            ) : mode === "slots" ? (
              <TimeSlotPicker
                slots={sampleSlots}
                value={slot}
                onChange={setSlot}
                format={format}
              />
            ) : (
              <TimePicker
                value={time}
                onChange={setTime}
                variant={mode}
                format={format}
                size={size}
                minuteStep={15}
                showSeconds={showSeconds}
              />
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
