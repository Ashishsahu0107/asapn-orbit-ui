"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Folder, FileText, Layers, Settings } from "lucide-react";
import {
  Breadcrumb,
  getBreadcrumbClassName,
  type BreadcrumbItemData,
  type BreadcrumbSeparatorPreset,
  type BreadcrumbSize,
  type BreadcrumbVariant,
} from "@asapn/react";

const variants: BreadcrumbVariant[] = ["default", "minimal", "pill", "contained", "icon"];
const sizes: BreadcrumbSize[] = ["sm", "md", "lg"];
const separators: BreadcrumbSeparatorPreset[] = ["chevron", "slash", "dot"];

export function BreadcrumbPlayground() {
  const [variant, setVariant] = useState<BreadcrumbVariant>("default");
  const [size, setSize] = useState<BreadcrumbSize>("md");
  const [separator, setSeparator] = useState<BreadcrumbSeparatorPreset>("chevron");
  const [showHomeIcon, setShowHomeIcon] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [truncate, setTruncate] = useState(false);
  const [lastNavigated, setLastNavigated] = useState<string>("None");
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

  const items: BreadcrumbItemData[] = [
    { label: "Home", href: "#home" },
    {
      label: "Workspace",
      href: "#workspace",
      icon: variant === "icon" ? <Folder size={13} /> : undefined,
    },
    {
      label: "Design System",
      href: "#design-system",
      icon: variant === "icon" ? <Layers size={13} /> : undefined,
    },
    {
      label: "Navigation Settings",
      href: "#settings",
      icon: variant === "icon" ? <Settings size={13} /> : undefined,
    },
    {
      label: truncate ? "Breadcrumb Component Documentation & API Reference" : "Breadcrumb",
      icon: variant === "icon" ? <FileText size={13} /> : undefined,
    },
  ];

  const bcClass = getBreadcrumbClassName({ variant, size, truncate });

  const reactProps = [
    `ariaLabel="Breadcrumb"`,
    variant !== "default" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    separator !== "chevron" ? `separator="${separator}"` : null,
    showHomeIcon ? "showHomeIcon" : null,
    collapsed ? "maxItems={3}" : null,
    truncate ? "truncate" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Breadcrumb ${reactProps}>\n  <BreadcrumbList>\n    <BreadcrumbItem>\n      <BreadcrumbLink href="/">Home</BreadcrumbLink>\n    </BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem>\n      <BreadcrumbLink href="/components">Components</BreadcrumbLink>\n    </BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem>\n      <BreadcrumbPage>Breadcrumb</BreadcrumbPage>\n    </BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`;

  const sepChar = separator === "slash" ? "/" : separator === "dot" ? "•" : "›";
  const htmlCode = `<nav aria-label="Breadcrumb" class="${bcClass}">\n  <ol class="asapn-breadcrumb-list">\n    <li class="asapn-breadcrumb-item">\n      <a class="asapn-breadcrumb-link" href="/">\n        <span class="asapn-breadcrumb-label">Home</span>\n      </a>\n    </li>\n    <li role="presentation" aria-hidden="true" class="asapn-breadcrumb-separator">${sepChar}</li>\n    <li class="asapn-breadcrumb-item">\n      <a class="asapn-breadcrumb-link" href="/components">\n        <span class="asapn-breadcrumb-label">Components</span>\n      </a>\n    </li>\n    <li role="presentation" aria-hidden="true" class="asapn-breadcrumb-separator">${sepChar}</li>\n    <li class="asapn-breadcrumb-item">\n      <span class="asapn-breadcrumb-page" aria-current="page">\n        <span class="asapn-breadcrumb-label">Breadcrumb</span>\n      </span>\n    </li>\n  </ol>\n</nav>`;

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
        <span>BREADCRUMB PLAYGROUND</span>
        <span className="showcase-count">
          {variant} · {size} · {separator}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Breadcrumb variants">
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

          <div className="showcase-controls" aria-label="Breadcrumb sizes and separators">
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
            {separators.map((item) => (
              <button
                key={item}
                type="button"
                className={separator === item ? "control-pill active" : "control-pill"}
                onClick={() => setSeparator(item)}
              >
                sep: {item}
              </button>
            ))}
          </div>

          <div className="showcase-controls" aria-label="Breadcrumb behavior toggles">
            <button
              type="button"
              className={showHomeIcon ? "control-pill active" : "control-pill"}
              onClick={() => setShowHomeIcon((prev) => !prev)}
            >
              home icon
            </button>
            <button
              type="button"
              className={collapsed ? "control-pill active" : "control-pill"}
              onClick={() => setCollapsed((prev) => !prev)}
            >
              collapse (maxItems=3)
            </button>
            <button
              type="button"
              className={truncate ? "control-pill active" : "control-pill"}
              onClick={() => setTruncate((prev) => !prev)}
            >
              truncate
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Breadcrumb
              items={items}
              variant={variant}
              size={size}
              separator={separator}
              showHomeIcon={showHomeIcon}
              maxItems={collapsed ? 3 : undefined}
              truncate={truncate}
              onNavigate={(item, _idx, event) => {
                event.preventDefault();
                setLastNavigated(String(item.label));
              }}
            />
            <span className="asapn-text-xs asapn-text-muted">
              Last navigated: <strong>{lastNavigated}</strong>
            </span>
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
