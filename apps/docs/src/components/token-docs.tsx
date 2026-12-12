"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCode({ code, label = "CSS" }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="docs-code">
      <div className="docs-code-top">
        {label} <button type="button" className="docs-copy-button" onClick={copy}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <code>{code}</code>
    </div>
  );
}

export function TokenReference({
  tokens,
  columns = 2,
}: {
  tokens: string[];
  columns?: number;
}) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const next: Record<string, string> = {};
    tokens.forEach((token) => {
      next[token] = styles.getPropertyValue(token).trim();
    });
    setValues(next);
  }, [tokens]);

  return (
    <div className="token-reference" style={{ "--token-columns": columns } as CSSProperties}>
      {tokens.map((token) => (
        <div className="token-reference-row" key={token}>
          <code>{token}</code>
          <span>{values[token] || "..."}</span>
        </div>
      ))}
    </div>
  );
}
