"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Calendar,
  type CalendarEvent,
  type CalendarSize,
  type CalendarView,
} from "@asapn/react";

const views: CalendarView[] = ["month", "week", "day", "agenda", "year"];
const sizes: CalendarSize[] = ["sm", "md", "lg"];

function makeInitialEvents(): CalendarEvent[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  return [
    {
      id: "ev-1",
      title: "Design System Sync",
      start: new Date(y, m, d, 10, 0),
      end: new Date(y, m, d, 11, 0),
      category: "Team",
      location: "Room 4B",
      description: "Weekly component review and token audit.",
      recurrence: { frequency: "weekly", count: 4 },
    },
    {
      id: "ev-2",
      title: "Release Sprint",
      start: new Date(y, m, Math.max(1, d - 1)),
      end: new Date(y, m, d + 1),
      allDay: true,
      category: "Milestone",
      color: "var(--color-success)",
      description: "Multi-day release stabilization window.",
    },
    {
      id: "ev-3",
      title: "Accessibility Audit",
      start: new Date(y, m, d, 14, 0),
      end: new Date(y, m, d, 15, 30),
      category: "QA",
      color: "var(--color-warning)",
    },
  ];
}

export function CalendarPlayground() {
  const [view, setView] = useState<CalendarView>("month");
  const [size, setSize] = useState<CalendarSize>("md");
  const [showWeekends, setShowWeekends] = useState(true);
  const [showWeekNumbers, setShowWeekNumbers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>(makeInitialEvents);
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

  const reactCode = `<Calendar\n  events={events}\n  view="${view}"\n  onViewChange={setView}\n  size="${size}"\n  showWeekends={${showWeekends}}\n  showWeekNumbers={${showWeekNumbers}}\n  onDateSelect={(d) => console.log("Selected:", d)}\n  onEventClick={(ev) => console.log("Event:", ev)}\n/>`;

  const htmlCode = `<div class="asapn-ecal asapn-ecal-${size}">\n  <div class="asapn-ecal-toolbar">...</div>\n  <div role="grid" class="asapn-ecal-month-grid">...</div>\n</div>`;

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
        <span>CALENDAR PLAYGROUND</span>
        <span className="showcase-count">
          {view} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Calendar views and options">
            {views.map((item) => (
              <button
                key={item}
                type="button"
                className={view === item ? "control-pill active" : "control-pill"}
                onClick={() => setView(item)}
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
              className={showWeekends ? "control-pill active" : "control-pill"}
              onClick={() => setShowWeekends((prev) => !prev)}
            >
              weekends
            </button>
            <button
              type="button"
              className={showWeekNumbers ? "control-pill active" : "control-pill"}
              onClick={() => setShowWeekNumbers((prev) => !prev)}
            >
              week numbers
            </button>
            <button
              type="button"
              className={loading ? "control-pill active" : "control-pill"}
              onClick={() => setLoading((prev) => !prev)}
            >
              loading
            </button>
          </div>

          <div className="showcase-canvas">
            <Calendar
              events={events}
              view={view}
              onViewChange={setView}
              size={size}
              showWeekends={showWeekends}
              showWeekNumbers={showWeekNumbers}
              loading={loading}
              onEventDelete={(ev) =>
                setEvents((prev) => prev.filter((item) => item.id !== ev.id))
              }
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
