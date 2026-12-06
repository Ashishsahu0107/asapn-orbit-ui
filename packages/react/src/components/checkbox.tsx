"use client";

import * as React from "react";

export type CheckboxSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Size preset of the checkbox control. */
  size?: CheckboxSize;
  /** Label rendered next to the checkbox. */
  label?: React.ReactNode;
  /** Helper text displayed below the checkbox. */
  helperText?: React.ReactNode;
  /** Error message displayed below the checkbox (forces invalid/error state). */
  errorMessage?: React.ReactNode;
  /** Marks the checkbox as indeterminate (mixed). */
  indeterminate?: boolean;
  /** Marks the checkbox as invalid even without an errorMessage. */
  invalid?: boolean;
  /** Custom icon rendered when checked. */
  checkIcon?: React.ReactNode;
  /** Custom icon rendered when indeterminate. */
  indeterminateIcon?: React.ReactNode;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface CheckboxGroupProps {
  /** Group legend/label. */
  label?: React.ReactNode;
  /** Helper text displayed below the group. */
  helperText?: React.ReactNode;
  /** Error message displayed below the group. */
  errorMessage?: React.ReactNode;
  /** Controlled selected values. */
  value?: string[];
  /** Initial uncontrolled selected values. */
  defaultValue?: string[];
  /** Callback fired when group selection changes. */
  onChange?: (values: string[]) => void;
  /** Layout orientation of the group items. */
  orientation?: "vertical" | "horizontal";
  /** Shared size for checkboxes inside the group. */
  size?: CheckboxSize;
  /** Shared name attribute for checkboxes inside the group. */
  name?: string;
  /** Disables all checkboxes inside the group. */
  disabled?: boolean;
  /** Marks the group as required. */
  required?: boolean;
  /** Optional class name for the fieldset. */
  className?: string;
  children: React.ReactNode;
}

interface CheckboxGroupContextValue {
  value: string[];
  toggleValue: (itemValue: string, nextChecked: boolean) => void;
  size?: CheckboxSize;
  disabled?: boolean;
  name?: string;
}

const CheckboxGroupContext = React.createContext<CheckboxGroupContextValue | null>(null);

export interface CheckboxClassOptions {
  size?: CheckboxSize;
  disabled?: boolean;
  invalid?: boolean;
}

export function getCheckboxControlClassName({
  size = "md",
}: Pick<CheckboxClassOptions, "size"> = {}): string {
  return `asapn-checkbox-control asapn-checkbox-${size}`;
}

export function getCheckboxLabelClassName({
  disabled = false,
  invalid = false,
}: Pick<CheckboxClassOptions, "disabled" | "invalid"> = {}): string {
  const classes = ["asapn-checkbox-label"];
  if (disabled) classes.push("asapn-checkbox-disabled");
  if (invalid) classes.push("asapn-checkbox-error");
  return classes.join(" ");
}

function DefaultCheckIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function DefaultIndeterminateIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") {
        ref(node);
      } else {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
  };
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    id,
    size,
    label,
    helperText,
    errorMessage,
    indeterminate = false,
    invalid = false,
    checkIcon,
    indeterminateIcon,
    disabled,
    required = false,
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
  forwardedRef,
) {
  const group = React.useContext(CheckboxGroupContext);
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;
  const messageId = `${checkboxId}-message`;
  const internalRef = React.useRef<HTMLInputElement | null>(null);

  const resolvedSize: CheckboxSize = size ?? group?.size ?? "md";
  const resolvedDisabled = disabled ?? group?.disabled ?? false;
  const resolvedName = name ?? group?.name;
  const isInvalid = Boolean(errorMessage) || invalid;
  const message = errorMessage ?? helperText;

  const isInGroup = group !== null && value !== undefined;
  const groupChecked = isInGroup ? group.value.includes(String(value)) : undefined;
  const resolvedChecked = isInGroup ? groupChecked : checked;

  React.useEffect(() => {
    if (internalRef.current) {
      internalRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const describedBy =
    [ariaDescribedBy, message ? messageId : undefined].filter(Boolean).join(" ") ||
    undefined;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isInGroup && value !== undefined) {
      group.toggleValue(String(value), event.target.checked);
    }
    onChange?.(event);
  };

  return (
    <div
      className={
        wrapperClassName
          ? `asapn-checkbox-field ${wrapperClassName}`
          : "asapn-checkbox-field"
      }
    >
      <label
        htmlFor={checkboxId}
        className={getCheckboxLabelClassName({
          disabled: resolvedDisabled,
          invalid: isInvalid,
        })}
      >
        <span
          className={getCheckboxControlClassName({ size: resolvedSize })}
          data-size={resolvedSize}
        >
          <input
            ref={mergeRefs(internalRef, forwardedRef)}
            id={checkboxId}
            type="checkbox"
            name={resolvedName}
            value={value}
            checked={resolvedChecked}
            defaultChecked={isInGroup ? undefined : defaultChecked}
            disabled={resolvedDisabled}
            required={required}
            aria-checked={indeterminate ? "mixed" : undefined}
            aria-invalid={isInvalid || undefined}
            aria-required={required || undefined}
            aria-disabled={resolvedDisabled || undefined}
            aria-describedby={describedBy}
            data-indeterminate={indeterminate ? "true" : undefined}
            className={className ? `asapn-checkbox ${className}` : "asapn-checkbox"}
            onChange={handleChange}
            {...props}
          />
          <span className="asapn-checkbox-box" aria-hidden="true">
            <span className="asapn-checkbox-indicator">
              {indeterminate
                ? (indeterminateIcon ?? <DefaultIndeterminateIcon />)
                : (checkIcon ?? <DefaultCheckIcon />)}
            </span>
          </span>
        </span>

        {label && (
          <span className="asapn-checkbox-text">
            <span>{label}</span>
            {required && (
              <span className="asapn-label-required" aria-hidden="true">
                *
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
              ? "asapn-helper asapn-helper-error asapn-checkbox-helper-offset"
              : "asapn-helper asapn-checkbox-helper-offset"
          }
          role={isInvalid ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
});

Checkbox.displayName = "Checkbox";

export function CheckboxGroup({
  label,
  helperText,
  errorMessage,
  value,
  defaultValue = [],
  onChange,
  orientation = "vertical",
  size,
  name,
  disabled = false,
  required = false,
  className,
  children,
}: CheckboxGroupProps) {
  const groupId = React.useId();
  const messageId = `${groupId}-message`;
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string[]>(defaultValue);

  const currentValues = isControlled ? value : uncontrolledValue;
  const isInvalid = Boolean(errorMessage);
  const message = errorMessage ?? helperText;

  const toggleValue = React.useCallback(
    (itemValue: string, nextChecked: boolean) => {
      const next = nextChecked
        ? Array.from(new Set([...currentValues, itemValue]))
        : currentValues.filter((v) => v !== itemValue);

      if (!isControlled) {
        setUncontrolledValue(next);
      }
      onChange?.(next);
    },
    [currentValues, isControlled, onChange],
  );

  const contextValue = React.useMemo(
    () => ({
      value: currentValues,
      toggleValue,
      size,
      disabled,
      name,
    }),
    [currentValues, toggleValue, size, disabled, name],
  );

  const groupClasses = [
    "asapn-checkbox-group",
    orientation === "horizontal" ? "asapn-checkbox-group-horizontal" : null,
    className ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <CheckboxGroupContext.Provider value={contextValue}>
      <fieldset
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
        <div className="asapn-checkbox-group-items">{children}</div>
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
    </CheckboxGroupContext.Provider>
  );
}
