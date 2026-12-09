"use client";

import * as React from "react";

export type ChoiceCardVariant =
  | "default"
  | "outlined"
  | "filled"
  | "elevated"
  | "minimal"
  | "icon"
  | "image"
  | "horizontal"
  | "vertical";

export type ChoiceCardSize = "sm" | "md" | "lg";
export type ChoiceCardOrientation = "horizontal" | "vertical";
export type ChoiceCardMode = "single" | "multiple";

export interface ChoiceCardOption {
  value: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  image?: string;
  badge?: string;
  metadata?: string;
  price?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function getChoiceCardClassName({
  variant = "default",
  size = "md",
  className,
}: {
  variant?: ChoiceCardVariant;
  size?: ChoiceCardSize;
  className?: string;
} = {}): string {
  return [
    "asapn-cc-card",
    `asapn-cc-variant-${variant}`,
    `asapn-cc-${size}`,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function normalizeChoiceCardValue(
  val: string | string[] | undefined,
  mode: ChoiceCardMode,
): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return mode === "single" ? val.slice(0, 1) : val;
  return val === "" ? [] : [val];
}

export function applyChoiceSelection(
  current: string[],
  itemValue: string,
  mode: ChoiceCardMode,
  options: {
    minSelected?: number;
    maxSelected?: number;
    required?: boolean;
  } = {},
): { next: string[]; changed: boolean } {
  const { minSelected, maxSelected, required = false } = options;
  const effectiveMin = minSelected ?? (required ? 1 : 0);
  const exists = current.includes(itemValue);

  if (mode === "single") {
    if (exists) {
      return { next: current, changed: false };
    }
    return { next: [itemValue], changed: true };
  }

  if (exists) {
    if (current.length - 1 < effectiveMin) {
      return { next: current, changed: false };
    }
    return { next: current.filter((v) => v !== itemValue), changed: true };
  }

  if (maxSelected !== undefined && current.length >= maxSelected) {
    return { next: current, changed: false };
  }

  return { next: [...current, itemValue], changed: true };
}

export interface UseChoiceCardsOptions {
  mode?: ChoiceCardMode;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  minSelected?: number;
  maxSelected?: number;
  required?: boolean;
  disabled?: boolean;
}

export function useChoiceCards({
  mode = "single",
  value,
  defaultValue,
  onValueChange,
  minSelected,
  maxSelected,
  required = false,
  disabled = false,
}: UseChoiceCardsOptions = {}) {
  const isControlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState<string[]>(() =>
    normalizeChoiceCardValue(defaultValue, mode),
  );
  const selected = isControlled ? normalizeChoiceCardValue(value, mode) : uncontrolled;

  const isSelected = React.useCallback(
    (itemValue: string) => selected.includes(itemValue),
    [selected],
  );

  const toggleValue = React.useCallback(
    (itemValue: string) => {
      if (disabled) return;
      const { next, changed } = applyChoiceSelection(selected, itemValue, mode, {
        minSelected,
        maxSelected,
        required,
      });
      if (!changed) return;
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(mode === "single" ? (next[0] ?? "") : next);
    },
    [disabled, selected, mode, minSelected, maxSelected, required, isControlled, onValueChange],
  );

  return {
    mode,
    selected,
    isSelected,
    toggleValue,
    disabled,
    required,
    minSelected,
    maxSelected,
  };
}

interface ChoiceCardsContextValue {
  mode: ChoiceCardMode;
  name: string;
  variant: ChoiceCardVariant;
  size: ChoiceCardSize;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  isSelected: (value: string) => boolean;
  toggleValue: (value: string) => void;
}

const ChoiceCardsContext = React.createContext<ChoiceCardsContextValue | null>(null);

export interface ChoiceCardIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  selected?: boolean;
  mode?: ChoiceCardMode;
}

export const ChoiceCardIndicator = React.forwardRef<HTMLSpanElement, ChoiceCardIndicatorProps>(
  ({ selected = false, mode = "single", className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        aria-hidden="true"
        className={[
          "asapn-cc-indicator",
          mode === "single" ? "asapn-cc-indicator-radio" : "asapn-cc-indicator-checkbox",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {children ??
          (selected ? (
            mode === "single" ? (
              <span className="asapn-cc-indicator-dot" />
            ) : (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M2.5 6.2L5 8.7L9.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )
          ) : null)}
      </span>
    );
  },
);
ChoiceCardIndicator.displayName = "ChoiceCardIndicator";

export const ChoiceCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={["asapn-cc-content", className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
ChoiceCardContent.displayName = "ChoiceCardContent";

export const ChoiceCardTitle = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    className={["asapn-cc-title", className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
ChoiceCardTitle.displayName = "ChoiceCardTitle";

export const ChoiceCardDescription = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    className={["asapn-cc-description", className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
ChoiceCardDescription.displayName = "ChoiceCardDescription";

export const ChoiceCardBadge = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    className={["asapn-cc-badge", className ?? ""].filter(Boolean).join(" ")}
    {...props}
  />
));
ChoiceCardBadge.displayName = "ChoiceCardBadge";

export interface ChoiceCardProps
  extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, "title" | "onChange"> {
  value: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  image?: string;
  imageAlt?: string;
  badge?: React.ReactNode;
  metadata?: React.ReactNode;
  price?: React.ReactNode;
  disabled?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  variant?: ChoiceCardVariant;
  size?: ChoiceCardSize;
  mode?: ChoiceCardMode;
  name?: string;
  required?: boolean;
  invalid?: boolean;
  hideIndicator?: boolean;
  indicator?: React.ReactNode;
  ariaLabel?: string;
}

export const ChoiceCard = React.forwardRef<HTMLLabelElement, ChoiceCardProps>(
  (
    {
      value,
      title,
      description,
      icon,
      image,
      imageAlt,
      badge,
      metadata,
      price,
      disabled: itemDisabled = false,
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      variant: itemVariant,
      size: itemSize,
      mode: itemMode,
      name: itemName,
      required: itemRequired,
      invalid: itemInvalid,
      hideIndicator = false,
      indicator,
      ariaLabel,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const ctx = React.useContext(ChoiceCardsContext);
    const [uncontrolledChecked, setUncontrolledChecked] = React.useState(defaultChecked);

    const mode = itemMode ?? ctx?.mode ?? "multiple";
    const variant = itemVariant ?? ctx?.variant ?? "default";
    const size = itemSize ?? ctx?.size ?? "md";
    const isDisabled = Boolean(ctx?.disabled || itemDisabled);
    const isRequired = Boolean(ctx?.required || itemRequired);
    const isInvalid = Boolean(ctx?.invalid || itemInvalid);
    const inputName = itemName ?? ctx?.name;

    const isSelected = ctx
      ? ctx.isSelected(value)
      : controlledChecked !== undefined
        ? controlledChecked
        : uncontrolledChecked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isDisabled) return;
      if (ctx) {
        ctx.toggleValue(value);
      } else {
        if (controlledChecked === undefined) {
          setUncontrolledChecked(e.target.checked);
        }
        onCheckedChange?.(e.target.checked);
      }
    };

    const effectiveAriaLabel =
      ariaLabel ?? (typeof title === "string" ? title : undefined);

    return (
      <label
        ref={ref}
        className={getChoiceCardClassName({ variant, size, className })}
        data-selected={isSelected ? "true" : "false"}
        data-disabled={isDisabled ? "true" : "false"}
        data-invalid={isInvalid ? "true" : undefined}
        {...props}
      >
        <input
          type={mode === "single" ? "radio" : "checkbox"}
          className="asapn-cc-input"
          name={inputName}
          value={value}
          checked={isSelected}
          disabled={isDisabled}
          required={isRequired}
          aria-label={effectiveAriaLabel}
          aria-invalid={isInvalid || undefined}
          onChange={handleChange}
        />

        {!hideIndicator && variant !== "image" ? (
          indicator ?? <ChoiceCardIndicator selected={isSelected} mode={mode} />
        ) : null}

        {image ? (
          <div className="asapn-cc-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={imageAlt ?? (typeof title === "string" ? title : "")} />
          </div>
        ) : null}

        {icon ? (
          <span className="asapn-cc-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}

        <ChoiceCardContent>
          {(title || badge || price) ? (
            <div className="asapn-cc-top-row">
              <div className="asapn-cc-title-row">
                {title ? <ChoiceCardTitle>{title}</ChoiceCardTitle> : null}
                {badge ? <ChoiceCardBadge>{badge}</ChoiceCardBadge> : null}
              </div>
              {price ? <span className="asapn-cc-price">{price}</span> : null}
            </div>
          ) : null}

          {description ? <ChoiceCardDescription>{description}</ChoiceCardDescription> : null}
          {metadata ? <span className="asapn-cc-meta">{metadata}</span> : null}
          {children}
        </ChoiceCardContent>

        {!hideIndicator && variant === "image" ? (
          <div className="asapn-cc-top-row">
            <span className="asapn-cc-meta">{isSelected ? "Selected" : "Select"}</span>
            {indicator ?? <ChoiceCardIndicator selected={isSelected} mode={mode} />}
          </div>
        ) : null}
      </label>
    );
  },
);
ChoiceCard.displayName = "ChoiceCard";

export interface RadioCardProps extends Omit<ChoiceCardProps, "mode"> {}

export const RadioCard = React.forwardRef<HTMLLabelElement, RadioCardProps>((props, ref) => (
  <ChoiceCard ref={ref} mode="single" {...props} />
));
RadioCard.displayName = "RadioCard";

export interface RadioCardGroupProps
  extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options?: ChoiceCardOption[];
  variant?: ChoiceCardVariant;
  size?: ChoiceCardSize;
  orientation?: ChoiceCardOrientation;
  columns?: number;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  helperText?: React.ReactNode;
}

export const RadioCardGroup = React.forwardRef<HTMLFieldSetElement, RadioCardGroupProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      options,
      variant = "default",
      size = "md",
      orientation = "horizontal",
      columns = 1,
      required = false,
      disabled = false,
      name,
      label,
      description,
      error,
      helperText,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const groupName = name ?? `asapn-radio-card-${generatedId}`;
    const messageId = `asapn-cc-msg-${generatedId}`;
    const hasError = Boolean(error);

    const state = useChoiceCards({
      mode: "single",
      value,
      defaultValue,
      onValueChange: onValueChange
        ? (next) => onValueChange(typeof next === "string" ? next : (next[0] ?? ""))
        : undefined,
      required,
      disabled,
    });

    const ctxValue: ChoiceCardsContextValue = React.useMemo(
      () => ({
        mode: "single",
        name: groupName,
        variant,
        size,
        disabled,
        required,
        invalid: hasError,
        isSelected: state.isSelected,
        toggleValue: state.toggleValue,
      }),
      [groupName, variant, size, disabled, required, hasError, state.isSelected, state.toggleValue],
    );

    return (
      <ChoiceCardsContext.Provider value={ctxValue}>
        <fieldset
          ref={ref}
          className={["asapn-cc-group", className ?? ""].filter(Boolean).join(" ")}
          data-invalid={hasError ? "true" : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          {...props}
        >
          {(label || description) ? (
            <div className="asapn-cc-group-header">
              {label ? <legend className="asapn-cc-group-label">{label}</legend> : null}
              {description ? (
                <p className="asapn-cc-group-description">{description}</p>
              ) : null}
            </div>
          ) : null}

          <div
            role="radiogroup"
            aria-orientation={orientation}
            aria-required={required || undefined}
            aria-invalid={hasError || undefined}
            className={[
              "asapn-cc-grid",
              orientation === "vertical" ? "asapn-cc-orientation-vertical" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{ "--asapn-cc-cols": String(Math.max(1, columns)) } as React.CSSProperties}
          >
            {options
              ? options.map((opt) => (
                  <RadioCard
                    key={opt.value}
                    value={opt.value}
                    title={opt.title}
                    description={opt.description}
                    icon={opt.icon}
                    image={opt.image}
                    badge={opt.badge}
                    metadata={opt.metadata}
                    price={opt.price}
                    disabled={opt.disabled}
                    ariaLabel={opt.ariaLabel}
                  />
                ))
              : children}
          </div>

          {error ? (
            <p id={messageId} className="asapn-cc-error" role="alert">
              {error}
            </p>
          ) : helperText ? (
            <p id={messageId} className="asapn-cc-helper">
              {helperText}
            </p>
          ) : null}
        </fieldset>
      </ChoiceCardsContext.Provider>
    );
  },
);
RadioCardGroup.displayName = "RadioCardGroup";

export interface ChoiceCardGroupProps
  extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange"> {
  mode?: ChoiceCardMode;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  options?: ChoiceCardOption[];
  variant?: ChoiceCardVariant;
  size?: ChoiceCardSize;
  orientation?: ChoiceCardOrientation;
  columns?: number;
  minSelected?: number;
  maxSelected?: number;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  helperText?: React.ReactNode;
}

export const ChoiceCardGroup = React.forwardRef<HTMLFieldSetElement, ChoiceCardGroupProps>(
  (
    {
      mode = "multiple",
      value,
      defaultValue,
      onValueChange,
      options,
      variant = "default",
      size = "md",
      orientation = "horizontal",
      columns = 1,
      minSelected,
      maxSelected,
      required = false,
      disabled = false,
      name,
      label,
      description,
      error,
      helperText,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const groupName = name ?? `asapn-choice-card-${generatedId}`;
    const messageId = `asapn-cc-msg-${generatedId}`;
    const hasError = Boolean(error);

    const state = useChoiceCards({
      mode,
      value,
      defaultValue,
      onValueChange: onValueChange
        ? (next) => onValueChange(Array.isArray(next) ? next : next ? [next] : [])
        : undefined,
      minSelected,
      maxSelected,
      required,
      disabled,
    });

    const ctxValue: ChoiceCardsContextValue = React.useMemo(
      () => ({
        mode,
        name: groupName,
        variant,
        size,
        disabled,
        required,
        invalid: hasError,
        isSelected: state.isSelected,
        toggleValue: state.toggleValue,
      }),
      [mode, groupName, variant, size, disabled, required, hasError, state.isSelected, state.toggleValue],
    );

    return (
      <ChoiceCardsContext.Provider value={ctxValue}>
        <fieldset
          ref={ref}
          className={["asapn-cc-group", className ?? ""].filter(Boolean).join(" ")}
          data-invalid={hasError ? "true" : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          {...props}
        >
          {(label || description) ? (
            <div className="asapn-cc-group-header">
              {label ? <legend className="asapn-cc-group-label">{label}</legend> : null}
              {description ? (
                <p className="asapn-cc-group-description">{description}</p>
              ) : null}
            </div>
          ) : null}

          <div
            role={mode === "single" ? "radiogroup" : "group"}
            aria-orientation={orientation}
            aria-required={required || undefined}
            aria-invalid={hasError || undefined}
            className={[
              "asapn-cc-grid",
              orientation === "vertical" ? "asapn-cc-orientation-vertical" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{ "--asapn-cc-cols": String(Math.max(1, columns)) } as React.CSSProperties}
          >
            {options
              ? options.map((opt) => (
                  <ChoiceCard
                    key={opt.value}
                    value={opt.value}
                    title={opt.title}
                    description={opt.description}
                    icon={opt.icon}
                    image={opt.image}
                    badge={opt.badge}
                    metadata={opt.metadata}
                    price={opt.price}
                    disabled={opt.disabled}
                    ariaLabel={opt.ariaLabel}
                  />
                ))
              : children}
          </div>

          {error ? (
            <p id={messageId} className="asapn-cc-error" role="alert">
              {error}
            </p>
          ) : helperText ? (
            <p id={messageId} className="asapn-cc-helper">
              {helperText}
            </p>
          ) : null}
        </fieldset>
      </ChoiceCardsContext.Provider>
    );
  },
);
ChoiceCardGroup.displayName = "ChoiceCardGroup";
