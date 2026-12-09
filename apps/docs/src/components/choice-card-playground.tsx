"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Cpu, Globe, Layers, Shield, Sparkles, Zap } from "lucide-react";
import {
  ChoiceCard,
  ChoiceCardGroup,
  RadioCard,
  RadioCardGroup,
  type ChoiceCardSize,
  type ChoiceCardVariant,
} from "@asapn/react";

const variants: ChoiceCardVariant[] = [
  "default",
  "outlined",
  "filled",
  "elevated",
  "minimal",
  "icon",
  "horizontal",
  "vertical",
];
const sizes: ChoiceCardSize[] = ["sm", "md", "lg"];

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" className="docs-copy-btn" onClick={copy}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

export function RadioCardPlayground() {
  const [variant, setVariant] = useState<ChoiceCardVariant>("default");
  const [size, setSize] = useState<ChoiceCardSize>("md");
  const [columns, setColumns] = useState<number>(3);
  const [selectedPlan, setSelectedPlan] = useState<string>("pro");
  const [showError, setShowError] = useState(false);
  const [tab, setTab] = useState<"react" | "html">("react");

  const reactCode = `<RadioCardGroup
  label="Select a plan"
  value="${selectedPlan}"
  onValueChange={setSelectedPlan}
  variant="${variant}"
  size="${size}"
  columns={${columns}}${showError ? `\n  error="Please select a billing plan to continue."` : ""}
>
  <RadioCard value="basic" title="Basic" price="$9/mo" description="Essential tools for small projects." />
  <RadioCard value="pro" title="Pro" badge="Popular" price="$29/mo" description="Advanced analytics and team workflows." />
  <RadioCard value="enterprise" title="Enterprise" price="$99/mo" description="Dedicated SLA and custom security." disabled />
</RadioCardGroup>`;

  const htmlCode = `<fieldset class="asapn-cc-group">
  <legend class="asapn-cc-group-label">Select a plan</legend>
  <div role="radiogroup" class="asapn-cc-grid" style="--asapn-cc-cols: ${columns}">
    <label class="asapn-cc-card asapn-cc-variant-${variant} asapn-cc-${size}" data-selected="${selectedPlan === "pro" ? "true" : "false"}">
      <input type="radio" class="asapn-cc-input" name="plan" value="pro" />
      <span class="asapn-cc-indicator asapn-cc-indicator-radio" aria-hidden="true"></span>
      <div class="asapn-cc-content">
        <div class="asapn-cc-top-row">
          <div class="asapn-cc-title-row">
            <span class="asapn-cc-title">Pro</span>
            <span class="asapn-cc-badge">Popular</span>
          </div>
          <span class="asapn-cc-price">$29/mo</span>
        </div>
        <span class="asapn-cc-description">Advanced analytics and team workflows.</span>
      </div>
    </label>
  </div>
</fieldset>`;

  const activeCode = tab === "react" ? reactCode : htmlCode;

  return (
    <div className="docs-playground">
      <div className="docs-playground-controls">
        <label className="docs-control-field">
          <span>Variant</span>
          <select value={variant} onChange={(e) => setVariant(e.target.value as ChoiceCardVariant)}>
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-field">
          <span>Size</span>
          <select value={size} onChange={(e) => setSize(e.target.value as ChoiceCardSize)}>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-field">
          <span>Columns</span>
          <select value={columns} onChange={(e) => setColumns(Number(e.target.value))}>
            <option value={1}>1 column</option>
            <option value={2}>2 columns</option>
            <option value={3}>3 columns</option>
          </select>
        </label>
        <label className="docs-control-check">
          <input
            type="checkbox"
            checked={showError}
            onChange={(e) => setShowError(e.target.checked)}
          />
          <span>Error state</span>
        </label>
      </div>

      <div className="docs-playground-preview">
        <RadioCardGroup
          label="Select a plan"
          description="Use Arrow keys or click any card surface to switch your active tier."
          value={selectedPlan}
          onValueChange={setSelectedPlan}
          variant={variant}
          size={size}
          columns={columns}
          error={showError ? "Please select a billing plan to continue." : undefined}
          helperText={!showError ? `Selected tier: ${selectedPlan}` : undefined}
        >
          <RadioCard
            value="basic"
            title="Basic"
            price="$9/mo"
            icon={<Zap size={16} />}
            description="Essential tools for small projects."
            metadata="Up to 3 team members"
          />
          <RadioCard
            value="pro"
            title="Pro"
            badge="Popular"
            price="$29/mo"
            icon={<Sparkles size={16} />}
            description="Advanced analytics and team workflows."
            metadata="Unlimited projects"
          />
          <RadioCard
            value="enterprise"
            title="Enterprise"
            price="$99/mo"
            icon={<Shield size={16} />}
            description="Dedicated SLA and custom security."
            metadata="Contact sales"
            disabled
          />
        </RadioCardGroup>
      </div>

      <div className="docs-code-panel">
        <div className="docs-code-tabs">
          <div className="docs-tab-list">
            <button
              type="button"
              className={tab === "react" ? "active" : ""}
              onClick={() => setTab("react")}
            >
              React
            </button>
            <button
              type="button"
              className={tab === "html" ? "active" : ""}
              onClick={() => setTab("html")}
            >
              HTML / CSS
            </button>
          </div>
          <CopyButton code={activeCode} />
        </div>
        <pre className="docs-code-pre">
          <code>{activeCode}</code>
        </pre>
      </div>
    </div>
  );
}

