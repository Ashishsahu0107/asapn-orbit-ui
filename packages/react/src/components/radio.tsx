"use client";

import * as React from "react";

export type RadioSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Size preset of the radio control. */
  size?: RadioSize;
  /** Label rendered next to the radio button. */
  label?: React.ReactNode;
  /** Optional secondary description rendered below the label. */
  description?: React.ReactNode;
  /** Helper text displayed below the radio item. */
  helperText?: React.ReactNode;
  /** Error message displayed below the radio item (forces invalid/error state). */
  errorMessage?: React.ReactNode;
  /** Marks the radio as invalid even without an errorMessage. */
  invalid?: boolean;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface RadioGroupProps {
  /** Group legend/label. */
  label?: React.ReactNode;
  /** Helper text displayed below the group. */
  helperText?: React.ReactNode;
  /** Error message displayed below the group. */
  errorMessage?: React.ReactNode;
  /** Controlled selected value. */
  value?: string;
  /** Initial uncontrolled selected value. */
  defaultValue?: string;
  /** Callback fired when selected value changes. */
  onChange?: (value: string) => void;
  /** Layout orientation of the radio items. */
  orientation?: "vertical" | "horizontal";
  /** Shared size for radios inside the group. */
  size?: RadioSize;
  /** Shared name attribute for radios inside the group (auto-generated if omitted). */
  name?: string;
  /** Disables all radios inside the group. */
  disabled?: boolean;
  /** Marks the radio group as required. */
  required?: boolean;
  /** Optional class name for the fieldset. */
  className?: string;
  children: React.ReactNode;
}

interface RadioGroupContextValue {
  value: string | undefined;
  selectValue: (nextValue: string) => void;
  size?: RadioSize;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  name: string;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface RadioClassOptions {
  size?: RadioSize;
  disabled?: boolean;
  invalid?: boolean;
}

export function getRadioControlClassName({
  size = "md",
}: Pick<RadioClassOptions, "size"> = {}): string {
  return `asapn-radio-control asapn-radio-${size}`;
}

export function getRadioLabelClassName({
  disabled = false,
  invalid = false,
}: Pick<RadioClassOptions, "disabled" | "invalid"> = {}): string {
  const classes = ["asapn-radio-label"];
  if (disabled) classes.push("asapn-radio-disabled");
  if (invalid) classes.push("asapn-radio-error");
  return classes.join(" ");
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(function Radio(
  {
    id,
    size,
    label,
    description,
    helperText,
    errorMessage,
    invalid = false,
    disabled,
    required,
    checked,
    defaultChecked,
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
  const group = React.useContext(RadioGroupContext);
  const generatedId = React.useId();
  const radioId = id ?? generatedId;
  const descriptionId = `${radioId}-description`;
  const messageId = `${radioId}-message`;

  const resolvedSize: RadioSize = size ?? group?.size ?? "md";
  const resolvedDisabled = disabled ?? group?.disabled ?? false;
  const resolvedRequired = required ?? group?.required ?? false;
  const resolvedName = name ?? group?.name;
  const isInvalid = Boolean(errorMessage) || invalid || Boolean(group?.invalid);
  const message = errorMessage ?? helperText;

  const isInGroup = group !== null && value !== undefined;
  const resolvedChecked = isInGroup ? group.value === String(value) : checked;

  const describedBy =
    [
      ariaDescribedBy,
      description ? descriptionId : undefined,
      message ? messageId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isInGroup && event.target.checked && value !== undefined) {
      group.selectValue(String(value));
    }
    onChange?.(event);
  };

  return (
    <div
      className={
        wrapperClassName ? `asapn-radio-field ${wrapperClassName}` : "asapn-radio-field"
      }
    >
      <label
        htmlFor={radioId}
        className={getRadioLabelClassName({
          disabled: resolvedDisabled,
          invalid: isInvalid,
        })}
      >
        <span
          className={getRadioControlClassName({ size: resolvedSize })}
          data-size={resolvedSize}
        >
          <input
            ref={ref}
            id={radioId}
            type="radio"
            name={resolvedName}
            value={value}
            checked={resolvedChecked}
            defaultChecked={isInGroup ? undefined : defaultChecked}
            disabled={resolvedDisabled}
            required={resolvedRequired}
            aria-invalid={isInvalid || undefined}
            aria-required={resolvedRequired || undefined}
            aria-disabled={resolvedDisabled || undefined}
            aria-describedby={describedBy}
            className={className ? `asapn-radio ${className}` : "asapn-radio"}
            onChange={handleChange}
            {...props}
          />
          <span className="asapn-radio-circle" aria-hidden="true">
            <span className="asapn-radio-dot" />
          </span>
        </span>

        {(label || description) && (
          <span className="asapn-radio-content">
            {label && (
              <span className="asapn-radio-text">
                <span>{label}</span>
                {!group && resolvedRequired && (
                  <span className="asapn-label-required" aria-hidden="true">
                    *
                  </span>
                )}
              </span>
            )}
            {description && (
              <span id={descriptionId} className="asapn-radio-description">
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {message && (
        <p
          id={messageId}
          className={
            isInvalid
              ? "asapn-helper asapn-helper-error asapn-radio-helper-offset"
              : "asapn-helper asapn-radio-helper-offset"
          }
          role={isInvalid ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
});

Radio.displayName = "Radio";

export function RadioGroup({
  label,
  helperText,
  errorMessage,
  value,
  defaultValue,
  onChange,
  orientation = "vertical",
  size,
  name,
  disabled = false,
  required = false,
  className,
  children,
}: RadioGroupProps) {
  const generatedName = React.useId();
  const groupName = name ?? `asapn-radio-group-${generatedName}`;
  const messageId = `${generatedName}-message`;

  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string | undefined>(
    defaultValue,
  );

  const currentValue = isControlled ? value : uncontrolledValue;
  const isInvalid = Boolean(errorMessage);
  const message = errorMessage ?? helperText;

  const selectValue = React.useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }
      onChange?.(nextValue);
    },
    [isControlled, onChange],
  );

  const contextValue = React.useMemo(
    () => ({
      value: currentValue,
      selectValue,
      size,
      disabled,
      required,
      invalid: isInvalid,
      name: groupName,
    }),
    [currentValue, selectValue, size, disabled, required, isInvalid, groupName],
  );

  const groupClasses = [
    "asapn-radio-group",
    orientation === "horizontal" ? "asapn-radio-group-horizontal" : null,
    className ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <fieldset
        role="radiogroup"
        className={groupClasses}
        disabled={disabled}
        aria-invalid={isInvalid || undefined}
        aria-required={required || undefined}
        aria-describedby={message ? messageId : undefined}
      >
        {label && (
          <legend className="asapn-label">
            <span>{label}</span>
            {required && (
              <span className="asapn-label-required" aria-hidden="true">
                *
              </span>
            )}
          </legend>
        )}
        <div className="asapn-radio-group-items">{children}</div>
        {message && (
          <p
            id={messageId}
            className={isInvalid ? "asapn-helper asapn-helper-error" : "asapn-helper"}
            role={isInvalid ? "alert" : undefined}
          >
            {message}
          </p>
        )}
      </fieldset>
    </RadioGroupContext.Provider>
  );
}
