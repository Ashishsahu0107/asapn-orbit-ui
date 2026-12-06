"use client";

import * as React from "react";

export type ModalSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";

export type ModalPlacement = "center" | "top" | "bottom";

export type ModalBackdrop = "blur" | "dim" | "transparent";

export interface ModalHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  showCloseButton?: boolean;
  closeLabel?: string;
  onClose?: () => void;
  titleId?: string;
  descriptionId?: string;
}

export interface ModalContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export type ModalBodyProps = ModalContentProps;

export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface ModalProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Controlled open state. Omit for uncontrolled usage with defaultOpen/trigger. */
  open?: boolean;
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Callback fired when the user requests to close the modal. */
  onClose?: () => void;
  /** Optional trigger element that opens an uncontrolled modal on click. */
  trigger?: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  /** Width preset of the modal dialog. */
  size?: ModalSize;
  /** Vertical placement of the dialog inside the viewport. */
  placement?: ModalPlacement;
  /** Backdrop visual style. */
  backdrop?: ModalBackdrop;
  /** Optional heading rendered in ModalHeader. */
  title?: React.ReactNode;
  /** Optional subtitle rendered below the title in ModalHeader. */
  description?: React.ReactNode;
  /** Optional icon rendered in ModalHeader. */
  icon?: React.ReactNode;
  /** Optional footer actions rendered in ModalFooter. */
  footer?: React.ReactNode;
  /** Closes the modal when clicking the backdrop overlay. */
  closeOnBackdrop?: boolean;
  /** Closes the modal when pressing the Escape key. */
  closeOnEscape?: boolean;
  /** Prevents closing via backdrop click, Escape key, or close button. */
  preventClose?: boolean;
  /** Renders the header close button. */
  showCloseButton?: boolean;
  /** Accessible aria-label for the close button. */
  closeLabel?: string;
  /** Optional ref to receive focus when the modal opens. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

export interface ModalClassOptions {
  size?: ModalSize;
  className?: string;
}

export interface UseModalReturn {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}

export function useModal(initialOpen = false): UseModalReturn {
  const [open, setOpen] = React.useState(initialOpen);
  const onOpen = React.useCallback(() => setOpen(true), []);
  const onClose = React.useCallback(() => setOpen(false), []);
  const onToggle = React.useCallback(() => setOpen((prev) => !prev), []);

  return { open, setOpen, onOpen, onClose, onToggle };
}

export function getModalClassName({
  size = "md",
  className,
}: ModalClassOptions = {}): string {
  const classes = ["asapn-modal", `asapn-modal-${size}`];
  if (className) classes.push(className);
  return classes.join(" ");
}

export function getModalBackdropClassName(
  placement: ModalPlacement = "center",
  backdrop: ModalBackdrop = "blur",
): string {
  return `asapn-modal-backdrop asapn-modal-backdrop-${placement} asapn-modal-backdrop-${backdrop}`;
}

function CloseIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ModalHeader({
  title,
  description,
  icon,
  showCloseButton = true,
  closeLabel = "Close dialog",
  onClose,
  titleId,
  descriptionId,
  className,
  children,
  ...props
}: ModalHeaderProps) {
  return (
    <div
      className={className ? `asapn-modal-header ${className}` : "asapn-modal-header"}
      {...props}
    >
      {children ?? (
        <div className="asapn-modal-header-main">
          {icon && (
            <span className="asapn-modal-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <div>
            {title && (
              <h2 id={titleId} className="asapn-modal-title">
                {title}
              </h2>
            )}
            {description && (
              <p id={descriptionId} className="asapn-modal-description">
                {description}
              </p>
            )}
          </div>
        </div>
      )}

      {showCloseButton && onClose && (
        <button
          type="button"
          className="asapn-modal-close"
          onClick={onClose}
          aria-label={closeLabel}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}

export function ModalContent({ className, children, ...props }: ModalContentProps) {
  return (
    <div
      className={className ? `asapn-modal-body ${className}` : "asapn-modal-body"}
      {...props}
    >
      {children}
    </div>
  );
}

export const ModalBody = ModalContent;

export function ModalFooter({ className, children, ...props }: ModalFooterProps) {
  return (
    <div
      className={className ? `asapn-modal-footer ${className}` : "asapn-modal-footer"}
      {...props}
    >
      {children}
    </div>
  );
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Module-level stack for nested dialog z-index, Escape ordering, and scroll-lock reference counting.
const openModalStack: string[] = [];
let savedBodyOverflow: string | null = null;

export function Modal({
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
  trigger,
  size = "md",
  placement = "center",
  backdrop = "blur",
  title,
  description,
  icon,
  footer,
  closeOnBackdrop = true,
  closeOnEscape = true,
  preventClose = false,
  showCloseButton = true,
  closeLabel = "Close dialog",
  initialFocusRef,
  className,
  children,
  ...props
}: ModalProps) {
  const modalId = React.useId();
  const titleId = `${modalId}-title`;
  const descriptionId = `${modalId}-description`;
  const dialogRef = React.useRef<HTMLDivElement>(null);

  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = isControlled ? open : uncontrolledOpen;
  const [stackDepth, setStackDepth] = React.useState(0);

  const requestClose = React.useCallback(() => {
    if (preventClose) return;
    if (!isControlled) {
      setUncontrolledOpen(false);
    }
    onOpenChange?.(false);
    onClose?.();
  }, [preventClose, isControlled, onOpenChange, onClose]);

  const requestOpen = React.useCallback(() => {
    if (!isControlled) {
      setUncontrolledOpen(true);
    }
    onOpenChange?.(true);
  }, [isControlled, onOpenChange]);

  React.useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    if (openModalStack.length === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openModalStack.push(modalId);
    setStackDepth(openModalStack.length - 1);

    const focusTarget =
      initialFocusRef?.current ??
      dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ??
      dialogRef.current;
    focusTarget?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      const isTopmost = openModalStack[openModalStack.length - 1] === modalId;
      if (!isTopmost) return;

      if (event.key === "Escape" && closeOnEscape && !preventClose) {
        event.stopPropagation();
        requestClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const idx = openModalStack.lastIndexOf(modalId);
      if (idx !== -1) {
        openModalStack.splice(idx, 1);
      }
      if (openModalStack.length === 0 && savedBodyOverflow !== null) {
        document.body.style.overflow = savedBodyOverflow;
        savedBodyOverflow = null;
      }
      previouslyFocused?.focus?.();
    };
  }, [isOpen, modalId, closeOnEscape, preventClose, requestClose, initialFocusRef]);

  const triggerElement = trigger
    ? React.cloneElement(trigger, {
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          trigger.props.onClick?.(event);
          requestOpen();
        },
      })
    : null;

  return (
    <>
      {triggerElement}
      {isOpen && (
        <div
          className={getModalBackdropClassName(placement, backdrop)}
          style={
            stackDepth > 0
              ? { zIndex: `calc(var(--z-overlay) + ${stackDepth * 2})` }
              : undefined
          }
          onMouseDown={(event) => {
            if (closeOnBackdrop && !preventClose && event.target === event.currentTarget) {
              requestClose();
            }
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            data-size={size}
            data-placement={placement}
            data-backdrop={backdrop}
            className={getModalClassName({ size, className })}
            {...props}
          >
            {(title || description || icon || (showCloseButton && !preventClose)) && (
              <ModalHeader
                title={title}
                description={description}
                icon={icon}
                titleId={titleId}
                descriptionId={descriptionId}
                showCloseButton={showCloseButton && !preventClose}
                closeLabel={closeLabel}
                onClose={requestClose}
              />
            )}

            <ModalContent>{children}</ModalContent>

            {footer && <ModalFooter>{footer}</ModalFooter>}
          </div>
        </div>
      )}
    </>
  );
}
