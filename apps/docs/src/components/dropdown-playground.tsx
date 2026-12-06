"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Settings,
  Share2,
  Trash2,
  User,
} from "lucide-react";
import {
  Button,
  DropdownContent,
  DropdownGroup,
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
  DropdownSub,
  DropdownSubContent,
  DropdownSubTrigger,
  DropdownTrigger,
  getDropdownContentClassName,
  type DropdownPlacement,
  type DropdownSize,
} from "@asapn/react";

const sizes: DropdownSize[] = ["sm", "md", "lg"];
const placements: DropdownPlacement[] = [
  "bottom-start",
  "bottom-end",
  "top-start",
  "top-end",
];

export function DropdownPlayground() {
  const [size, setSize] = useState<DropdownSize>("md");
  const [placement, setPlacement] = useState<DropdownPlacement>("bottom-start");
  const [animated, setAnimated] = useState(true);
  const [lastAction, setLastAction] = useState("None");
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

  const contentClass = getDropdownContentClassName({ size, placement, animated });

  const reactProps = [
    size !== "md" ? `size="${size}"` : null,
    placement !== "bottom-start" ? `placement="${placement}"` : null,
    !animated ? "animated={false}" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<DropdownMenu${reactProps ? ` ${reactProps}` : ""}>\n  <DropdownTrigger asChild>\n    <Button variant="secondary">Actions</Button>\n  </DropdownTrigger>\n  <DropdownContent>\n    <DropdownGroup label="Workspace">\n      <DropdownItem leftIcon={<User size={14} />}>Profile</DropdownItem>\n      <DropdownItem leftIcon={<Settings size={14} />}>Settings</DropdownItem>\n    </DropdownGroup>\n    <DropdownSeparator />\n    <DropdownItem destructive leftIcon={<Trash2 size={14} />}>Delete</DropdownItem>\n  </DropdownContent>\n</DropdownMenu>`;

  const htmlCode = `<div class="asapn-dropdown">\n  <button type="button" class="asapn-btn asapn-btn-secondary asapn-btn-md" aria-haspopup="menu" aria-expanded="true">Actions</button>\n  <div role="menu" class="${contentClass}">\n    <div class="asapn-dropdown-group-label">Workspace</div>\n    <button type="button" role="menuitem" class="asapn-dropdown-item">Profile</button>\n    <button type="button" role="menuitem" class="asapn-dropdown-item">Settings</button>\n    <hr role="separator" class="asapn-dropdown-separator" />\n    <button type="button" role="menuitem" class="asapn-dropdown-item asapn-dropdown-item-destructive">Delete</button>\n  </div>\n</div>`;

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
        <span>DROPDOWN PLAYGROUND</span>
        <span className="showcase-count">Last action: {lastAction}</span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Dropdown sizes and placements">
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
            {placements.map((item) => (
              <button
                key={item}
                type="button"
                className={placement === item ? "control-pill active" : "control-pill"}
                onClick={() => setPlacement(item)}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              className={animated ? "control-pill active" : "control-pill"}
              onClick={() => setAnimated((prev) => !prev)}
            >
              animated
            </button>
          </div>

          <div className="showcase-canvas">
            <DropdownMenu size={size} placement={placement} animated={animated}>
              <DropdownTrigger asChild>
                <Button variant="secondary" rightIcon={<ChevronDown size={14} />}>
                  Workspace menu
                </Button>
              </DropdownTrigger>
              <DropdownContent>
                <DropdownGroup label="Account">
                  <DropdownItem
                    leftIcon={<User size={14} />}
                    description="Manage personal details"
                    onSelect={() => setLastAction("Profile")}
                  >
                    Profile
                  </DropdownItem>
                  <DropdownItem
                    leftIcon={<Settings size={14} />}
                    active
                    rightIcon="⌘,"
                    onSelect={() => setLastAction("Settings")}
                  >
                    Settings
                  </DropdownItem>
                </DropdownGroup>

                <DropdownSeparator />

                <DropdownSub>
                  <DropdownSubTrigger leftIcon={<Share2 size={14} />}>
                    Export
                  </DropdownSubTrigger>
                  <DropdownSubContent>
                    <DropdownItem
                      leftIcon={<Download size={14} />}
                      onSelect={() => setLastAction("Export JSON")}
                    >
                      JSON tokens
                    </DropdownItem>
                    <DropdownItem
                      leftIcon={<Download size={14} />}
                      onSelect={() => setLastAction("Export CSS")}
                    >
                      CSS variables
                    </DropdownItem>
                  </DropdownSubContent>
                </DropdownSub>

                <DropdownItem disabled onSelect={() => setLastAction("Archive")}>
                  Archive (disabled)
                </DropdownItem>

                <DropdownSeparator />

                <DropdownItem
                  destructive
                  leftIcon={<Trash2 size={14} />}
                  onSelect={() => setLastAction("Delete")}
                >
                  Delete workspace
                </DropdownItem>
              </DropdownContent>
            </DropdownMenu>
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
