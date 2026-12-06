"use client";

import * as React from "react";

export type TooltipPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

export type TooltipSize = "sm" | "md" | "lg";

export interface UseTooltipOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delay?: number;
  closeDelay?: number;
  disabled?: boolean;
}

export interface UseTooltipReturn {
  open: boolean;
  setOpen: (next: boolean) => void;
  onOpen: () => void;
  onClose: () => void;
}

export function useTooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
}: UseTooltipOptions = {}): UseTooltipReturn {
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

  return { open: resolvedOpen, setOpen, onOpen, onClose };
}

export interface TooltipProps {
  /** Preferred placement relative to the trigger. */
  placement?: TooltipPlacement;
  /** Size preset of the tooltip. */
  size?: TooltipSize;
  /** Delay in ms before showing the tooltip on hover. */
  delay?: number;
  /** Delay in ms before hiding the tooltip on pointer leave. */
  closeDelay?: number;
  /** Distance in px between trigger and tooltip. */
  offset?: number;
  /** Renders an arrow indicator pointing at the trigger. */
  arrow?: boolean;
  /** Disables the tooltip completely. */
  disabled?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean;
  /** Callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}

export interface TooltipTriggerProps {
  /** Clones the child element instead of wrapping in a button. */
  asChild?: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface TooltipContentClassOptions {
  placement?: TooltipPlacement;
  size?: TooltipSize;
  className?: string;
}

export interface RectLike {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
}

export function getTooltipContentClassName({
  placement = "top",
  size = "md",
  className,
}: TooltipContentClassOptions = {}): string {
  const classes = [
    "asapn-tooltip-content",
    `asapn-tooltip-${placement}`,
    `asapn-tooltip-${size}`,
  ];
  if (className) classes.push(className);
  return classes.join(" ");
}

export function resolveTooltipPlacement(
  preferred: TooltipPlacement,
  triggerRect: RectLike,
  contentRect: Pick<RectLike, "width" | "height">,
  viewport: { width: number; height: number },
  offset = 8,
): TooltipPlacement {
  const spaceTop = triggerRect.top;
  const spaceBottom = viewport.height - triggerRect.bottom;
  const spaceLeft = triggerRect.left;
  const spaceRight = viewport.width - triggerRect.right;

  let next = preferred;

  if (preferred.startsWith("top") && spaceTop < contentRect.height + offset && spaceBottom > spaceTop) {
    next = preferred.replace("top", "bottom") as TooltipPlacement;
  } else if (
    preferred.startsWith("bottom") &&
    spaceBottom < contentRect.height + offset &&
    spaceTop > spaceBottom
  ) {
    next = preferred.replace("bottom", "top") as TooltipPlacement;
  } else if (
    preferred.startsWith("left") &&
    spaceLeft < contentRect.width + offset &&
    spaceRight > spaceLeft
  ) {
    next = preferred.replace("left", "right") as TooltipPlacement;
  } else if (
    preferred.startsWith("right") &&
    spaceRight < contentRect.width + offset &&
    spaceLeft > spaceRight
  ) {
    next = preferred.replace("right", "left") as TooltipPlacement;
  }

  return next;
}

interface TooltipContextValue {
  open: boolean;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  openImmediately: () => void;
  closeImmediately: () => void;
  cancelTimers: () => void;
  placement: TooltipPlacement;
  size: TooltipSize;
  offset: number;
  arrow: boolean;
  disabled: boolean;
  tooltipId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

export function Tooltip({
  placement = "top",
  size = "md",
  delay = 200,
  closeDelay = 100,
  offset = 8,
  arrow = true,
  disabled = false,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
}: TooltipProps) {
  const tooltipId = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const openTimerRef = React.useRef<number | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);

  const state = useTooltip({ open, defaultOpen, onOpenChange, disabled });

  const cancelTimers = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => cancelTimers, [cancelTimers]);

  const scheduleOpen = React.useCallback(() => {
    if (disabled) return;
    cancelTimers();
    if (delay <= 0) {
      state.onOpen();
    } else {
      openTimerRef.current = window.setTimeout(() => state.onOpen(), delay);
    }
  }, [disabled, cancelTimers, delay, state]);

  const scheduleClose = React.useCallback(() => {
    cancelTimers();
    if (closeDelay <= 0) {
      state.onClose();
    } else {
      closeTimerRef.current = window.setTimeout(() => state.onClose(), closeDelay);
    }
  }, [cancelTimers, closeDelay, state]);

