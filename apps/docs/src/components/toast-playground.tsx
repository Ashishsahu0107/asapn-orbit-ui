"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Toast,
  Toaster,
  getToastClassName,
  toast,
  type ToastPosition,
  type ToastSize,
  type ToastVariant,
} from "@asapn/react";

const positions: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];
const variants: ToastVariant[] = ["default", "success", "error", "warning", "info", "loading"];
const sizes: ToastSize[] = ["sm", "md", "lg"];

export function ToastPlayground() {
  const [position, setPosition] = useState<ToastPosition>("bottom-right");
  const [variant, setVariant] = useState<ToastVariant>("success");
  const [size, setSize] = useState<ToastSize>("md");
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

  const tsClass = getToastClassName({ variant, size });

  const triggerToast = () => {
    const messages: Record<ToastVariant, { title: string; description: string }> = {
      default: { title: "Notification", description: "Workspace preferences updated." },
      success: { title: "Changes saved", description: "Your profile has been updated." },
      error: { title: "Save failed", description: "Please check your connection and retry." },
      warning: { title: "Review required", description: "Your API token expires in 3 days." },
      info: { title: "Update available", description: "ASAPN UI v0.2 is ready to install." },
      loading: { title: "Uploading files...", description: "Please keep this tab open." },
      custom: { title: "Custom notification", description: "Rendered with custom content." },
    };

    const payload = messages[variant];
    toast({
      variant,
      size,
      position,
      title: payload.title,
      description: payload.description,
      action:
        variant === "error"
          ? { label: "Retry", onClick: () => toast.success("Retried successfully") }
          : undefined,
    });
  };

  const triggerPromise = () => {
    toast.promise(
      new Promise<string>((resolve) => {
        window.setTimeout(() => resolve("Profile saved successfully"), 1200);
      }),
      {
        loading: "Saving profile...",
        success: (msg) => msg,
        error: "Failed to save profile",
      },
      { position, size },
    );
  };

  const reactCode = `<Toaster position="${position}" maxVisible={5} />\n\ntoast.${variant === "custom" ? "custom" : variant}({\n  title: "Changes saved",\n  description: "Your profile has been updated.",\n  size: "${size}",\n});`;

  const htmlCode = `<div class="asapn-toast-viewport asapn-toast-${position}">\n  <div role="${variant === "error" ? "alert" : "status"}" aria-live="${variant === "error" ? "assertive" : "polite"}" class="${tsClass}">\n    <div class="asapn-toast-body">\n      <div class="asapn-toast-title">Changes saved</div>\n      <div class="asapn-toast-description">Your profile has been updated.</div>\n    </div>\n    <button type="button" class="asapn-toast-close" aria-label="Dismiss notification">×</button>\n  </div>\n</div>`;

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
      <Toaster position={position} maxVisible={5} size={size} />

      <div className="showcase-header">
        <span>TOAST PLAYGROUND</span>
        <span className="showcase-count">
          {variant} · {position} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Toast variants">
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

          <div className="showcase-controls" aria-label="Toast positions and sizes">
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
          </div>

          <div className="showcase-controls" aria-label="Toast actions">
            <button type="button" className="asapn-btn asapn-btn-primary asapn-btn-sm" onClick={triggerToast}>
              Show Toast
            </button>
            <button type="button" className="asapn-btn asapn-btn-outline asapn-btn-sm" onClick={triggerPromise}>
              Run Promise Toast
            </button>
            <button
              type="button"
              className="asapn-btn asapn-btn-ghost asapn-btn-sm"
              onClick={() => toast.dismiss()}
            >
              Dismiss All
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Toast
              variant={variant}
              size={size}
              title={`Preview (${variant})`}
              description="Hover or focus to pause auto-dismiss."
              duration={0}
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
