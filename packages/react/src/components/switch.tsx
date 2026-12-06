"use client";

import * as React from "react";

export type SwitchSize = "xs" | "sm" | "md" | "lg" | "xl";

export type SwitchLabelPosition = "left" | "right";

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Size preset of the switch control. */
  size?: SwitchSize;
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
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface SwitchClassOptions {
  size?: SwitchSize;
  labelPosition?: SwitchLabelPosition;
  disabled?: boolean;
  invalid?: boolean;
}

export function getSwitchControlClassName({
  size = "md",
}: Pick<SwitchClassOptions, "size"> = {}): string {
  return `asapn-switch-control asapn-switch-${size}`;
}

export function getSwitchLabelClassName({
  labelPosition = "right",
  disabled = false,
  invalid = false,
}: Pick<SwitchClassOptions, "labelPosition" | "disabled" | "invalid"> = {}): string {
  const classes = ["asapn-switch-label"];
  if (labelPosition === "left") classes.push("asapn-switch-label-left");
  if (disabled) classes.push("asapn-switch-disabled");
  if (invalid) classes.push("asapn-switch-error");
  return classes.join(" ");
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    id,
    size = "md",
    label,
    description,
    helperText,
    errorMessage,
    labelPosition = "right",
    invalid = false,
    disabled = false,
    required = false,
    checked,
    defaultChecked = false,
    onChange,
    name,
    value,
    className,
    wrapperClassName,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;
  const descriptionId = `${switchId}-description`;
  const messageId = `${switchId}-message`;

  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = React.useState<boolean>(defaultChecked);
  const isChecked = isControlled ? checked : uncontrolledChecked;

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
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
  };

  return (
    <div
      className={
        wrapperClassName ? `asapn-switch-field ${wrapperClassName}` : "asapn-switch-field"
      }
    >
      <label
        htmlFor={switchId}
        className={getSwitchLabelClassName({
          labelPosition,
          disabled,
          invalid: isInvalid,
        })}
      >
        <span className={getSwitchControlClassName({ size })} data-size={size}>
          <input
            ref={ref}
            id={switchId}
            type="checkbox"
            role="switch"
            name={name}
            value={value}
            checked={isControlled ? checked : undefined}
            defaultChecked={isControlled ? undefined : defaultChecked}
            disabled={disabled}
            required={required}
            aria-checked={isChecked}
            aria-invalid={isInvalid || undefined}
            aria-required={required || undefined}
            aria-disabled={disabled || undefined}
            aria-describedby={describedBy}
            className={className ? `asapn-switch ${className}` : "asapn-switch"}
            onChange={handleChange}
            {...props}
          />
          <span className="asapn-switch-track" aria-hidden="true">
            <span className="asapn-switch-thumb" />
          </span>
        </span>

        {(label || description) && (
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
