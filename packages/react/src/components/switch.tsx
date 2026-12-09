"use client";

import * as React from "react";

export type SwitchSize = "xs" | "sm" | "md" | "lg" | "xl";

export type SwitchLabelPosition = "left" | "right";

export type SwitchVariant =
  | "default"
  | "outline"
  | "filled"
  | "icon"
  | "labeled"
  | "compact"
  | "custom";

export type SwitchColor = "primary" | "secondary" | "success" | "warning" | "danger";

export interface UseSwitchOptions {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
}

export function useSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  readOnly = false,
}: UseSwitchOptions = {}) {
  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = React.useState<boolean>(defaultChecked);
  const isChecked = isControlled ? checked : uncontrolledChecked;

  const setChecked = React.useCallback(
    (next: boolean) => {
      if (disabled || readOnly) return;
      if (next === isChecked) return;
      if (!isControlled) setUncontrolledChecked(next);
      onCheckedChange?.(next);
    },
    [disabled, readOnly, isChecked, isControlled, onCheckedChange],
  );

  const toggle = React.useCallback(() => {
    setChecked(!isChecked);
  }, [setChecked, isChecked]);

  return { isChecked, setChecked, toggle, isControlled };
}

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Size preset of the switch control. */
  size?: SwitchSize;
  /** Visual variant of the switch. */
  variant?: SwitchVariant;
  /** Semantic color of the checked track. */
  color?: SwitchColor;
  /** Label rendered next to the switch. */
  label?: React.ReactNode;
  /** Optional secondary description rendered below the label. */
  description?: React.ReactNode;
  /** Helper text displayed below the switch. */
  helperText?: React.ReactNode;
  /** Error message displayed below the switch (forces invalid/error state). */
  errorMessage?: React.ReactNode;
  /** Controls whether the label appears on the left or right of the switch. */
  labelPosition?: SwitchLabelPosition;
  /** Marks the switch as invalid even without an errorMessage. */
  invalid?: boolean;
  /** Callback fired with boolean checked state when toggled. */
  onCheckedChange?: (checked: boolean) => void;
  /** Disables toggling while keeping focusability. */
  readOnly?: boolean;
  /** Shows a loading indicator and prevents toggling. */
  loading?: boolean;
  /** Icon rendered inside thumb when checked. */
  onIcon?: React.ReactNode;
  /** Icon rendered inside thumb when unchecked. */
  offIcon?: React.ReactNode;
  /** Short label rendered on track when checked (labeled variant). */
  onLabel?: React.ReactNode;
  /** Short label rendered on track when unchecked (labeled variant). */
  offLabel?: React.ReactNode;
  /** Optional hidden form value submitted when unchecked. */
  uncheckedValue?: string;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface SwitchClassOptions {
  size?: SwitchSize;
  variant?: SwitchVariant;
  color?: SwitchColor;
  labelPosition?: SwitchLabelPosition;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
}

export function getSwitchControlClassName({
  size = "md",
  variant,
  color,
}: Pick<SwitchClassOptions, "size" | "variant" | "color"> = {}): string {
  const classes = ["asapn-switch-control", `asapn-switch-${size}`];
  if (variant && variant !== "default" && variant !== "custom") {
    classes.push(`asapn-switch-${variant}`);
  }
  if (color && color !== "primary") {
    classes.push(`asapn-switch-${color}`);
  }
  return classes.join(" ");
}

export function getSwitchLabelClassName({
  labelPosition = "right",
  disabled = false,
  readOnly = false,
  invalid = false,
}: Pick<SwitchClassOptions, "labelPosition" | "disabled" | "readOnly" | "invalid"> = {}): string {
  const classes = ["asapn-switch-label"];
  if (labelPosition === "left") classes.push("asapn-switch-label-left");
  if (disabled) classes.push("asapn-switch-disabled");
  if (readOnly) classes.push("asapn-switch-readonly");
  if (invalid) classes.push("asapn-switch-error");
  return classes.join(" ");
}

export type SwitchThumbProps = React.HTMLAttributes<HTMLSpanElement>;

