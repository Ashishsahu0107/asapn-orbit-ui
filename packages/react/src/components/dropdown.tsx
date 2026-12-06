"use client";

import * as React from "react";

export type DropdownSize = "sm" | "md" | "lg";

export type DropdownPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface UseDropdownReturn {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}

export function useDropdown(initialOpen = false): UseDropdownReturn {
  const [open, setOpen] = React.useState(initialOpen);
  const onOpen = React.useCallback(() => setOpen(true), []);
  const onClose = React.useCallback(() => setOpen(false), []);
  const onToggle = React.useCallback(() => setOpen((prev) => !prev), []);
  return { open, setOpen, onOpen, onClose, onToggle };
}

export interface DropdownMenuProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred dropdown placement relative to the trigger. */
  placement?: DropdownPlacement;
  /** Size preset for menu items and width. */
  size?: DropdownSize;
  /** Enables entrance animation. */
  animated?: boolean;
  /** Closes the menu automatically when an item is selected. */
  closeOnSelect?: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface DropdownTriggerProps {
  /** Clones the child element as the trigger instead of wrapping in a button. */
  asChild?: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface DropdownContentProps extends React.HTMLAttributes<HTMLDivElement> {
  placement?: DropdownPlacement;
  size?: DropdownSize;
  animated?: boolean;
}

export interface DropdownItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> {
  /** Marks the item as currently active/selected. */
  active?: boolean;
  /** Styles the item as a destructive action. */
  destructive?: boolean;
  /** Optional leading icon. */
  leftIcon?: React.ReactNode;
  /** Optional trailing icon or shortcut label. */
  rightIcon?: React.ReactNode;
  /** Optional secondary description below the label. */
  description?: React.ReactNode;
  /** Callback fired when the item is activated via click or keyboard. */
  onSelect?: () => void;
}

export interface DropdownGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
}

export interface DropdownSeparatorProps extends React.HTMLAttributes<HTMLHRElement> {}

export interface DropdownSubProps {
  children: React.ReactNode;
}

export interface DropdownSubTriggerProps extends Omit<DropdownItemProps, "onSelect"> {}

export interface DropdownSubContentProps extends React.HTMLAttributes<HTMLDivElement> {}

interface DropdownContextValue {
  open: boolean;
  setOpen: (next: boolean, restoreFocus?: boolean) => void;
  placement: DropdownPlacement;
  size: DropdownSize;
  animated: boolean;
  closeOnSelect: boolean;
  triggerId: string;
  menuId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null);

interface SubmenuContextValue {
  subOpen: boolean;
  setSubOpen: React.Dispatch<React.SetStateAction<boolean>>;
  subTriggerRef: React.RefObject<HTMLButtonElement | null>;
  subMenuId: string;
}

const SubmenuContext = React.createContext<SubmenuContextValue | null>(null);

export interface DropdownContentClassOptions {
  placement?: DropdownPlacement;
  size?: DropdownSize;
  animated?: boolean;
  className?: string;
}

export function getDropdownContentClassName({
  placement = "bottom-start",
  size = "md",
  animated = true,
  className,
}: DropdownContentClassOptions = {}): string {
  const classes = [
    "asapn-dropdown-content",
    `asapn-dropdown-${placement}`,
    `asapn-dropdown-${size}`,
  ];
  if (animated) classes.push("asapn-dropdown-animated");
  if (className) classes.push(className);
  return classes.join(" ");
}

export interface DropdownItemClassOptions {
  active?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  className?: string;
}

export function getDropdownItemClassName({
  active = false,
  destructive = false,
  disabled = false,
  className,
}: DropdownItemClassOptions = {}): string {
  const classes = ["asapn-dropdown-item"];
  if (active) classes.push("asapn-dropdown-item-active");
  if (destructive) classes.push("asapn-dropdown-item-destructive");
  if (disabled) classes.push("asapn-dropdown-item-disabled");
  if (className) classes.push(className);
  return classes.join(" ");
}

function ChevronRightIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function DropdownMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  size = "md",
  animated = true,
  closeOnSelect = true,
  className,
  children,
}: DropdownMenuProps) {
  const baseId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);

  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = isControlled ? open : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean, restoreFocus = false) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
      if (!next && restoreFocus) {
        triggerRef.current?.focus();
      }
    },
    [isControlled, onOpenChange],
  );

  React.useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false, false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false, true);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, setOpen]);

  const contextValue = React.useMemo<DropdownContextValue>(
    () => ({
      open: isOpen,
      setOpen,
      placement,
      size,
      animated,
      closeOnSelect,
      triggerId: `${baseId}-trigger`,
      menuId: `${baseId}-menu`,
      triggerRef,
    }),
    [isOpen, setOpen, placement, size, animated, closeOnSelect, baseId],
  );

  return (
    <DropdownContext.Provider value={contextValue}>
      <div
        ref={rootRef}
        className={className ? `asapn-dropdown ${className}` : "asapn-dropdown"}
      >
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownTrigger({
  asChild = false,
  className,
  children,
}: DropdownTriggerProps) {
  const ctx = React.useContext(DropdownContext);
  if (!ctx) throw new Error("DropdownTrigger must be used inside DropdownMenu");

  const handleClick = () => {
    ctx.setOpen(!ctx.open, false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!ctx.open) {
        ctx.setOpen(true, false);
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      ctx.setOpen(!ctx.open, false);
    }
  };

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>;
    return React.cloneElement(child, {
      id: ctx.triggerId,
      ref: (node: HTMLElement | null) => {
        ctx.triggerRef.current = node;
      },
      "aria-haspopup": "menu",
      "aria-expanded": ctx.open,
      "aria-controls": ctx.menuId,
      onClick: (event: React.MouseEvent) => {
        const origOnClick = child.props.onClick as ((e: React.MouseEvent) => void) | undefined;
        origOnClick?.(event);
        handleClick();
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        const origOnKeyDown = child.props.onKeyDown as
          | ((e: React.KeyboardEvent) => void)
          | undefined;
        origOnKeyDown?.(event);
        handleKeyDown(event);
      },
    });
  }

  return (
    <button
      ref={(node) => {
        ctx.triggerRef.current = node;
      }}
      id={ctx.triggerId}
      type="button"
      className={className ? `asapn-btn asapn-btn-secondary asapn-btn-md ${className}` : "asapn-btn asapn-btn-secondary asapn-btn-md"}
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.menuId}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
}

