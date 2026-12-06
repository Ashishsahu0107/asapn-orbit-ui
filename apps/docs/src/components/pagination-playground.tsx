"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Pagination,
  getPaginationClassName,
  type PaginationSize,
  type PaginationVariant,
} from "@asapn/react";

const variants: PaginationVariant[] = [
  "default",
  "minimal",
  "outlined",
  "filled",
  "rounded",
  "compact",
];
const sizes: PaginationSize[] = ["sm", "md", "lg"];

export function PaginationPlayground() {
  const [variant, setVariant] = useState<PaginationVariant>("outlined");
  const [size, setSize] = useState<PaginationSize>("md");
  const [page, setPage] = useState(4);
  const [pageSize, setPageSize] = useState(10);
  const [showFirstLast, setShowFirstLast] = useState(true);
  const [showPageSize, setShowPageSize] = useState(true);
  const [showItemRange, setShowItemRange] = useState(true);
  const [showPageInput, setShowPageInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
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

  const totalItems = 148;
  const pgClass = getPaginationClassName({ variant, size, align: "between", loading });

  const reactProps = [
    `page={page}`,
    `totalItems={${totalItems}}`,
    `pageSize={pageSize}`,
    `onPageChange={setPage}`,
    `onPageSizeChange={setPageSize}`,
    variant !== "default" ? `variant="${variant}"` : null,
    size !== "md" ? `size="${size}"` : null,
    showFirstLast ? "showFirstLast" : null,
    showPageSize ? "showPageSize" : null,
    showItemRange ? "showItemRange" : null,
    showPageInput ? "showPageInput" : null,
    loading ? "loading" : null,
    disabled ? "disabled" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Pagination ${reactProps} />`;

  const htmlCode = `<nav aria-label="Pagination" class="${pgClass}">\n  <ul class="asapn-pagination-content">\n    <li class="asapn-pagination-item">\n      <button type="button" class="asapn-pagination-btn" aria-label="Go to previous page">Previous</button>\n    </li>\n    <li class="asapn-pagination-item">\n      <button type="button" class="asapn-pagination-btn" aria-label="Page 1">1</button>\n    </li>\n    <li class="asapn-pagination-item">\n      <span class="asapn-pagination-ellipsis" aria-hidden="true">…</span>\n    </li>\n    <li class="asapn-pagination-item">\n      <button type="button" class="asapn-pagination-btn asapn-pagination-active" aria-current="page" aria-label="Page ${page}">${page}</button>\n    </li>\n    <li class="asapn-pagination-item">\n      <button type="button" class="asapn-pagination-btn" aria-label="Go to next page">Next</button>\n    </li>\n  </ul>\n</nav>`;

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
        <span>PAGINATION PLAYGROUND</span>
        <span className="showcase-count">
          {variant} · {size} · page {page}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Pagination variants">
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

          <div className="showcase-controls" aria-label="Pagination sizes and options">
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
              className={showFirstLast ? "control-pill active" : "control-pill"}
              onClick={() => setShowFirstLast((prev) => !prev)}
            >
              first/last
            </button>
            <button
              type="button"
              className={showPageSize ? "control-pill active" : "control-pill"}
              onClick={() => setShowPageSize((prev) => !prev)}
            >
              page size
            </button>
            <button
              type="button"
              className={showItemRange ? "control-pill active" : "control-pill"}
              onClick={() => setShowItemRange((prev) => !prev)}
            >
              item range
            </button>
            <button
              type="button"
              className={showPageInput ? "control-pill active" : "control-pill"}
              onClick={() => setShowPageInput((prev) => !prev)}
            >
              page jump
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
              className={disabled ? "control-pill active" : "control-pill"}
              onClick={() => setDisabled((prev) => !prev)}
            >
              disabled
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <Pagination
              page={page}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              variant={variant}
              size={size}
              align="between"
              showFirstLast={showFirstLast}
              showPageSize={showPageSize}
              showItemRange={showItemRange}
              showPageInput={showPageInput}
              loading={loading}
              disabled={disabled}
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
