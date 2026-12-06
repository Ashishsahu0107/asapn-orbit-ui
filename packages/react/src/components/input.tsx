"use client";

import * as React from "react";

export type InputType = "text" | "email" | "password" | "number" | "search" | "tel" | "url";

export type InputSize = "xs" | "sm" | "md" | "lg" | "xl";

export type InputState = "default" | "error" | "success" | "warning";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Input type attribute. */
  type?: InputType;
  /** Size preset of the input control. */
  size?: InputSize;
  /** Validation state of the input. */
  state?: InputState;
  /** Accessible label associated with the input. */
  label?: React.ReactNode;
  /** Helper text displayed below the input. */
  helperText?: React.ReactNode;
  /** Error message displayed below the input (overrides helperText and forces error state). */
  errorMessage?: React.ReactNode;
  /** Optional icon rendered before the input element. */
  leftIcon?: React.ReactNode;
  /** Optional icon rendered after the input element. */
  rightIcon?: React.ReactNode;
  /** Enables the built-in password visibility toggle when type="password". */
  showPasswordToggle?: boolean;
  /** Stretches the field and input to fill container width. */
  fullWidth?: boolean;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface InputClassOptions {
  size?: InputSize;
  state?: InputState;
  disabled?: boolean;
}

export function getInputWrapClassName({
  size = "md",
  state = "default",
  disabled = false,
}: InputClassOptions = {}): string {
  const classes = ["asapn-input-wrap", `asapn-input-${size}`];

  if (state !== "default") {
    classes.push(`asapn-input-${state}`);
  }
  if (disabled) {
    classes.push("asapn-input-disabled");
  }

  return classes.join(" ");
}

export function getInputClassName(className?: string): string {
  return className ? `asapn-input ${className}` : "asapn-input";
}

function EyeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    type = "text",
    size = "md",
    state = "default",
    label,
    helperText,
    errorMessage,
    leftIcon,
    rightIcon,
    showPasswordToggle = true,
    fullWidth = false,
    required = false,
    disabled = false,
    className,
    wrapperClassName,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  const [passwordVisible, setPasswordVisible] = React.useState(false);

  const isPassword = type === "password";
  const resolvedType = isPassword && passwordVisible ? "text" : type;
  const effectiveState: InputState = errorMessage ? "error" : state;
  const message = errorMessage ?? helperText;

  const describedBy = [ariaDescribedBy, message ? messageId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  const fieldClasses = [
    "asapn-field",
    fullWidth ? "asapn-field-full" : null,
    wrapperClassName ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  const helperClasses = [
    "asapn-helper",
    effectiveState !== "default" ? `asapn-helper-${effectiveState}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={fieldClasses}>
      {label && (
        <label htmlFor={inputId} className="asapn-label">
          <span>{label}</span>
          {required && (
            <span className="asapn-label-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        className={getInputWrapClassName({
          size,
          state: effectiveState,
          disabled,
        })}
        data-size={size}
        data-state={effectiveState}
      >
        {leftIcon && (
          <span className="asapn-input-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          required={required}
          disabled={disabled}
          aria-required={required || undefined}
          aria-disabled={disabled || undefined}
          aria-invalid={effectiveState === "error" || undefined}
          aria-describedby={describedBy}
          className={getInputClassName(className)}
          {...props}
        />

        {isPassword && showPasswordToggle ? (
          <button
            type="button"
            className="asapn-input-toggle"
            disabled={disabled}
            onClick={() => setPasswordVisible((prev) => !prev)}
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
          >
            {passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        ) : (
          rightIcon && (
            <span className="asapn-input-icon" aria-hidden="true">
              {rightIcon}
            </span>
          )
        )}
      </div>

      {message && (
        <p
          id={messageId}
          className={helperClasses}
          role={effectiveState === "error" ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";
