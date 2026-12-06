"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import {
  Button,
  Input,
  Modal,
  getModalBackdropClassName,
  getModalClassName,
  useModal,
  type ModalBackdrop,
  type ModalPlacement,
  type ModalSize,
} from "@asapn/react";

const sizes: ModalSize[] = ["xs", "sm", "md", "lg", "xl", "full"];
const placements: ModalPlacement[] = ["center", "top", "bottom"];
const backdrops: ModalBackdrop[] = ["blur", "dim", "transparent"];

export function ModalPlayground() {
  const modal = useModal(false);
  const nestedModal = useModal(false);
  const [size, setSize] = useState<ModalSize>("md");
  const [placement, setPlacement] = useState<ModalPlacement>("center");
  const [backdrop, setBackdrop] = useState<ModalBackdrop>("blur");
  const [preventClose, setPreventClose] = useState(false);
  const [withIcon, setWithIcon] = useState(true);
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

  const modalClass = getModalClassName({ size });
  const backdropClass = getModalBackdropClassName(placement, backdrop);

  const reactProps = [
    `open={open}`,
    `onClose={onClose}`,
    size !== "md" ? `size="${size}"` : null,
    placement !== "center" ? `placement="${placement}"` : null,
    backdrop !== "blur" ? `backdrop="${backdrop}"` : null,
    preventClose ? "preventClose" : null,
    withIcon ? "icon={<Sparkles size={17} />}" : null,
    `title="Invite team member"`,
    `description="Send an invitation to collaborate on ASAPN UI."`,
    `footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={onClose}>Send invite</Button></>}`,
  ]
    .filter(Boolean)
    .join("\n  ");

  const reactCode = `const { open, onOpen, onClose } = useModal();\n\n<Button onClick={onOpen}>Open modal</Button>\n<Modal\n  ${reactProps}\n>\n  <Input label="Email address" type="email" placeholder="alex@asapn.dev" fullWidth />\n</Modal>`;

  const htmlCode = `<div class="${backdropClass}">\n  <div role="dialog" aria-modal="true" class="${modalClass}">\n    <div class="asapn-modal-header">\n      <div class="asapn-modal-header-main">\n        <div>\n          <h2 class="asapn-modal-title">Invite team member</h2>\n          <p class="asapn-modal-description">Send an invitation to collaborate on ASAPN UI.</p>\n        </div>\n      </div>\n      <button type="button" class="asapn-modal-close" aria-label="Close dialog">×</button>\n    </div>\n    <div class="asapn-modal-body">\n      <p>Dialog body content</p>\n    </div>\n    <div class="asapn-modal-footer">\n      <button type="button" class="asapn-btn asapn-btn-ghost asapn-btn-md">Cancel</button>\n      <button type="button" class="asapn-btn asapn-btn-primary asapn-btn-md">Send invite</button>\n    </div>\n  </div>\n</div>`;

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
        <span>MODAL PLAYGROUND</span>
        <span className="showcase-count">
          {size} · {placement} · {backdrop}
        </span>
      </div>

      <div className="showcase-stage">
        <div className="showcase-preview-group">
          <div className="showcase-controls" aria-label="Modal sizes and placements">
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
          </div>

          <div className="showcase-controls" aria-label="Modal backdrop and behavior">
            {backdrops.map((item) => (
              <button
                key={item}
                type="button"
                className={backdrop === item ? "control-pill active" : "control-pill"}
                onClick={() => setBackdrop(item)}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              className={withIcon ? "control-pill active" : "control-pill"}
              onClick={() => setWithIcon((prev) => !prev)}
            >
              icon
            </button>
            <button
              type="button"
              className={preventClose ? "control-pill active" : "control-pill"}
              onClick={() => setPreventClose((prev) => !prev)}
            >
              preventClose
            </button>
          </div>

          <div className="showcase-canvas">
            <Button variant="primary" onClick={modal.onOpen}>
              Open {size.toUpperCase()} modal
            </Button>

            <Modal
              open={modal.open}
              onClose={modal.onClose}
              size={size}
              placement={placement}
              backdrop={backdrop}
              preventClose={preventClose}
              icon={withIcon ? <Sparkles size={17} /> : undefined}
              title="Invite team member"
              description="Send an invitation to collaborate on ASAPN UI."
              footer={
                <>
                  <Button variant="outline" size="sm" onClick={nestedModal.onOpen}>
                    Open nested
                  </Button>
                  <Button variant="primary" size="sm" onClick={modal.onClose}>
                    Done
                  </Button>
                </>
              }
            >
              <Input
                label="Email address"
                type="email"
                placeholder="alex@asapn.dev"
                fullWidth
              />
            </Modal>

            <Modal
              open={nestedModal.open}
              onClose={nestedModal.onClose}
              size="xs"
              title="Nested dialog"
              description="Stacked cleanly above the parent modal."
              footer={
                <Button variant="primary" size="sm" onClick={nestedModal.onClose}>
                  Close nested
                </Button>
              }
            >
              Pressing Escape closes only this topmost dialog.
            </Modal>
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
