"use client";

import * as React from "react";

export type TabsVariant = "underline" | "pill" | "enclosed" | "vertical" | "segmented";

export type TabsSize = "sm" | "md" | "lg";

export type TabsOrientation = "horizontal" | "vertical";

export type TabsAlignment = "start" | "center" | "end";

export type TabsActivationMode = "automatic" | "manual";

export interface UseTabsOptions {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface UseTabsReturn {
  value: string;
  setValue: (next: string) => void;
}

export function useTabs({
  value,
  defaultValue = "",
  onValueChange,
}: UseTabsOptions = {}): UseTabsReturn {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const currentValue = isControlled ? value : uncontrolledValue;

  const setValue = React.useCallback(
    (next: string) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  return { value: currentValue, setValue };
}

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controlled active tab value. */
  value?: string;
  /** Initial uncontrolled active tab value. */
  defaultValue?: string;
  /** Callback fired when active tab changes. */
  onValueChange?: (value: string) => void;
  /** Visual variant of the tab list. */
  variant?: TabsVariant;
  /** Size preset for tab triggers. */
  size?: TabsSize;
  /** Keyboard & layout orientation. */
  orientation?: TabsOrientation;
  /** Alignment of tab triggers inside TabsList. */
  align?: TabsAlignment;
  /** Automatic activates on arrow focus; manual requires Enter/Space. */
  activationMode?: TabsActivationMode;
  /** Stretches tab triggers evenly across TabsList. */
  fullWidth?: boolean;
  /** Disables all tabs in this Tabs instance. */
  disabled?: boolean;
  /** Defers mounting inactive tab panels until first selected. */
  lazy?: boolean;
  /** Unmounts inactive tab panels when deselected. */
  unmountOnExit?: boolean;
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Unique value matching a TabsContent panel. */
  value: string;
  /** Optional leading icon. */
  leftIcon?: React.ReactNode;
  /** Optional trailing badge or counter. */
  badge?: React.ReactNode;
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Value matching a TabsTrigger. */
  value: string;
}

export interface TabsListClassOptions {
  variant?: TabsVariant;
  size?: TabsSize;
  align?: TabsAlignment;
  fullWidth?: boolean;
  className?: string;
}

export function getTabsListClassName({
  variant = "underline",
  size = "md",
  align = "start",
  fullWidth = false,
  className,
}: TabsListClassOptions = {}): string {
  const variantClass =
    variant === "vertical" ? "asapn-tabs-vertical-list" : `asapn-tabs-${variant}`;
  const classes = [
    "asapn-tabs-list",
    variantClass,
    `asapn-tabs-${size}`,
    `asapn-tabs-align-${align}`,
  ];
  if (fullWidth) classes.push("asapn-tabs-full");
  if (className) classes.push(className);
  return classes.join(" ");
}

export function getTabsTriggerClassName(active = false, className?: string): string {
  const classes = ["asapn-tabs-trigger"];
  if (active) classes.push("asapn-tabs-trigger-active");
  if (className) classes.push(className);
  return classes.join(" ");
}

interface TabsContextValue {
  value: string;
  selectTab: (nextValue: string) => void;
  variant: TabsVariant;
  size: TabsSize;
  orientation: TabsOrientation;
  align: TabsAlignment;
  activationMode: TabsActivationMode;
  fullWidth: boolean;
  disabled: boolean;
  lazy: boolean;
  unmountOnExit: boolean;
  visitedTabs: Set<string>;
  baseId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function sanitizeIdPart(val: string): string {
  return val.replace(/[^a-zA-Z0-9_-]/g, "-");
}

export function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  variant = "underline",
  size = "md",
  orientation,
  align = "start",
  activationMode = "automatic",
  fullWidth = false,
  disabled = false,
  lazy = false,
  unmountOnExit = false,
  className,
  children,
  ...props
}: TabsProps) {
  const baseId = React.useId();
  const state = useTabs({ value, defaultValue, onValueChange });
  const resolvedOrientation: TabsOrientation =
    orientation ?? (variant === "vertical" ? "vertical" : "horizontal");

  const [visitedTabs, setVisitedTabs] = React.useState<Set<string>>(() =>
    state.value ? new Set([state.value]) : new Set(),
  );

  React.useEffect(() => {
    if (!state.value) return;
    setVisitedTabs((prev) => {
      if (prev.has(state.value)) return prev;
      const next = new Set(prev);
      next.add(state.value);
      return next;
    });
  }, [state.value]);

  const selectTab = React.useCallback(
    (nextValue: string) => {
      if (disabled) return;
      state.setValue(nextValue);
    },
    [disabled, state],
  );

  const contextValue = React.useMemo<TabsContextValue>(
    () => ({
      value: state.value,
      selectTab,
      variant,
      size,
      orientation: resolvedOrientation,
      align,
      activationMode,
      fullWidth,
      disabled,
      lazy,
      unmountOnExit,
      visitedTabs,
      baseId,
    }),
    [
      state.value,
      selectTab,
      variant,
      size,
      resolvedOrientation,
      align,
      activationMode,
      fullWidth,
      disabled,
      lazy,
      unmountOnExit,
      visitedTabs,
      baseId,
    ],
  );

  const rootClasses = [
    "asapn-tabs",
    resolvedOrientation === "vertical" ? "asapn-tabs-vertical" : null,
    className ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <TabsContext.Provider value={contextValue}>
      <div
        className={rootClasses}
        data-orientation={resolvedOrientation}
        data-variant={variant}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, onKeyDown, children, ...props }: TabsListProps) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("TabsList must be used inside Tabs");

  const listRef = React.useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!listRef.current) return;

    const tabs = Array.from(
      listRef.current.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]:not([disabled]):not([aria-disabled="true"])',
      ),
    );
    if (tabs.length === 0) return;

    const currentIdx = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const isHorizontal = ctx.orientation === "horizontal";

    let nextIdx: number | null = null;
    if ((isHorizontal && event.key === "ArrowRight") || (!isHorizontal && event.key === "ArrowDown")) {
      nextIdx = (currentIdx + 1) % tabs.length;
    } else if ((isHorizontal && event.key === "ArrowLeft") || (!isHorizontal && event.key === "ArrowUp")) {
      nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = tabs.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      const target = tabs[nextIdx];
      target?.focus();
      if (ctx.activationMode === "automatic") {
        const nextVal = target?.dataset.value;
        if (nextVal !== undefined) {
          ctx.selectTab(nextVal);
        }
      }
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation={ctx.orientation}
      className={getTabsListClassName({
        variant: ctx.variant,
        size: ctx.size,
        align: ctx.align,
        fullWidth: ctx.fullWidth,
        className,
      })}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  leftIcon,
  badge,
  disabled = false,
  className,
  onClick,
  onKeyDown,
  children,
  ...props
}: TabsTriggerProps) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("TabsTrigger must be used inside Tabs");

  const isDisabled = ctx.disabled || disabled;
  const isSelected = ctx.value === value;
  const safeVal = sanitizeIdPart(value);
  const tabId = `${ctx.baseId}-tab-${safeVal}`;
  const panelId = `${ctx.baseId}-panel-${safeVal}`;

  return (
    <button
      id={tabId}
      type="button"
      role="tab"
      aria-selected={isSelected}
      aria-controls={panelId}
      aria-disabled={isDisabled || undefined}
      disabled={isDisabled}
      tabIndex={isSelected ? 0 : -1}
      data-value={value}
      data-state={isSelected ? "active" : "inactive"}
      className={getTabsTriggerClassName(isSelected, className)}
      onClick={(event) => {
        if (isDisabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        ctx.selectTab(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!isDisabled && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          ctx.selectTab(value);
        }
      }}
      {...props}
    >
      {leftIcon && (
        <span className="asapn-tabs-icon" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      <span className="asapn-tabs-label">{children}</span>
      {badge !== undefined && badge !== null && badge}
    </button>
  );
}

export function TabsContent({
  value,
  className,
  children,
  ...props
}: TabsContentProps) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("TabsContent must be used inside Tabs");

  const isSelected = ctx.value === value;
  const hasVisited = ctx.visitedTabs.has(value);

  if (ctx.unmountOnExit && !isSelected) {
    return null;
  }
  if (ctx.lazy && !isSelected && !hasVisited) {
    return null;
  }

  const safeVal = sanitizeIdPart(value);
  const tabId = `${ctx.baseId}-tab-${safeVal}`;
  const panelId = `${ctx.baseId}-panel-${safeVal}`;

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      tabIndex={isSelected ? 0 : -1}
      hidden={!isSelected}
      data-state={isSelected ? "active" : "inactive"}
      className={className ? `asapn-tabs-panel ${className}` : "asapn-tabs-panel"}
      {...props}
    >
      {children}
    </div>
  );
}
