"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Check, CheckCircle2, Copy, Info, Layers3, Sparkles, X } from "lucide-react";

type ComponentKey = "buttons" | "inputs" | "cards" | "badges" | "alerts";
type ButtonVariant = "primary" | "quiet" | "dark";
type InputState = "default" | "error";
type BadgeStyle = "soft" | "outline";
type AlertTone = "info" | "success" | "warning";

const tabs: { key: ComponentKey; label: string }[] = [
  { key: "buttons", label: "Buttons" },
  { key: "inputs", label: "Inputs" },
  { key: "cards", label: "Cards" },
  { key: "badges", label: "Badges" },
  { key: "alerts", label: "Alerts" },
];

export function ComponentShowcase() {
  const [activeTab, setActiveTab] = useState<ComponentKey>("buttons");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Interactive states for each component preview
  const [buttonVariant, setButtonVariant] = useState<ButtonVariant>("primary");
  const [buttonClicks, setButtonClicks] = useState(0);

  const [inputValue, setInputValue] = useState("design@asapn.dev");
  const [inputState, setInputState] = useState<InputState>("default");

  const [cardCompact, setCardCompact] = useState(false);

  const [badgeStyle, setBadgeStyle] = useState<BadgeStyle>("soft");

  const [alertTone, setAlertTone] = useState<AlertTone>("info");
  const [alertDismissed, setAlertDismissed] = useState(false);

  const codeSnippets: Record<ComponentKey, string> = {
    buttons: `<Button variant="${buttonVariant}">\n  Continue <ArrowRight size={15} />\n</Button>`,
    inputs: `<Input\n  label="Workspace email"\n  value="${inputValue}"\n  state="${inputState}"\n  placeholder="you@company.com"\n/>`,
    cards: `<Card padding="${cardCompact ? "sm" : "md"}">\n  <Badge tone="primary">System</Badge>\n  <h3>Design tokens</h3>\n  <p>Consistent variables across every theme.</p>\n</Card>`,
    badges: `<div className="badge-row">\n  <Badge variant="${badgeStyle}" tone="primary">Primary</Badge>\n  <Badge variant="${badgeStyle}" tone="success">Stable</Badge>\n  <Badge variant="${badgeStyle}" tone="warning">Beta</Badge>\n</div>`,
    alerts: `<Alert tone="${alertTone}" dismissible>\n  <b>${alertTone === "success" ? "Changes saved" : alertTone === "warning" ? "Review tokens" : "System ready"}</b> — All CSS variables are synced.\n</Alert>`,
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippets[activeTab]);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleTabChange = (key: ComponentKey) => {
    setActiveTab(key);
    setCopied(false);
  };

  return (
    <div className="component-showcase">
      <div className="showcase-header">
        <span>COMPONENT LIBRARY</span>
        <span className="showcase-count">{tabs.length} interactive previews</span>
      </div>

      <div className="showcase-tabs" role="tablist" aria-label="Component showcase tabs">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={isSelected ? "showcase-tab active" : "showcase-tab"}
              onClick={() => handleTabChange(tab.key)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="showcase-stage" role="tabpanel" aria-label={`${activeTab} preview`}>
        {activeTab === "buttons" && (
          <div className="showcase-preview-group">
            <div className="showcase-controls">
              {(["primary", "quiet", "dark"] as ButtonVariant[]).map((variant) => (
                <button
                  key={variant}
                  type="button"
                  className={buttonVariant === variant ? "control-pill active" : "control-pill"}
                  onClick={() => setButtonVariant(variant)}
                >
                  {variant}
                </button>
              ))}
            </div>
            <div className="showcase-canvas">
              <button
                type="button"
                className={`button button-small button-${buttonVariant}`}
                onClick={() => setButtonClicks((count) => count + 1)}
              >
                Continue <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="button button-small button-quiet"
                onClick={() => setButtonClicks(0)}
              >
                {buttonClicks > 0 ? `Clicked ${buttonClicks}×` : "Secondary"}
              </button>
            </div>
          </div>
        )}

        {activeTab === "inputs" && (
          <div className="showcase-preview-group">
            <div className="showcase-controls">
              {(["default", "error"] as InputState[]).map((state) => (
                <button
                  key={state}
                  type="button"
                  className={inputState === state ? "control-pill active" : "control-pill"}
                  onClick={() => setInputState(state)}
                >
                  {state}
                </button>
              ))}
            </div>
            <div className="showcase-canvas showcase-canvas-col">
              <div className="ui-field">
                <label htmlFor="showcase-input-demo">Workspace email</label>
                <input
                  id="showcase-input-demo"
                  type="email"
                  className={inputState === "error" ? "ui-input error" : "ui-input"}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="you@company.com"
                />
                <span className={inputState === "error" ? "ui-helper error" : "ui-helper"}>
                  {inputState === "error"
                    ? "Please enter a valid workspace email."
                    : "Used for workspace notifications."}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "cards" && (
          <div className="showcase-preview-group">
            <div className="showcase-controls">
              <button
                type="button"
                className={!cardCompact ? "control-pill active" : "control-pill"}
                onClick={() => setCardCompact(false)}
              >
                comfortable
              </button>
              <button
                type="button"
                className={cardCompact ? "control-pill active" : "control-pill"}
                onClick={() => setCardCompact(true)}
              >
                compact
              </button>
            </div>
            <div className="showcase-canvas">
              <div className={cardCompact ? "ui-card compact" : "ui-card"}>
                <div className="ui-card-head">
                  <span className="ui-badge soft primary">
                    <Sparkles size={11} /> System
                  </span>
                  <span className="ui-card-meta">v0.1</span>
                </div>
                <h4>Design tokens</h4>
                <p>Consistent variables for color, spacing, and typography across every theme.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "badges" && (
          <div className="showcase-preview-group">
            <div className="showcase-controls">
              {(["soft", "outline"] as BadgeStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  className={badgeStyle === style ? "control-pill active" : "control-pill"}
                  onClick={() => setBadgeStyle(style)}
                >
                  {style}
                </button>
              ))}
            </div>
            <div className="showcase-canvas">
              <span className={`ui-badge ${badgeStyle} neutral`}>Default</span>
              <span className={`ui-badge ${badgeStyle} primary`}>Primary</span>
              <span className={`ui-badge ${badgeStyle} success`}>Stable</span>
              <span className={`ui-badge ${badgeStyle} warning`}>Beta</span>
              <span className={`ui-badge ${badgeStyle} info`}>Docs</span>
            </div>
          </div>
        )}

        {activeTab === "alerts" && (
          <div className="showcase-preview-group">
            <div className="showcase-controls">
              {(["info", "success", "warning"] as AlertTone[]).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  className={alertTone === tone ? "control-pill active" : "control-pill"}
                  onClick={() => {
                    setAlertTone(tone);
                    setAlertDismissed(false);
                  }}
                >
                  {tone}
                </button>
              ))}
            </div>
            <div className="showcase-canvas showcase-canvas-col">
              {alertDismissed ? (
                <button
                  type="button"
                  className="button button-small button-quiet"
                  onClick={() => setAlertDismissed(false)}
                >
                  Restore alert
                </button>
              ) : (
                <div className={`ui-alert ${alertTone}`} role="status">
                  <span className="ui-alert-icon">
                    {alertTone === "success" ? (
                      <CheckCircle2 size={15} />
                    ) : alertTone === "warning" ? (
                      <AlertCircle size={15} />
                    ) : (
                      <Info size={15} />
                    )}
                  </span>
                  <div className="ui-alert-body">
                    <b>
                      {alertTone === "success"
                        ? "Changes saved"
                        : alertTone === "warning"
                          ? "Review tokens"
                          : "System ready"}
                    </b>
                    <span>All CSS variables are synced across Light and Dark themes.</span>
                  </div>
                  <button
                    type="button"
                    className="ui-alert-close"
                    onClick={() => setAlertDismissed(true)}
                    aria-label="Dismiss alert"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="showcase-code">
        <div className="showcase-code-bar">
          <span>EXAMPLE · JSX</span>
          <button
            type="button"
            className="copy-button"
            onClick={handleCopy}
            aria-label="Copy code example"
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
          <code>{codeSnippets[activeTab]}</code>
        </pre>
      </div>

      <div className="showcase-footer">
        <Layers3 size={15} />
        <span>Built with centralized CSS tokens</span>
        <span className="showcase-footer-dot" />
      </div>
    </div>
  );
}
