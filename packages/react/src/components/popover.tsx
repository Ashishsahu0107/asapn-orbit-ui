"use client";

import * as React from "react";
import { resolveTooltipPlacement, type TooltipPlacement } from "./tooltip.js";

export type PopoverPlacement = TooltipPlacement;

export type PopoverSize = "sm" | "md" | "lg";

export interface UsePopoverOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

export interface UsePopoverReturn {
  open: boolean;
  setOpen: (next: boolean) => void;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}

export function usePopover({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
}: UsePopoverOptions = {}): UsePopoverReturn {
  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const resolvedOpen = disabled ? false : isControlled ? open : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (disabled && next) return;
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [disabled, isControlled, onOpenChange],
  );

  const onOpen = React.useCallback(() => setOpen(true), [setOpen]);
  const onClose = React.useCallback(() => setOpen(false), [setOpen]);
  const onToggle = React.useCallback(() => setOpen(!resolvedOpen), [setOpen, resolvedOpen]);

  return { open: resolvedOpen, setOpen, onOpen, onClose, onToggle };
}

export interface PopoverProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean;
  /** Callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred placement relative to the trigger. */
  placement?: PopoverPlacement;
  /** Width preset of the popover. */
  size?: PopoverSize;
  /** Distance in px between trigger and popover. */
  offset?: number;
  /** Renders an arrow indicator pointing at the trigger. */
  showArrow?: boolean;
  /** Closes the popover when clicking outside. */
  closeOnOutsideClick?: boolean;
  /** Closes the popover when pressing Escape. */
  closeOnEscape?: boolean;
  /** Disables opening the popover. */
  disabled?: boolean;
  /** Traps keyboard focus inside the popover and sets aria-modal="true". */
  modal?: boolean;
  /** Optional delay in ms before opening. */
  openDelay?: number;
  /** Optional delay in ms before closing. */
  closeDelay?: number;
  className?: string;
  children: React.ReactNode;
}

export interface PopoverTriggerProps {
  asChild?: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {}
export interface PopoverHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
export interface PopoverTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}
export interface PopoverDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}
export interface PopoverFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface PopoverContentClassOptions {
  placement?: PopoverPlacement;
  size?: PopoverSize;
  className?: string;
}

export function getPopoverContentClassName({
  placement = "bottom-start",
  size = "md",
  className,
}: PopoverContentClassOptions = {}): string {
  const classes = [
    "asapn-popover-content",
    `asapn-popover-${placement}`,
    `asapn-popover-${size}`,
  ];
  if (className) classes.push(className);
  return classes.join(" ");
}

interface PopoverContextValue {
  open: boolean;
  setOpen: (next: boolean, restoreFocus?: boolean) => void;
  toggle: () => void;
  placement: PopoverPlacement;
  size: PopoverSize;
  offset: number;
  showArrow: boolean;
  closeOnOutsideClick: boolean;
  closeOnEscape: boolean;
  disabled: boolean;
  modal: boolean;
  popoverId: string;
  contentId: string;
  titleId: string;
  descriptionId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
  rootRef: React.RefObject<HTMLDivElement | null>;
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const openPopoverStack: string[] = [];

export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  size = "md",
  offset = 8,
  showArrow = true,
  closeOnOutsideClick = true,
  closeOnEscape = true,
  disabled = false,
  modal = false,
  openDelay = 0,
  closeDelay = 0,
  className,
  children,
}: PopoverProps) {
  const baseId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const timerRef = React.useRef<number | null>(null);

  const state = usePopover({ open, defaultOpen, onOpenChange, disabled });

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimer, [clearTimer]);

  const setOpen = React.useCallback(
    (next: boolean, restoreFocus = false) => {
      if (disabled && next) return;
      clearTimer();
      const delayMs = next ? openDelay : closeDelay;

      const apply = () => {
        state.setOpen(next);
        if (!next && restoreFocus) {
          triggerRef.current?.focus();
        }
      };

      if (delayMs > 0) {
        timerRef.current = window.setTimeout(apply, delayMs);
      } else {
        apply();
      }
    },
    [disabled, clearTimer, openDelay, closeDelay, state],
  );

  const toggle = React.useCallback(() => {
    setOpen(!state.open, false);
  }, [setOpen, state.open]);

  const value = React.useMemo<PopoverContextValue>(
    () => ({
      open: state.open,
      setOpen,
      toggle,
      placement,
      size,
      offset,
      showArrow,
      closeOnOutsideClick,
      closeOnEscape,
      disabled,
      modal,
      popoverId: baseId,
      contentId: `${baseId}-content`,
      titleId: `${baseId}-title`,
      descriptionId: `${baseId}-description`,
      triggerRef,
      rootRef,
    }),
    [
      state.open,
      setOpen,
      toggle,
      placement,
      size,
      offset,
      showArrow,
      closeOnOutsideClick,
      closeOnEscape,
      disabled,
      modal,
      baseId,
    ],
  );

  return (
    <PopoverContext.Provider value={value}>
      <div
        ref={rootRef}
        className={className ? `asapn-popover ${className}` : "asapn-popover"}
      >
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({
  asChild = false,
  className,
  children,
}: PopoverTriggerProps) {
  const ctx = React.useContext(PopoverContext);
  if (!ctx) throw new Error("PopoverTrigger must be used inside Popover");

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>;
    return React.cloneElement(child, {
      ref: (node: HTMLElement | null) => {
        ctx.triggerRef.current = node;
      },
      "aria-haspopup": "dialog",
      "aria-expanded": ctx.open,
      "aria-controls": ctx.contentId,
      disabled: ctx.disabled || child.props.disabled,
      onClick: (event: React.MouseEvent) => {
        const orig = child.props.onClick as ((e: React.MouseEvent) => void) | undefined;
        orig?.(event);
        ctx.toggle();
      },
    });
  }

  return (
    <button
      ref={(node) => {
        ctx.triggerRef.current = node;
      }}
      type="button"
      disabled={ctx.disabled}
      aria-haspopup="dialog"
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      className={
        className
          ? `asapn-btn asapn-btn-secondary asapn-btn-md ${className}`
          : "asapn-btn asapn-btn-secondary asapn-btn-md"
      }
      onClick={ctx.toggle}
    >
      {children}
    </button>
  );
}

