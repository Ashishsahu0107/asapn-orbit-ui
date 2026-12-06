"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  MonthPicker,
  YearPicker,
  getDatePickerClassName,
  type DatePickerSize,
  type DateRangeValue,
  type WeekDayIndex,
} from "@asapn/react";

type DemoKind = "single" | "inline" | "range" | "datetime" | "month-year";
const demos: DemoKind[] = ["single", "inline", "range", "datetime", "month-year"];
const sizes: DatePickerSize[] = ["sm", "md", "lg"];

export function DatePickerPlayground() {
  const [demo, setDemo] = useState<DemoKind>("single");
  const [size, setSize] = useState<DatePickerSize>("md");
  const [showWeekNumbers, setShowWeekNumbers] = useState(false);
  const [weekStartsOn, setWeekStartsOn] = useState<WeekDayIndex>(0);
  const [date, setDate] = useState<Date | null>(null);
  const [range, setRange] = useState<DateRangeValue>({ start: null, end: null });
  const [dateTime, setDateTime] = useState<Date | null>(null);
  const [monthYear, setMonthYear] = useState<{ month: number; year: number } | null>(null);
  const [year, setYear] = useState<number | null>(2026);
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

  const dpClass = getDatePickerClassName({ size });

  const reactCode =
    demo === "range"
      ? `<DateRangePicker\n  value={range}\n  onChange={setRange}\n  numberOfMonths={2}\n  presets\n  size="${size}"\n/>`
      : demo === "datetime"
        ? `<DateTimePicker\n  value={dateTime}\n  onChange={setDateTime}\n  timeFormat="24h"\n  minuteStep={15}\n  size="${size}"\n/>`
        : demo === "month-year"
          ? `<MonthPicker value={monthYear} onChange={setMonthYear} />\n<YearPicker value={year} onChange={setYear} />`
          : `<DatePicker\n  value={date}\n  onChange={setDate}\n  variant="${demo === "inline" ? "inline" : "default"}"\n  size="${size}"\n  weekStartsOn={${weekStartsOn}}\n  showWeekNumbers={${showWeekNumbers}}\n  showClear\n/>`;

  const htmlCode = `<div class="${dpClass}">\n  <button type="button" class="asapn-dp-trigger" aria-haspopup="dialog">\n    <span class="asapn-dp-trigger-main">Select a date</span>\n  </button>\n</div>`;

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
        <span>DATE PICKER PLAYGROUND</span>
        <span className="showcase-count">
          {demo} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Date picker modes">
            {demos.map((item) => (
              <button
                key={item}
                type="button"
                className={demo === item ? "control-pill active" : "control-pill"}
                onClick={() => setDemo(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Date picker sizes and options">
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
              className={showWeekNumbers ? "control-pill active" : "control-pill"}
              onClick={() => setShowWeekNumbers((prev) => !prev)}
            >
              week numbers
            </button>
            <button
              type="button"
              className={weekStartsOn === 1 ? "control-pill active" : "control-pill"}
              onClick={() => setWeekStartsOn((prev) => (prev === 0 ? 1 : 0))}
            >
              week starts: {weekStartsOn === 1 ? "Mon" : "Sun"}
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            {demo === "range" ? (
              <DateRangePicker
                value={range}
                onChange={setRange}
                size={size}
                weekStartsOn={weekStartsOn}
                presets
              />
            ) : demo === "datetime" ? (
              <DateTimePicker
                value={dateTime}
                onChange={setDateTime}
                size={size}
                timeFormat="24h"
                minuteStep={15}
              />
            ) : demo === "month-year" ? (
              <div className="asapn-flex asapn-gap-4 asapn-flex-wrap">
                <MonthPicker value={monthYear} onChange={setMonthYear} />
                <YearPicker value={year} onChange={setYear} />
              </div>
            ) : (
              <DatePicker
                value={date}
                onChange={(val) => setDate(val instanceof Date ? val : null)}
                variant={demo === "inline" ? "inline" : "default"}
                size={size}
                weekStartsOn={weekStartsOn}
                showWeekNumbers={showWeekNumbers}
                showClear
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
