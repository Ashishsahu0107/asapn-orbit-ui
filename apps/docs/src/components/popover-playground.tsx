"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  getPopoverContentClassName,
  type PopoverPlacement,
  type PopoverSize,
} from "@asapn/react";

const placements: PopoverPlacement[] = [
  "bottom-start",
  "bottom",
  "bottom-end",
  "top-start",
  "top",
  "top-end",
  "left",
  "right",
];
const sizes: PopoverSize[] = ["sm", "md", "lg"];

export function PopoverPlayground() {
  const [placement, setPlacement] = useState<PopoverPlacement>("bottom-start");
  const [size, setSize] = useState<PopoverSize>("md");
  const [showArrow, setShowArrow] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [modal, setModal] = useState(false);
  const [open, setOpen] = useState(false);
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

  const contentClass = getPopoverContentClassName({ placement, size });

  const reactProps = [
    placement !== "bottom-start" ? `placement="${placement}"` : null,
    size !== "md" ? `size="${size}"` : null,
    !showArrow ? "showArrow={false}" : null,
    disabled ? "disabled" : null,
    modal ? "modal" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const reactCode = `<Popover${reactProps ? ` ${reactProps}` : ""}>\n  <PopoverTrigger>Open Settings</PopoverTrigger>\n  <PopoverContent>\n    <PopoverHeader>\n      <PopoverTitle>Account Settings</PopoverTitle>\n      <PopoverDescription>Manage your account preferences.</PopoverDescription>\n    </PopoverHeader>\n    <Input label="Workspace" defaultValue="ASAPN Core" fullWidth />\n    <PopoverFooter>\n      <Button size="xs" variant="primary">Save Changes</Button>\n    </PopoverFooter>\n  </PopoverContent>\n</Popover>`;

  const htmlCode = `<div class="asapn-popover">\n  <button type="button" class="asapn-btn asapn-btn-secondary asapn-btn-md" aria-haspopup="dialog" aria-expanded="true">Open Settings</button>\n  <div role="dialog" class="${contentClass}">\n    <div class="asapn-popover-header">\n      <h3 class="asapn-popover-title">Account Settings</h3>\n      <p class="asapn-popover-description">Manage your account preferences.</p>\n    </div>\n    <div class="asapn-popover-footer">\n      <button type="button" class="asapn-btn asapn-btn-primary asapn-btn-xs">Save Changes</button>\n    </div>${showArrow ? `\n    <span class="asapn-popover-arrow" aria-hidden="true"></span>` : ""}\n  </div>\n</div>`;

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
        <span>POPOVER PLAYGROUND</span>
        <span className="showcase-count">
          {placement} · {size}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Popover placements">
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
          </div>

          <div className="showcase-controls" aria-label="Popover sizes and options">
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
              className={showArrow ? "control-pill active" : "control-pill"}
              onClick={() => setShowArrow((prev) => !prev)}
            >
              showArrow
            </button>
            <button
              type="button"
              className={modal ? "control-pill active" : "control-pill"}
              onClick={() => setModal((prev) => !prev)}
            >
              modal
            </button>
            <button
              type="button"
              className={disabled ? "control-pill active" : "control-pill"}
              onClick={() => setDisabled((prev) => !prev)}
            >
              disabled
            </button>
          </div>

          <div className="showcase-canvas">
            <Popover
              open={open}
              onOpenChange={setOpen}
              placement={placement}
              size={size}
              showArrow={showArrow}
              modal={modal}
              disabled={disabled}
            >
              <PopoverTrigger asChild>
                <Button variant="secondary" disabled={disabled}>
                  Open Settings
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <PopoverHeader>
                  <PopoverTitle>Account Settings</PopoverTitle>
                  <PopoverDescription>
                    Manage your account preferences.
                  </PopoverDescription>
                </PopoverHeader>

                <Input
                  label="Workspace name"
                  size="sm"
                  defaultValue="ASAPN Core"
                  fullWidth
                />

                <PopoverFooter>
                  <Popover placement="right-start" size="sm">
                    <PopoverTrigger asChild>
                      <Button size="xs" variant="ghost">
                        Nested info
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent>
                      <PopoverHeader>
                        <PopoverTitle>Nested popover</PopoverTitle>
                        <PopoverDescription>
                          Interacting here keeps the parent popover open.
                        </PopoverDescription>
                      </PopoverHeader>
                    </PopoverContent>
                  </Popover>

                  <Button size="xs" variant="primary" onClick={() => setOpen(false)}>
                    Save Changes
                  </Button>
                </PopoverFooter>
              </PopoverContent>
            </Popover>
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