export function PopoverContent({
  className,
  style,
  children,
  ...props
}: PopoverContentProps) {
  const ctx = React.useContext(PopoverContext);
  if (!ctx) throw new Error("PopoverContent must be used inside Popover");

  const contentRef = React.useRef<HTMLDivElement>(null);
  const [resolvedPlacement, setResolvedPlacement] = React.useState<PopoverPlacement>(
    ctx.placement,
  );
  const [stackDepth, setStackDepth] = React.useState(0);

  React.useEffect(() => {
    setResolvedPlacement(ctx.placement);
  }, [ctx.placement]);

  React.useEffect(() => {
    if (!ctx.open || !contentRef.current) return;

    openPopoverStack.push(ctx.popoverId);
    setStackDepth(openPopoverStack.length - 1);

    if (ctx.triggerRef.current) {
      const triggerRect = ctx.triggerRef.current.getBoundingClientRect();
      const contentRect = contentRef.current.getBoundingClientRect();
      const next = resolveTooltipPlacement(
        ctx.placement,
        triggerRect,
        contentRect,
        { width: window.innerWidth, height: window.innerHeight },
        ctx.offset,
      );
      if (next !== resolvedPlacement) {
        setResolvedPlacement(next);
      }
    }

    const firstFocusable =
      contentRef.current.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ??
      contentRef.current;
    firstFocusable.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (!ctx.closeOnOutsideClick) return;
      if (!ctx.rootRef.current?.contains(event.target as Node)) {
        ctx.setOpen(false, false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const isTopmost = openPopoverStack[openPopoverStack.length - 1] === ctx.popoverId;
      if (!isTopmost) return;

      if (event.key === "Escape" && ctx.closeOnEscape) {
        event.stopPropagation();
        ctx.setOpen(false, true);
        return;
      }

      if (ctx.modal && event.key === "Tab" && contentRef.current) {
        const focusables = Array.from(
          contentRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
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

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      const idx = openPopoverStack.lastIndexOf(ctx.popoverId);
      if (idx !== -1) openPopoverStack.splice(idx, 1);
    };
  }, [ctx, resolvedPlacement]);

  if (!ctx.open || ctx.disabled) return null;

  const mergedStyle = {
    ...style,
    "--asapn-popover-offset": `${ctx.offset}px`,
    ...(stackDepth > 0 ? { zIndex: `calc(var(--z-overlay) + ${stackDepth * 2})` } : {}),
  } as React.CSSProperties;

  return (
    <div
      ref={contentRef}
      id={ctx.contentId}
      role="dialog"
      aria-modal={ctx.modal || undefined}
      aria-labelledby={ctx.titleId}
      aria-describedby={ctx.descriptionId}
      tabIndex={-1}
      data-placement={resolvedPlacement}
      data-size={ctx.size}
      style={mergedStyle}
      className={getPopoverContentClassName({
        placement: resolvedPlacement,
        size: ctx.size,
        className,
      })}
      {...props}
    >
      {children}
      {ctx.showArrow && <span className="asapn-popover-arrow" aria-hidden="true" />}
    </div>
  );
}

export function PopoverHeader({ className, children, ...props }: PopoverHeaderProps) {
  return (
    <div
      className={className ? `asapn-popover-header ${className}` : "asapn-popover-header"}
      {...props}
    >
      {children}
    </div>
  );
}

export function PopoverTitle({ className, children, ...props }: PopoverTitleProps) {
  const ctx = React.useContext(PopoverContext);
  return (
    <h3
      id={ctx?.titleId}
      className={className ? `asapn-popover-title ${className}` : "asapn-popover-title"}
      {...props}
    >
      {children}
    </h3>
  );
}

export function PopoverDescription({
  className,
  children,
  ...props
}: PopoverDescriptionProps) {
  const ctx = React.useContext(PopoverContext);
  return (
    <p
      id={ctx?.descriptionId}
      className={
        className ? `asapn-popover-description ${className}` : "asapn-popover-description"
      }
      {...props}
    >
      {children}
    </p>
  );
}

export function PopoverFooter({ className, children, ...props }: PopoverFooterProps) {
  return (
    <div
      className={className ? `asapn-popover-footer ${className}` : "asapn-popover-footer"}
      {...props}
    >
      {children}
    </div>
  );
}
