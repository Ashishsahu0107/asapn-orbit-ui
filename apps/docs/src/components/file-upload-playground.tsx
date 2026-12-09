"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, UploadCloud } from "lucide-react";
import {
  AvatarUpload,
  FileDropzone,
  FileUpload,
  type FileUploadPreviewMode,
  type FileUploadSize,
  type FileUploadVariant,
  type UploadFile,
} from "@asapn/react";

const variants: FileUploadVariant[] = [
  "default",
  "dropzone",
  "compact",
  "button",
  "image",
  "document",
];
const sizes: FileUploadSize[] = ["sm", "md", "lg"];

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

export function FileUploadPlayground() {
  const [variant, setVariant] = useState<FileUploadVariant>("dropzone");
  const [size, setSize] = useState<FileUploadSize>("md");
  const [preview, setPreview] = useState<FileUploadPreviewMode>("list");
  const [multiple, setMultiple] = useState(true);
  const [simulateUpload, setSimulateUpload] = useState(true);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [avatarFiles, setAvatarFiles] = useState<UploadFile[]>([]);
  const [tab, setTab] = useState<"react" | "html">("react");

  const handleSimulatedUpload = async (
    file: File,
    { signal, onProgress }: { signal: AbortSignal; onProgress: (p: number) => void },
  ) => {
    for (const pct of [25, 60, 90, 100]) {
      if (signal.aborted) throw new Error("Cancelled");
      await new Promise((r) => setTimeout(r, 180));
      onProgress(pct);
    }
    return { url: `#uploaded-${encodeURIComponent(file.name)}` };
  };

  const reactCode = `<FileUpload
  variant="${variant}"
  size="${size}"
  preview="${preview}"
  multiple={${multiple}}
  maxFiles={5}
  maxSize={5 * 1024 * 1024}
  accept="image/png,image/jpeg,image/webp,.pdf"
  ${simulateUpload ? "onUpload={uploadFileToServer}\n  " : ""}onChange={setFiles}
/>`;

  const htmlCode = `<div class="asapn-upload asapn-upload-variant-${variant} asapn-upload-${size}">
  <input type="file" class="asapn-upload-input" ${multiple ? "multiple " : ""}/>
  <div role="button" tabindex="0" class="asapn-upload-dropzone">
    <span class="asapn-upload-title">Drop files here or click to browse</span>
    <span class="asapn-upload-description">PNG, JPG, WebP, or PDF up to 5 MB</span>
  </div>
</div>`;

  const activeCode = tab === "react" ? reactCode : htmlCode;

  return (
    <div className="docs-playground">
      <div className="docs-playground-controls">
        <label className="docs-control-field">
          <span>Variant</span>
          <select value={variant} onChange={(e) => setVariant(e.target.value as FileUploadVariant)}>
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-field">
          <span>Size</span>
          <select value={size} onChange={(e) => setSize(e.target.value as FileUploadSize)}>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-field">
          <span>Preview</span>
          <select
            value={preview}
            onChange={(e) => setPreview(e.target.value as FileUploadPreviewMode)}
          >
            <option value="list">list</option>
            <option value="grid">grid</option>
          </select>
        </label>
        <label className="docs-control-check">
          <input
            type="checkbox"
            checked={multiple}
            onChange={(e) => setMultiple(e.target.checked)}
          />
          <span>Multiple</span>
        </label>
        <label className="docs-control-check">
          <input
            type="checkbox"
            checked={simulateUpload}
            onChange={(e) => setSimulateUpload(e.target.checked)}
          />
          <span>Simulate upload</span>
        </label>
      </div>

      <div className="docs-playground-preview" style={{ display: "grid", gap: "1.25rem" }}>
        <FileUpload
          label="Upload assets"
          variant={variant}
          size={size}
          preview={preview}
          multiple={multiple}
          maxFiles={5}
          maxSize={5 * 1024 * 1024}
          accept="image/png,image/jpeg,image/webp,.pdf,.txt,.csv"
          icon={<UploadCloud size={18} />}
          description="PNG, JPG, WebP, PDF, TXT, or CSV up to 5 MB."
          helperText="Drag and drop files or press Enter/Space to open the file picker."
          value={files}
          onChange={setFiles}
          onUpload={simulateUpload ? handleSimulatedUpload : undefined}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <AvatarUpload
            value={avatarFiles}
            onChange={setAvatarFiles}
            maxSize={2 * 1024 * 1024}
          />
          <FileDropzone
            size="sm"
            title="Quick Dropzone"
            description="Single file up to 2 MB"
            maxSize={2 * 1024 * 1024}
          />
        </div>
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
