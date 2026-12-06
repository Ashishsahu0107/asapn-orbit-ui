"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, CreditCard, Layers3, Sparkles } from "lucide-react";
import {
  Badge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  getTabsListClassName,
  type TabsAlignment,
  type TabsSize,
  type TabsVariant,
} from "@asapn/react";

const variants: TabsVariant[] = ["underline", "pill", "enclosed", "vertical", "segmented"];
const sizes: TabsSize[] = ["sm", "md", "lg"];
const alignments: TabsAlignment[] = ["start", "center", "end"];

export function TabsPlayground() {
  const [variant, setVariant] = useState<TabsVariant>("underline");
  const [size, setSize] = useState<TabsSize>("md");
  const [align, setAlign] = useState<TabsAlignment>("start");
  const [fullWidth, setFullWidth] = useState(false);
  const [lazy, setLazy] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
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

  const listClass = getTabsListClassName({ variant, size, align, fullWidth });

  const reactProps = [
    `defaultValue="overview"`,
    variant !== "underline" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    align !== "start" ? `align="${align}"` : null,
    fullWidth ? "fullWidth" : null,
    lazy ? "lazy" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Tabs ${reactProps}>\n  <TabsList>\n    <TabsTrigger value="overview">Overview</TabsTrigger>\n    <TabsTrigger value="features" badge={<Badge size="xs" variant="primary">New</Badge>}>Features</TabsTrigger>\n    <TabsTrigger value="pricing">Pricing</TabsTrigger>\n  </TabsList>\n  <TabsContent value="overview">Overview content goes here.</TabsContent>\n  <TabsContent value="features">Features content goes here.</TabsContent>\n  <TabsContent value="pricing">Pricing content goes here.</TabsContent>\n</Tabs>`;

  const htmlCode = `<div class="${variant === "vertical" ? "asapn-tabs asapn-tabs-vertical" : "asapn-tabs"}">\n  <div role="tablist" class="${listClass}">\n    <button type="button" role="tab" aria-selected="true" class="asapn-tabs-trigger asapn-tabs-trigger-active">Overview</button>\n    <button type="button" role="tab" aria-selected="false" class="asapn-tabs-trigger">Features</button>\n    <button type="button" role="tab" aria-selected="false" class="asapn-tabs-trigger">Pricing</button>\n  </div>\n  <div role="tabpanel" class="asapn-tabs-panel">Overview content goes here.</div>\n</div>`;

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
        <span>TABS PLAYGROUND</span>
        <span className="showcase-count">Active: {activeTab}</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Tabs variants">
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

          <div className="showcase-controls" aria-label="Tabs sizes, alignment, and options">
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
            {alignments.map((item) => (
              <button
                key={item}
                type="button"
                className={align === item ? "control-pill active" : "control-pill"}
                onClick={() => setAlign(item)}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              className={fullWidth ? "control-pill active" : "control-pill"}
              onClick={() => setFullWidth((prev) => !prev)}
            >
              fullWidth
            </button>
            <button
              type="button"
              className={lazy ? "control-pill active" : "control-pill"}
              onClick={() => setLazy((prev) => !prev)}
            >
              lazy
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              variant={variant}
              size={size}
              align={align}
              fullWidth={fullWidth}
              lazy={lazy}
            >
              <TabsList>
                <TabsTrigger value="overview" leftIcon={<Layers3 size={14} />}>
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="features"
                  leftIcon={<Sparkles size={14} />}
                  badge={
                    <Badge size="xs" variant="primary">
                      New
                    </Badge>
                  }
                >
                  Features
                </TabsTrigger>
                <TabsTrigger value="pricing" leftIcon={<CreditCard size={14} />}>
                  Pricing
                </TabsTrigger>
                <TabsTrigger value="enterprise" disabled>
                  Enterprise
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                ASAPN UI Tabs follow the WAI-ARIA tabs pattern with automatic or manual keyboard
                activation and full Light/Dark theme support.
              </TabsContent>
              <TabsContent value="features">
                Supports underline, pill, enclosed, vertical, and segmented variants with icons,
                badges, lazy mounting, and disabled tab skipping.
              </TabsContent>
              <TabsContent value="pricing">
                Open-source MIT foundations built for production teams and independent makers.
              </TabsContent>
            </Tabs>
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