  const openImmediately = React.useCallback(() => {
    if (disabled) return;
    cancelTimers();
    state.onOpen();
  }, [disabled, cancelTimers, state]);

  const closeImmediately = React.useCallback(() => {
    cancelTimers();
    state.onClose();
  }, [cancelTimers, state]);

  React.useEffect(() => {
    if (!state.open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeImmediately();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [state.open, closeImmediately]);

  const value = React.useMemo<TooltipContextValue>(
    () => ({
      open: state.open,
      scheduleOpen,
      scheduleClose,
      openImmediately,
      closeImmediately,
      cancelTimers,
      placement,
      size,
      offset,
      arrow,
      disabled,
      tooltipId,
      triggerRef,
    }),
    [
      state.open,
      scheduleOpen,
      scheduleClose,
      openImmediately,
      closeImmediately,
      cancelTimers,
      placement,
      size,
      offset,
      arrow,
      disabled,
      tooltipId,
    ],
  );

  return (
    <TooltipContext.Provider value={value}>
      <span className={className ? `asapn-tooltip ${className}` : "asapn-tooltip"}>
        {children}
      </span>
    </TooltipContext.Provider>
  );
}

export function TooltipTrigger({
  asChild = false,
  className,
  children,
}: TooltipTriggerProps) {
  const ctx = React.useContext(TooltipContext);
  if (!ctx) throw new Error("TooltipTrigger must be used inside Tooltip");

  const describedBy = ctx.open ? ctx.tooltipId : undefined;

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>;
    return React.cloneElement(child, {
      ref: (node: HTMLElement | null) => {
        ctx.triggerRef.current = node;
      },
      "aria-describedby": describedBy,
      onPointerEnter: (event: React.PointerEvent) => {
        const orig = child.props.onPointerEnter as ((e: React.PointerEvent) => void) | undefined;
        orig?.(event);
        ctx.scheduleOpen();
      },
      onPointerLeave: (event: React.PointerEvent) => {
        const orig = child.props.onPointerLeave as ((e: React.PointerEvent) => void) | undefined;
        orig?.(event);
        ctx.scheduleClose();
      },
      onFocus: (event: React.FocusEvent) => {
        const orig = child.props.onFocus as ((e: React.FocusEvent) => void) | undefined;
        orig?.(event);
        ctx.openImmediately();
      },
      onBlur: (event: React.FocusEvent) => {
        const orig = child.props.onBlur as ((e: React.FocusEvent) => void) | undefined;
        orig?.(event);
        ctx.closeImmediately();
      },
    });
  }

  return (
    <button
      ref={(node) => {
        ctx.triggerRef.current = node;
      }}
      type="button"
      aria-describedby={describedBy}
      className={
        className ? `asapn-tooltip-trigger-btn ${className}` : "asapn-tooltip-trigger-btn"
      }
      onPointerEnter={ctx.scheduleOpen}
      onPointerLeave={ctx.scheduleClose}
      onFocus={ctx.openImmediately}
      onBlur={ctx.closeImmediately}
    >
      {children}
    </button>
  );
}

export function TooltipContent({
  className,
  style,
  children,
  ...props
}: TooltipContentProps) {
  const ctx = React.useContext(TooltipContext);
  if (!ctx) throw new Error("TooltipContent must be used inside Tooltip");

  const contentRef = React.useRef<HTMLDivElement>(null);
  const [resolvedPlacement, setResolvedPlacement] =
    React.useState<TooltipPlacement>(ctx.placement);

  React.useEffect(() => {
    setResolvedPlacement(ctx.placement);
  }, [ctx.placement]);

  React.useEffect(() => {
    if (!ctx.open || !ctx.triggerRef.current || !contentRef.current) return;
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
  }, [ctx.open, ctx.placement, ctx.offset, ctx.triggerRef, resolvedPlacement]);

  if (!ctx.open || ctx.disabled) return null;

  const mergedStyle = {
    ...style,
    "--asapn-tooltip-offset": `${ctx.offset}px`,
  } as React.CSSProperties;

  return (
    <div
      ref={contentRef}
      id={ctx.tooltipId}
      role="tooltip"
      data-placement={resolvedPlacement}
      data-size={ctx.size}
      style={mergedStyle}
      className={getTooltipContentClassName({
        placement: resolvedPlacement,
        size: ctx.size,
        className,
      })}
      onPointerEnter={ctx.cancelTimers}
      onPointerLeave={ctx.scheduleClose}
      {...props}
    >
      <span>{children}</span>
      {ctx.arrow && <span className="asapn-tooltip-arrow" aria-hidden="true" />}
    </div>
  );
}