export function DropdownContent({
  placement,
  size,
  animated,
  className,
  children,
  onKeyDown,
  ...props
}: DropdownContentProps) {
  const ctx = React.useContext(DropdownContext);
  if (!ctx) throw new Error("DropdownContent must be used inside DropdownMenu");

  const contentRef = React.useRef<HTMLDivElement>(null);
  const preferredPlacement = placement ?? ctx.placement;
  const [resolvedPlacement, setResolvedPlacement] =
    React.useState<DropdownPlacement>(preferredPlacement);

  React.useEffect(() => {
    setResolvedPlacement(preferredPlacement);
  }, [preferredPlacement]);

  React.useEffect(() => {
    if (!ctx.open || !contentRef.current) return;

    const el = contentRef.current;
    const rect = el.getBoundingClientRect();
    let next = preferredPlacement;

    if (rect.right > window.innerWidth - 8 && next.endsWith("start")) {
      next = next.replace("start", "end") as DropdownPlacement;
    } else if (rect.left < 8 && next.endsWith("end")) {
      next = next.replace("end", "start") as DropdownPlacement;
    }

    if (rect.bottom > window.innerHeight - 8 && next.startsWith("bottom")) {
      next = next.replace("bottom", "top") as DropdownPlacement;
    } else if (rect.top < 8 && next.startsWith("top")) {
      next = next.replace("top", "bottom") as DropdownPlacement;
    }

    if (next !== resolvedPlacement) {
      setResolvedPlacement(next);
    }

    const firstEnabled = el.querySelector<HTMLElement>(
      '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])',
    );
    firstEnabled?.focus();
  }, [ctx.open, preferredPlacement, resolvedPlacement]);

  if (!ctx.open) return null;

  const resolvedSize = size ?? ctx.size;
  const resolvedAnimated = animated ?? ctx.animated;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!contentRef.current) return;

    const items = Array.from(
      contentRef.current.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])',
      ),
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Tab") {
      ctx.setOpen(false, false);
    }
  };

  return (
    <div
      ref={contentRef}
      id={ctx.menuId}
      role="menu"
      aria-labelledby={ctx.triggerId}
      data-placement={resolvedPlacement}
      data-size={resolvedSize}
      className={getDropdownContentClassName({
        placement: resolvedPlacement,
        size: resolvedSize,
        animated: resolvedAnimated,
        className,
      })}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownItem({
  active = false,
  destructive = false,
  disabled = false,
  leftIcon,
  rightIcon,
  description,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: DropdownItemProps) {
  const ctx = React.useContext(DropdownContext);

  const handleActivate = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    onSelect?.();
    if (ctx?.closeOnSelect) {
      ctx.setOpen(false, true);
    }
  };

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      aria-disabled={disabled || undefined}
      data-active={active ? "true" : undefined}
      data-destructive={destructive ? "true" : undefined}
      className={getDropdownItemClassName({
        active,
        destructive,
        disabled,
        className,
      })}
      onClick={handleActivate}
      {...props}
    >
      <span className="asapn-dropdown-item-main">
        {leftIcon && (
          <span className="asapn-dropdown-item-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <span className="asapn-dropdown-item-text">
          <span>{children}</span>
          {description && <span className="asapn-dropdown-item-desc">{description}</span>}
        </span>
      </span>
      {rightIcon && (
        <span className="asapn-dropdown-item-trailing" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
}

export function DropdownGroup({ label, className, children, ...props }: DropdownGroupProps) {
  const labelId = React.useId();
  return (
    <div
      role="group"
      aria-labelledby={label ? labelId : undefined}
      className={className}
      {...props}
    >
      {label && (
        <div id={labelId} className="asapn-dropdown-group-label">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

export function DropdownSeparator({ className, ...props }: DropdownSeparatorProps) {
  return (
    <hr
      role="separator"
      className={className ? `asapn-dropdown-separator ${className}` : "asapn-dropdown-separator"}
      {...props}
    />
  );
}

export function DropdownSub({ children }: DropdownSubProps) {
  const [subOpen, setSubOpen] = React.useState(false);
  const subTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const subMenuId = React.useId();

  const value = React.useMemo<SubmenuContextValue>(
    () => ({ subOpen, setSubOpen, subTriggerRef, subMenuId }),
    [subOpen, subMenuId],
  );

  return (
    <SubmenuContext.Provider value={value}>
      <div
        className="asapn-dropdown-submenu"
        onMouseEnter={() => setSubOpen(true)}
        onMouseLeave={() => setSubOpen(false)}
      >
        {children}
      </div>
    </SubmenuContext.Provider>
  );
}

export function DropdownSubTrigger({
  active = false,
  disabled = false,
  leftIcon,
  description,
  className,
  children,
  ...props
}: DropdownSubTriggerProps) {
  const sub = React.useContext(SubmenuContext);
  if (!sub) throw new Error("DropdownSubTrigger must be used inside DropdownSub");

  return (
    <button
      ref={sub.subTriggerRef}
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={sub.subOpen}
      aria-controls={sub.subMenuId}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      className={getDropdownItemClassName({
        active: active || sub.subOpen,
        disabled,
        className,
      })}
      onClick={(event) => {
        event.stopPropagation();
        if (!disabled) sub.setSubOpen((prev) => !prev);
      }}
      onKeyDown={(event) => {
        if (disabled) return;
        if (event.key === "ArrowRight" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          sub.setSubOpen(true);
        }
      }}
      {...props}
    >
      <span className="asapn-dropdown-item-main">
        {leftIcon && (
          <span className="asapn-dropdown-item-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <span className="asapn-dropdown-item-text">
          <span>{children}</span>
          {description && <span className="asapn-dropdown-item-desc">{description}</span>}
        </span>
      </span>
      <span className="asapn-dropdown-item-trailing" aria-hidden="true">
        <ChevronRightIcon />
      </span>
    </button>
  );
}

export function DropdownSubContent({
  className,
  children,
  ...props
}: DropdownSubContentProps) {
  const ctx = React.useContext(DropdownContext);
  const sub = React.useContext(SubmenuContext);
  if (!sub) throw new Error("DropdownSubContent must be used inside DropdownSub");

  if (!sub.subOpen) return null;

  return (
    <div
      id={sub.subMenuId}
      role="menu"
      className={getDropdownContentClassName({
        size: ctx?.size ?? "md",
        animated: ctx?.animated ?? true,
        className: className
          ? `asapn-dropdown-submenu-content ${className}`
          : "asapn-dropdown-submenu-content",
      })}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          sub.setSubOpen(false);
          sub.subTriggerRef.current?.focus();
        }
      }}
      {...props}
    >
      {children}
    </div>
  );
}
