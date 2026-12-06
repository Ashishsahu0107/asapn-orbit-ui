"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  NotificationCenter,
  type NotificationCenterPosition,
  type NotificationCenterSize,
  type NotificationItemData,
} from "@asapn/react";

const sizes: NotificationCenterSize[] = ["sm", "md", "lg"];
const positions: NotificationCenterPosition[] = [
  "bottom-start",
  "bottom-end",
  "top-start",
  "top-end",
];

const now = Date.now();
const initialItems: NotificationItemData[] = [
  {
    id: "n-1",
    type: "message",
    title: "New comment from Maya",
    description: "Left feedback on the Q4 design system tokens.",
    timestamp: new Date(now - 5 * 60000),
    read: false,
    actionLabel: "Reply",
  },
  {
    id: "n-2",
    type: "success",
    title: "Deployment succeeded",
    description: "Production build v2.4.0 is now live.",
    timestamp: new Date(now - 2 * 3600000),
    read: false,
    actionLabel: "View",
  },
  {
    id: "n-3",
    type: "warning",
    title: "Storage at 85%",
    description: "Consider archiving older workspace snapshots.",
    timestamp: new Date(now - 26 * 3600000),
    read: true,
  },
  {
    id: "n-4",
    type: "system",
    title: "Scheduled maintenance",
    description: "Completed without downtime.",
    timestamp: new Date(now - 72 * 3600000),
    read: true,
  },
];

export function NotificationCenterPlayground() {
  const [items, setItems] = useState<NotificationItemData[]>(initialItems);
  const [size, setSize] = useState<NotificationCenterSize>("md");
  const [position, setPosition] = useState<NotificationCenterPosition>("bottom-start");
  const [compact, setCompact] = useState(false);
  const [groupByDate, setGroupByDate] = useState(true);
  const [loading, setLoading] = useState(false);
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

  const addSample = () => {
    const id = `n-${Date.now()}`;
    setItems((prev) => [
      {
        id,
        type: "info",
        title: "New workspace invite",
        description: "Alex invited you to collaborate on ASAPN Core.",
        timestamp: new Date(),
        read: false,
        actionLabel: "Open",
      },
      ...prev,
    ]);
  };

  const reactCode = `<NotificationCenter\n  notifications={notifications}\n  size="${size}"\n  position="${position}"\n  ${compact ? "compact\n  " : ""}groupByDate={${groupByDate}}\n  onMarkAsRead={(id) => markRead(id)}\n  onMarkAllAsRead={markAllRead}\n  onDelete={(id) => remove(id)}\n/>`;

  const htmlCode = `<div class="asapn-nc asapn-nc-${size}">\n  <button type="button" class="asapn-nc-bell" aria-label="Notifications, 2 unread">\n    <span class="asapn-nc-badge" aria-hidden="true">2</span>\n  </button>\n  <div role="dialog" aria-label="Notification Center" class="asapn-nc-panel asapn-nc-pos-${position}">\n    <div class="asapn-nc-header">...</div>\n    <div class="asapn-nc-list">...</div>\n  </div>\n</div>`;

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
        <span>NOTIFICATION CENTER PLAYGROUND</span>
        <span className="showcase-count">
          {size} · {position}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Notification Center options">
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
            {positions.map((item) => (
              <button
                key={item}
                type="button"
                className={position === item ? "control-pill active" : "control-pill"}
                onClick={() => setPosition(item)}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              className={compact ? "control-pill active" : "control-pill"}
              onClick={() => setCompact((prev) => !prev)}
            >
              compact
            </button>
            <button
              type="button"
              className={groupByDate ? "control-pill active" : "control-pill"}
              onClick={() => setGroupByDate((prev) => !prev)}
            >
              group by date
            </button>
            <button
              type="button"
              className={loading ? "control-pill active" : "control-pill"}
              onClick={() => setLoading((prev) => !prev)}
            >
              loading
            </button>
            <button
              type="button"
              className="asapn-btn asapn-btn-outline asapn-btn-sm"
              onClick={addSample}
            >
              + Add Notification
            </button>
          </div>

          <div className="showcase-canvas">
            <NotificationCenter
              notifications={items}
              size={size}
              position={position}
              compact={compact}
              groupByDate={groupByDate}
              loading={loading}
              hasMore
              onLoadMore={addSample}
              onMarkAsRead={(id) =>
                setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
              }
              onMarkAsUnread={(id) =>
                setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)))
              }
              onMarkAllAsRead={() =>
                setItems((prev) => prev.map((n) => ({ ...n, read: true })))
              }
              onDelete={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
              onClearAll={() => setItems([])}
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
