"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, FileCode2, Home, Settings, Sparkles, Terminal } from "lucide-react";
import {
  CommandPalette,
  getCommandPaletteClassName,
  type CommandItemData,
  type CommandPaletteSize,
} from "@asapn/react";

const sizes: CommandPaletteSize[] = ["sm", "md", "lg"];

export function CommandPalettePlayground() {
  const [modalOpen, setModalOpen] = useState(false);
  const [size, setSize] = useState<CommandPaletteSize>("md");
  const [fuzzySearch, setFuzzySearch] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>("None");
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

  const commands: CommandItemData[] = [
    {
      id: "dashboard",
      label: "Open Dashboard",
      description: "Jump to workspace analytics and overview",
      category: "Navigation",
      keywords: ["home", "overview"],
      shortcut: ["G", "D"],
      icon: <Home size={15} />,
      onSelect: () => setLastCommand("Open Dashboard"),
    },
    {
      id: "settings",
      label: "Open Settings",
      description: "Configure workspace preferences and billing",
      category: "Navigation",
      keywords: ["preferences", "config"],
      shortcut: ["G", "S"],
      icon: <Settings size={15} />,
      onSelect: () => setLastCommand("Open Settings"),
    },
    {
      id: "new-component",
      label: "Generate Component",
      description: "Scaffold a new ASAPN UI component",
      category: "Actions",
      keywords: ["create", "scaffold"],
      shortcut: ["Ctrl", "N"],
      icon: <FileCode2 size={15} />,
      onSelect: () => setLastCommand("Generate Component"),
    },
    {
      id: "run-tests",
      label: "Run Test Suite",
      description: "Execute unit and accessibility checks",
      category: "Actions",
      shortcut: ["Ctrl", "T"],
      icon: <Terminal size={15} />,
      onSelect: () => setLastCommand("Run Test Suite"),
    },
    {
      id: "ai-assist",
      label: "AI Refactor (Pro)",
      description: "Upgrade plan to unlock",
      category: "Actions",
      icon: <Sparkles size={15} />,
      disabled: true,
    },
  ];

  const cmdClass = getCommandPaletteClassName({ size });

  const reactCode = `<CommandPalette\n  shortcut="mod+k"\n  size="${size}"\n  fuzzySearch={${fuzzySearch}}\n  placeholder="Search commands..."\n  commands={commands}\n  onCommandSelect={(cmd) => console.log(cmd.id)}\n/>`;

  const htmlCode = `<div class="asapn-cmd-backdrop">\n  <div role="dialog" aria-modal="true" aria-label="Command Palette" class="${cmdClass}">\n    <div class="asapn-cmd-input-wrap">\n      <input type="text" role="combobox" class="asapn-cmd-input" placeholder="Search commands..." />\n      <kbd class="asapn-cmd-kbd">ESC</kbd>\n    </div>\n    <div role="listbox" class="asapn-cmd-list">\n      <div role="group" class="asapn-cmd-group">\n        <div class="asapn-cmd-group-heading">Navigation</div>\n        <button type="button" role="option" class="asapn-cmd-item">Open Dashboard</button>\n      </div>\n    </div>\n  </div>\n</div>`;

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
      <CommandPalette
        open={modalOpen}
        onOpenChange={setModalOpen}
        size={size}
        fuzzySearch={fuzzySearch}
        loading={loading}
        commands={commands}
      />

      <div className="showcase-header">
        <span>COMMAND PALETTE PLAYGROUND</span>
        <span className="showcase-count">
          {size} · fuzzy: {fuzzySearch ? "on" : "off"}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Command palette controls">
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
              className={fuzzySearch ? "control-pill active" : "control-pill"}
              onClick={() => setFuzzySearch((prev) => !prev)}
            >
              fuzzy search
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
              className="asapn-btn asapn-btn-primary asapn-btn-sm"
              onClick={() => setModalOpen(true)}
            >
              Open Modal (Ctrl/⌘ + K)
            </button>
          </div>

          <div className="showcase-canvas showcase-canvas-col">
            <CommandPalette
              inline
              size={size}
              fuzzySearch={fuzzySearch}
              loading={loading}
              commands={commands}
            />
            <span className="asapn-text-xs asapn-text-muted">
              Last executed command: <strong>{lastCommand}</strong>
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