export function ChoiceCardPlayground() {
  const [variant, setVariant] = useState<ChoiceCardVariant>("outlined");
  const [size, setSize] = useState<ChoiceCardSize>("md");
  const [selected, setSelected] = useState<string[]>(["analytics", "automation"]);
  const [tab, setTab] = useState<"react" | "html">("react");

  const reactCode = `<ChoiceCardGroup
  label="Select add-ons (1 to 3)"
  value={selected}
  onValueChange={setSelected}
  minSelected={1}
  maxSelected={3}
  variant="${variant}"
  size="${size}"
  columns={2}
>
  <ChoiceCard value="analytics" title="Analytics" price="+$12/mo" description="Track real-time application performance." />
  <ChoiceCard value="reports" title="Reports" price="+$8/mo" description="Generate scheduled CSV and PDF exports." />
  <ChoiceCard value="automation" title="Automation" badge="New" price="+$15/mo" description="Automate repetitive deployment tasks." />
  <ChoiceCard value="edge" title="Edge Cache" price="+$19/mo" description="Global CDN edge caching across regions." />
</ChoiceCardGroup>`;

  const htmlCode = `<fieldset class="asapn-cc-group">
  <legend class="asapn-cc-group-label">Select add-ons (1 to 3)</legend>
  <div role="group" class="asapn-cc-grid" style="--asapn-cc-cols: 2">
    <label class="asapn-cc-card asapn-cc-variant-${variant} asapn-cc-${size}" data-selected="true">
      <input type="checkbox" class="asapn-cc-input" name="addons" value="analytics" checked />
      <span class="asapn-cc-indicator asapn-cc-indicator-checkbox" aria-hidden="true"></span>
      <div class="asapn-cc-content">
        <span class="asapn-cc-title">Analytics</span>
        <span class="asapn-cc-description">Track real-time application performance.</span>
      </div>
    </label>
  </div>
</fieldset>`;

  const activeCode = tab === "react" ? reactCode : htmlCode;

  return (
    <div className="docs-playground">
      <div className="docs-playground-controls">
        <label className="docs-control-field">
          <span>Variant</span>
          <select value={variant} onChange={(e) => setVariant(e.target.value as ChoiceCardVariant)}>
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-field">
          <span>Size</span>
          <select value={size} onChange={(e) => setSize(e.target.value as ChoiceCardSize)}>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="docs-playground-preview">
        <ChoiceCardGroup
          label="Select add-ons (min 1, max 3)"
          description="Enforces minSelected={1} and maxSelected={3} with accessible Space-key toggling."
          value={selected}
          onValueChange={setSelected}
          minSelected={1}
          maxSelected={3}
          variant={variant}
          size={size}
          columns={2}
          helperText={`Selected (${selected.length}/3): ${selected.join(", ")}`}
        >
          <ChoiceCard
            value="analytics"
            title="Analytics"
            price="+$12/mo"
            icon={<Cpu size={16} />}
            description="Track real-time application performance."
          />
          <ChoiceCard
            value="reports"
            title="Reports"
            price="+$8/mo"
            icon={<Layers size={16} />}
            description="Generate scheduled CSV and PDF exports."
          />
          <ChoiceCard
            value="automation"
            title="Automation"
            badge="New"
            price="+$15/mo"
            icon={<Zap size={16} />}
            description="Automate repetitive deployment tasks."
          />
          <ChoiceCard
            value="edge"
            title="Edge Cache"
            price="+$19/mo"
            icon={<Globe size={16} />}
            description="Global CDN edge caching across regions."
          />
        </ChoiceCardGroup>
      </div>

      <div className="docs-code-panel">
        <div className="docs-code-tabs">
          <div className="docs-tab-list">
            <button
              type="button"
              className={tab === "react" ? "active" : ""}
              onClick={() => setTab("react")}
            >
              React
            </button>
            <button
              type="button"
              className={tab === "html" ? "active" : ""}
              onClick={() => setTab("html")}
            >
              HTML / CSS
            </button>
          </div>
          <CopyButton code={activeCode} />
        </div>
        <pre className="docs-code-pre">
          <code>{activeCode}</code>
        </pre>
      </div>
    </div>
  );
}
