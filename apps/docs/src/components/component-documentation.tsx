"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

export function ComponentImport({ code }: { code: string }) {
  return (
    <section className="component-doc-section" aria-labelledby="component-import-heading">
      <h2 id="component-import-heading">Import</h2>
      <ComponentCodeBlock code={code} label="React" />
    </section>
  );
}

export function LiveComponentPreview({ children }: { children: ReactNode }) {
  return (
    <section className="component-doc-section" aria-labelledby="component-preview-heading">
      <h2 id="component-preview-heading">Live Preview</h2>
      <div className="docs-showcase-wrap">{children}</div>
    </section>
  );
}

export function ReusableCode({ code }: { code: string }) {
  return (
    <section className="component-doc-section" aria-labelledby="reusable-code-heading">
      <h2 id="reusable-code-heading">Reusable Code</h2>
      <ComponentCodeBlock code={code} label="React" />
    </section>
  );
}

export function ComponentCodeBlock({
  code,
  label = "React",
}: {
  code: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="docs-code">
      <div className="docs-code-top">
        {label}
        <button type="button" className="docs-copy-button" onClick={copy} aria-label="Copy code">
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <code>{code}</code>
    </div>
  );
}

export function ComponentApi({ children }: { children: ReactNode }) {
  return (
    <section className="component-doc-section" aria-labelledby="component-api-heading">
      <h2 id="component-api-heading">API Reference</h2>
      {children}
    </section>
  );
}

export function UsageGuidelines({ children }: { children: ReactNode }) {
  return (
    <section className="component-doc-section" aria-labelledby="usage-guidelines-heading">
      <h2 id="usage-guidelines-heading">Usage Guidelines</h2>
      {children}
    </section>
  );
}