export const SwitchThumb = React.forwardRef<HTMLSpanElement, SwitchThumbProps>(
  function SwitchThumb({ className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={["asapn-switch-thumb", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

export type SwitchLabelProps = React.HTMLAttributes<HTMLSpanElement>;

export const SwitchLabel = React.forwardRef<HTMLSpanElement, SwitchLabelProps>(
  function SwitchLabel({ className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={["asapn-switch-text", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

export type SwitchDescriptionProps = React.HTMLAttributes<HTMLSpanElement>;

export const SwitchDescription = React.forwardRef<HTMLSpanElement, SwitchDescriptionProps>(
  function SwitchDescription({ className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={["asapn-switch-description", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    id,
    size = "md",
    variant = "default",
    color = "primary",
    label,
    description,
    helperText,
    errorMessage,
    labelPosition = "right",
    invalid = false,
    disabled = false,
    readOnly = false,
    loading = false,
    required = false,
    checked,
    defaultChecked = false,
    onChange,
    onCheckedChange,
    onIcon,
    offIcon,
    onLabel,
    offLabel,
    uncheckedValue,
    name,
    value,
    className,
    wrapperClassName,
    children,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;
  const descriptionId = `${switchId}-description`;
  const messageId = `${switchId}-message`;

  const isDisabled = disabled || loading;
  const sw = useSwitch({
    checked,
    defaultChecked,
    onCheckedChange,
    disabled: isDisabled,
    readOnly,
  });

  const isInvalid = Boolean(errorMessage) || invalid;
  const message = errorMessage ?? helperText;

  const describedBy =
    [
      ariaDescribedBy,
      description ? descriptionId : undefined,
      message ? messageId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isDisabled || readOnly) {
      event.preventDefault();
      return;
    }
    sw.setChecked(event.target.checked);
    onChange?.(event);
  };

  const thumbIcon = sw.isChecked ? onIcon : offIcon;

  return (
    <div
      className={
        wrapperClassName ? `asapn-switch-field ${wrapperClassName}` : "asapn-switch-field"
      }
    >
      {name && uncheckedValue !== undefined && !sw.isChecked ? (
        <input type="hidden" name={name} value={uncheckedValue} />
      ) : null}

      <label
        htmlFor={switchId}
        className={getSwitchLabelClassName({
          labelPosition,
          disabled: isDisabled,
          readOnly,
          invalid: isInvalid,
        })}
      >
        <span
          className={getSwitchControlClassName({ size, variant, color })}
          data-size={size}
        >
          <input
            ref={ref}
            id={switchId}
            type="checkbox"
            role="switch"
            name={name}
            value={value}
            checked={sw.isControlled ? checked : undefined}
            defaultChecked={sw.isControlled ? undefined : defaultChecked}
            disabled={isDisabled}
            readOnly={readOnly}
            required={required}
            aria-checked={sw.isChecked}
            aria-invalid={isInvalid || undefined}
            aria-required={required || undefined}
            aria-disabled={isDisabled || undefined}
            aria-readonly={readOnly || undefined}
            aria-busy={loading || undefined}
            aria-describedby={describedBy}
            className={className ? `asapn-switch ${className}` : "asapn-switch"}
            onChange={handleChange}
            {...props}
          />
          <span className="asapn-switch-track" aria-hidden="true">
            {onLabel && sw.isChecked ? (
              <span className="asapn-switch-state-label asapn-switch-state-label-on">
                {onLabel}
              </span>
            ) : null}
            {offLabel && !sw.isChecked ? (
              <span className="asapn-switch-state-label asapn-switch-state-label-off">
                {offLabel}
              </span>
            ) : null}
            <SwitchThumb>
              {thumbIcon ? <span className="asapn-switch-thumb-icon">{thumbIcon}</span> : null}
            </SwitchThumb>
          </span>
        </span>

        {children ? (
          <span className="asapn-switch-content">{children}</span>
        ) : (label || description) && (
          <span className="asapn-switch-content">
            {label && (
              <span className="asapn-switch-text">
                <span>{label}</span>
                {required && (
                  <span className="asapn-label-required" aria-hidden="true">
                    *
                  </span>
                )}
              </span>
            )}
            {description && (
              <span id={descriptionId} className="asapn-switch-description">
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {message && (
        <p
          id={messageId}
          className={isInvalid ? "asapn-helper asapn-helper-error" : "asapn-helper"}
          role={isInvalid ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
});

Switch.displayName = "Switch";
