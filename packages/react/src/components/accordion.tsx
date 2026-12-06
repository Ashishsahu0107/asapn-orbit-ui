"use client";

import * as React from "react";

export type AccordionType = "single" | "multiple";

export type AccordionVariant = "default" | "bordered" | "separated" | "filled" | "minimal";

export type AccordionSize = "sm" | "md" | "lg";

export interface UseAccordionOptions {
  type?: AccordionType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  collapsible?: boolean;
}

export interface UseAccordionReturn {
  expandedValues: string[];
  isExpanded: (itemValue: string) => boolean;
  toggleItem: (itemValue: string) => void;
  expandItem: (itemValue: string) => void;
  collapseItem: (itemValue: string) => void;
}

function normalizeValues(val: string | string[] | undefined): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return val;
  return val === "" ? [] : [val];
}

export function useAccordion({
  type = "single",
  value,
  defaultValue,
  onValueChange,
  collapsible = true,
}: UseAccordionOptions = {}): UseAccordionReturn {
  const isControlled = value !== undefined;
  const [uncontrolledValues, setUncontrolledValues] = React.useState<string[]>(() =>
    normalizeValues(defaultValue),
  );
  const expandedValues = isControlled ? normalizeValues(value) : uncontrolledValues;

  const commit = React.useCallback(
    (next: string[]) => {
      if (!isControlled) {
        setUncontrolledValues(next);
      }
      onValueChange?.(type === "single" ? (next[0] ?? "") : next);
    },
    [isControlled, onValueChange, type],
  );

  const isExpanded = React.useCallback(
    (itemValue: string) => expandedValues.includes(itemValue),
    [expandedValues],
  );

  const expandItem = React.useCallback(
    (itemValue: string) => {
      if (expandedValues.includes(itemValue)) return;
      commit(type === "single" ? [itemValue] : [...expandedValues, itemValue]);
    },
    [expandedValues, commit, type],
  );

  const collapseItem = React.useCallback(
    (itemValue: string) => {
      if (!expandedValues.includes(itemValue)) return;
      if (type === "single" && !collapsible) return;
      commit(expandedValues.filter((v) => v !== itemValue));
    },
    [expandedValues, commit, type, collapsible],
  );

  const toggleItem = React.useCallback(
    (itemValue: string) => {
      if (expandedValues.includes(itemValue)) {
        collapseItem(itemValue);
      } else {
        expandItem(itemValue);
      }
    },
    [expandedValues, collapseItem, expandItem],
  );

  return { expandedValues, isExpanded, toggleItem, expandItem, collapseItem };
}

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Single-item or multiple-item expansion mode. */
  type?: AccordionType;
  /** Controlled expanded item value(s). */
  value?: string | string[];
  /** Initial uncontrolled expanded item value(s). */
  defaultValue?: string | string[];
  /** Callback fired when expanded item(s) change. */
  onValueChange?: (value: string | string[]) => void;
  /** Allows collapsing the active item in single mode. */
  collapsible?: boolean;
  /** Visual variant of the accordion. */
  variant?: AccordionVariant;
  /** Size preset for triggers and padding. */
  size?: AccordionSize;
  /** Disables all items inside the accordion. */
  disabled?: boolean;
  /** Defers rendering collapsed content until first expanded. */
  lazy?: boolean;
  /** Unmounts collapsed content when closed. */
  unmountOnExit?: boolean;
}

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Unique identifier for this accordion item. */
  value: string;
  /** Disables this individual item. */
  disabled?: boolean;
}

export interface AccordionTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Optional leading icon. */
  leftIcon?: React.ReactNode;
  /** Optional trailing element before the expand indicator. */
  rightIcon?: React.ReactNode;
  /** Custom expand/collapse indicator replacing the default chevron. */
  indicator?: React.ReactNode;
  /** Optional secondary description below the trigger title. */
  description?: React.ReactNode;
}

export interface AccordionContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface AccordionClassOptions {
  variant?: AccordionVariant;
  size?: AccordionSize;
  className?: string;
}

export function getAccordionClassName({
  variant = "default",
  size = "md",
  className,
}: AccordionClassOptions = {}): string {
  const classes = [
    "asapn-accordion",
    `asapn-accordion-${variant}`,
    `asapn-accordion-${size}`,
  ];
  if (className) classes.push(className);
  return classes.join(" ");
}

interface AccordionContextValue {
  isExpanded: (value: string) => boolean;
  toggleItem: (value: string) => void;
  disabled: boolean;
  lazy: boolean;
  unmountOnExit: boolean;
  visitedItems: Set<string>;
  rootRef: React.RefObject<HTMLDivElement | null>;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}

const AccordionItemContext = React.createContext<AccordionItemContextValue | null>(null);

function ChevronDownIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function Accordion({
  type = "single",
  value,
  defaultValue,
  onValueChange,
  collapsible = true,
  variant = "default",
  size = "md",
  disabled = false,
  lazy = false,
  unmountOnExit = false,
  className,
  children,
  ...props
}: AccordionProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const state = useAccordion({
    type,
    value,
    defaultValue,
    onValueChange,
    collapsible,
  });

  const [visitedItems, setVisitedItems] = React.useState<Set<string>>(
    () => new Set(state.expandedValues),
  );

  React.useEffect(() => {
    setVisitedItems((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const v of state.expandedValues) {
        if (!next.has(v)) {
          next.add(v);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [state.expandedValues]);

  const toggleItem = React.useCallback(
    (itemValue: string) => {
      if (disabled) return;
      state.toggleItem(itemValue);
    },
    [disabled, state],
  );

  const contextValue = React.useMemo<AccordionContextValue>(
    () => ({
      isExpanded: state.isExpanded,
      toggleItem,
      disabled,
      lazy,
      unmountOnExit,
      visitedItems,
      rootRef,
    }),
    [state.isExpanded, toggleItem, disabled, lazy, unmountOnExit, visitedItems],
  );

  return (
    <AccordionContext.Provider value={contextValue}>
      <div
        ref={rootRef}
        data-variant={variant}
        data-size={size}
        className={getAccordionClassName({ variant, size, className })}
        {...props}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export function AccordionItem({
  value,
  disabled = false,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const ctx = React.useContext(AccordionContext);
  if (!ctx) throw new Error("AccordionItem must be used inside Accordion");

  const baseId = React.useId();
  const open = ctx.isExpanded(value);
  const resolvedDisabled = ctx.disabled || disabled;

  const itemContext = React.useMemo<AccordionItemContextValue>(
    () => ({
      value,
      open,
      disabled: resolvedDisabled,
      triggerId: `${baseId}-trigger`,
      contentId: `${baseId}-content`,
    }),
    [value, open, resolvedDisabled, baseId],
  );

  return (
    <AccordionItemContext.Provider value={itemContext}>
      <div
        data-state={open ? "open" : "closed"}
        data-disabled={resolvedDisabled ? "true" : undefined}
        className={className ? `asapn-accordion-item ${className}` : "asapn-accordion-item"}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export function AccordionTrigger({
  leftIcon,
  rightIcon,
  indicator,
  description,
  className,
  onClick,
  onKeyDown,
  children,
  ...props
}: AccordionTriggerProps) {
  const acc = React.useContext(AccordionContext);
  const item = React.useContext(AccordionItemContext);
  if (!acc || !item) throw new Error("AccordionTrigger must be used inside AccordionItem");

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (!acc.rootRef.current) return;

    const triggers = Array.from(
      acc.rootRef.current.querySelectorAll<HTMLButtonElement>(
        ".asapn-accordion-trigger:not(:disabled)",
      ),
    );
    if (triggers.length === 0) return;

    const idx = triggers.indexOf(event.currentTarget);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      triggers[(idx + 1) % triggers.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      triggers[(idx - 1 + triggers.length) % triggers.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      triggers[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      triggers[triggers.length - 1]?.focus();
    }
  };

  return (
    <h3 className="asapn-accordion-heading">
      <button
        id={item.triggerId}
        type="button"
        disabled={item.disabled}
        aria-expanded={item.open}
        aria-controls={item.contentId}
        aria-disabled={item.disabled || undefined}
        data-state={item.open ? "open" : "closed"}
        className={
          className ? `asapn-accordion-trigger ${className}` : "asapn-accordion-trigger"
        }
        onClick={(event) => {
          if (item.disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
          acc.toggleItem(item.value);
        }}
        onKeyDown={handleKeyDown}
        {...props}
      >
        <span className="asapn-accordion-trigger-main">
          {leftIcon && (
            <span className="asapn-accordion-icon" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <span className="asapn-accordion-title-wrap">
            <span>{children}</span>
            {description && (
              <span className="asapn-accordion-description">{description}</span>
            )}
          </span>
        </span>
        <span className="asapn-accordion-trailing">
          {rightIcon}
          <span className="asapn-accordion-indicator" aria-hidden="true">
            {indicator ?? <ChevronDownIcon />}
          </span>
        </span>
      </button>
    </h3>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: AccordionContentProps) {
  const acc = React.useContext(AccordionContext);
  const item = React.useContext(AccordionItemContext);
  if (!acc || !item) throw new Error("AccordionContent must be used inside AccordionItem");

  const hasVisited = acc.visitedItems.has(item.value);
  if (acc.unmountOnExit && !item.open) return null;
  if (acc.lazy && !item.open && !hasVisited) return null;

  return (
    <div
      id={item.contentId}
      role="region"
      aria-labelledby={item.triggerId}
      hidden={!item.open}
      data-state={item.open ? "open" : "closed"}
      className={className ? `asapn-accordion-panel ${className}` : "asapn-accordion-panel"}
      {...props}
    >
      <div className="asapn-accordion-panel-inner">
        <div className="asapn-accordion-panel-body">{children}</div>
      </div>
    </div>
  );
}
