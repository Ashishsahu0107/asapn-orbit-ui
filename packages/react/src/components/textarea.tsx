"use client";

import * as React from "react";

export type TextareaSize = "xs" | "sm" | "md" | "lg" | "xl";

export type TextareaState = "default" | "error" | "success" | "warning";

export type TextareaResize = boolean | "vertical" | "both" | "none";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Size preset of the textarea control. */
  size?: TextareaSize;
  /** Validation state of the textarea. */
  state?: TextareaState;
  /** Accessible label associated with the textarea. */
  label?: React.ReactNode;
  /** Helper text displayed below the textarea. */
  helperText?: React.ReactNode;
  /** Error message displayed below the textarea (overrides helperText and forces error state). */
  errorMessage?: React.ReactNode;
  /** Controls resize behavior (true -> vertical, false -> none). */
  resizable?: TextareaResize;
  /** Displays a live character counter below the textarea. */
  showCount?: boolean;
  /** Stretches the field and textarea to fill container width. */
  fullWidth?: boolean;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface TextareaClassOptions {
  size?: TextareaSize;
  state?: TextareaState;
  resizable?: TextareaResize;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

function resolveResizeMode(resizable: TextareaResize = true): "vertical" | "both" | "none" {
  if (resizable === true) return "vertical";
  if (resizable === false) return "none";
  return resizable;
}

export function getTextareaClassName({
  size = "md",
  state = "default",
  resizable = true,
  disabled = false,
  fullWidth = false,
  className,
}: TextareaClassOptions = {}): string {
  const resizeMode = resolveResizeMode(resizable);
  const classes = [
    "asapn-textarea",
    `asapn-textarea-${size}`,
    `asapn-textarea-resize-${resizeMode}`,
  ];

  if (state !== "default") classes.push(`asapn-textarea-${state}`);
  if (fullWidth) classes.push("asapn-textarea-full");
  if (disabled) classes.push("asapn-textarea-disabled");
  if (className) classes.push(className);

  return classes.join(" ");
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    size = "md",
    state = "default",
    label,
    helperText,
    errorMessage,
    resizable = true,
    showCount = false,
    fullWidth = false,
    required = false,
    disabled = false,
    rows = 4,
    cols,
    minLength,
    maxLength,
    value,
    defaultValue,
    onChange,
    className,
    wrapperClassName,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  const messageId = `${textareaId}-message`;
  const counterId = `${textareaId}-counter`;

  const isControlled = value !== undefined;
  const [uncontrolledLength, setUncontrolledLength] = React.useState<number>(() =>
    defaultValue !== undefined ? String(defaultValue).length : 0,
  );

  const charCount = isControlled ? String(value).length : uncontrolledLength;
  const effectiveState: TextareaState = errorMessage ? "error" : state;
  const message = errorMessage ?? helperText;
  const isAtLimit = maxLength !== undefined && charCount >= maxLength;

  const describedBy =
    [
      ariaDescribedBy,
      message ? messageId : undefined,
      showCount ? counterId : undefined,
    ]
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

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (maxLength !== undefined && event.target.value.length > maxLength) {
      event.target.value = event.target.value.slice(0, maxLength);
    }
    if (!isControlled) {
      setUncontrolledLength(event.target.value.length);
    }
    onChange?.(event);
  };

  return (
    <div className={fieldClasses}>
      {label && (
        <label htmlFor={textareaId} className="asapn-label">
          <span>{label}</span>
          {required && (
            <span className="asapn-label-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        cols={cols}
        minLength={minLength}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        required={required}
        disabled={disabled}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        aria-invalid={effectiveState === "error" || undefined}
        aria-describedby={describedBy}
        data-size={size}
        data-state={effectiveState}
        className={getTextareaClassName({
          size,
          state: effectiveState,
          resizable,
          disabled,
          fullWidth,
          className,
        })}
        onChange={handleChange}
        {...props}
      />

      {(message || showCount) && (
        <div className="asapn-field-footer">
          {message ? (
            <p
              id={messageId}
              className={helperClasses}
              role={effectiveState === "error" ? "alert" : undefined}
            >
              {message}
            </p>
          ) : (
            <span />
          )}

          {showCount && (
            <span
              id={counterId}
              className={
                isAtLimit
                  ? "asapn-textarea-counter asapn-textarea-counter-limit"
                  : "asapn-textarea-counter"
              }
              aria-live="polite"
            >
              {maxLength !== undefined ? `${charCount}/${maxLength}` : charCount}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

Textarea.displayName = "Textarea";
