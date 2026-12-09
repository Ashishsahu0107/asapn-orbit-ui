"use client";

import * as React from "react";

export type ToggleGroupType = "single" | "multiple";

export type ToggleGroupVariant =
  | "default"
  | "pill"
  | "segmented"
  | "outlined"
  | "filled"
  | "icon"
  | "vertical";

export type ToggleGroupSize = "sm" | "md" | "lg";

export type ToggleGroupOrientation = "horizontal" | "vertical";

export type ToggleGroupValue = string | string[];

export function getToggleGroupClassName({
  variant = "default",
  size = "md",
  orientation = "horizontal",
  fullWidth = false,
  className,
}: {
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
  orientation?: ToggleGroupOrientation;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return [
    "asapn-tg",
    `asapn-tg-${variant}`,
    `asapn-tg-${size}`,
    orientation === "vertical" || variant === "vertical" ? "asapn-tg-vertical" : "",
    fullWidth ? "asapn-tg-full" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export interface UseToggleGroupOptions {
  type?: ToggleGroupType;
  value?: ToggleGroupValue;
  defaultValue?: ToggleGroupValue;
  onValueChange?: (value: ToggleGroupValue) => void;
  minSelected?: number;
  maxSelected?: number;
  required?: boolean;
  disabled?: boolean;
}

export function normalizeToggleSelection(
  val: ToggleGroupValue | undefined,
  type: ToggleGroupType,
): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return type === "single" ? val.slice(0, 1) : val;
  return val === "" ? [] : [val];
}

export function useToggleGroup({
  type = "single",
  value,
  defaultValue,
  onValueChange,
  minSelected,
  maxSelected,
  required = false,
  disabled = false,
}: UseToggleGroupOptions = {}) {
  const isControlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState<string[]>(() =>
    normalizeToggleSelection(defaultValue, type),
  );
  const selected = isControlled ? normalizeToggleSelection(value, type) : uncontrolled;
  const effectiveMin = minSelected ?? (required ? 1 : 0);

  const isSelected = React.useCallback(
    (itemValue: string) => selected.includes(itemValue),
    [selected],
  );

  const toggleItem = React.useCallback(
    (itemValue: string) => {
      if (disabled) return;
      const exists = selected.includes(itemValue);

      if (type === "single") {
        if (exists) {
          if (effectiveMin >= 1) return;
          const next: string[] = [];
          if (!isControlled) setUncontrolled(next);
          onValueChange?.("");
        } else {
          const next = [itemValue];
          if (!isControlled) setUncontrolled(next);
          onValueChange?.(itemValue);
        }
        return;
      }

      if (exists) {
        if (selected.length <= effectiveMin) return;
        const next = selected.filter((v) => v !== itemValue);
        if (!isControlled) setUncontrolled(next);
        onValueChange?.(next);
      } else {
        if (maxSelected !== undefined && selected.length >= maxSelected) return;
        const next = [...selected, itemValue];
        if (!isControlled) setUncontrolled(next);
        onValueChange?.(next);
      }
    },
    [disabled, selected, type, effectiveMin, isControlled, onValueChange, maxSelected],
  );

  return { selected, isSelected, toggleItem };
}

interface ToggleGroupContextValue {
  type: ToggleGroupType;
  disabled: boolean;
  rovingFocus: boolean;
  isSelected: (value: string) => boolean;
  toggleItem: (value: string) => void;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null);

function useToggleGroupContext(): ToggleGroupContextValue {
  const ctx = React.useContext(ToggleGroupContext);
  if (!ctx) throw new Error("ToggleGroupItem must be used within <ToggleGroup>.");
  return ctx;
}

export interface ToggleGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: ToggleGroupType;
  value?: ToggleGroupValue;
  defaultValue?: ToggleGroupValue;
  onValueChange?: (value: ToggleGroupValue) => void;
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
  orientation?: ToggleGroupOrientation;
  disabled?: boolean;
  rovingFocus?: boolean;
  minSelected?: number;
  maxSelected?: number;
  required?: boolean;
  fullWidth?: boolean;
  label?: React.ReactNode;
  ariaLabel?: string;
}

export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  function ToggleGroup(
    {
      type = "single",
      value,
      defaultValue,
      onValueChange,
      variant = "default",
      size = "md",
      orientation = "horizontal",
      disabled = false,
      rovingFocus = true,
      minSelected,
      maxSelected,
      required = false,
      fullWidth = false,
      label,
      ariaLabel,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const group = useToggleGroup({
      type,
      value,
      defaultValue,
      onValueChange,
      minSelected,
      maxSelected,
      required,
      disabled,
    });

    const labelId = React.useId();
    const resolvedOrientation: ToggleGroupOrientation =
      variant === "vertical" ? "vertical" : orientation;

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!rovingFocus) return;
      const items = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
          ".asapn-tg-item:not(:disabled)",
        ),
      );
      if (items.length === 0) return;
      const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
      let nextIdx = -1;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIdx = currentIdx < items.length - 1 ? currentIdx + 1 : 0;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIdx = currentIdx > 0 ? currentIdx - 1 : items.length - 1;
      } else if (event.key === "Home") {
        nextIdx = 0;
      } else if (event.key === "End") {
        nextIdx = items.length - 1;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        items[nextIdx]?.focus();
      }
    };

    const ctxValue = React.useMemo<ToggleGroupContextValue>(
      () => ({
        type,
        disabled,
        rovingFocus,
        isSelected: group.isSelected,
        toggleItem: group.toggleItem,
      }),
      [type, disabled, rovingFocus, group.isSelected, group.toggleItem],
    );

    return (
      <ToggleGroupContext.Provider value={ctxValue}>
        <div
          className={["asapn-tg-wrap", fullWidth ? "asapn-tg-wrap-full" : ""]
            .filter(Boolean)
            .join(" ")}
        >
          {label ? (
            <span id={labelId} className="asapn-tg-label">
              {label}
            </span>
          ) : null}
          <div
            ref={ref}
            role={type === "single" ? "radiogroup" : "group"}
            aria-orientation={resolvedOrientation}
            aria-disabled={disabled || undefined}
            aria-required={required || undefined}
            aria-label={rest["aria-label"] ?? ariaLabel}
            aria-labelledby={label ? labelId : undefined}
            className={getToggleGroupClassName({
              variant,
              size,
              orientation: resolvedOrientation,
              fullWidth,
              className,
            })}
            onKeyDown={handleKeyDown}
            {...rest}
          >
            {children}
          </div>
        </div>
      </ToggleGroupContext.Provider>
    );
  },
);

export interface ToggleGroupItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  icon?: React.ReactNode;
  description?: React.ReactNode;
}

export const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem(
    { value, icon, description, disabled = false, className, children, onClick, ...rest },
    ref,
  ) {
    const ctx = useToggleGroupContext();
    const selected = ctx.isSelected(value);
    const isDisabled = disabled || ctx.disabled;

    return (
      <button
        ref={ref}
        type="button"
        role={ctx.type === "single" ? "radio" : undefined}
        aria-checked={ctx.type === "single" ? selected : undefined}
        aria-pressed={ctx.type === "multiple" ? selected : undefined}
        aria-disabled={isDisabled || undefined}
        disabled={isDisabled}
        data-state={selected ? "on" : "off"}
        className={["asapn-tg-item", className ?? ""].filter(Boolean).join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.toggleItem(value);
          }
        }}
        {...rest}
      >
        {icon ? <span className="asapn-tg-item-icon">{icon}</span> : null}
        {description ? (
          <span className="asapn-tg-item-content">
            <span>{children}</span>
            <span className="asapn-tg-item-desc">{description}</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  },
);
