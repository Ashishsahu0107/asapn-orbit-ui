import * as React from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "link"
  | "danger"
  | "success";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant of the button. */
  variant?: ButtonVariant;
  /** Size preset of the button. */
  size?: ButtonSize;
  /** Shows a loading spinner and disables interaction. */
  loading?: boolean;
  /** Optional text displayed while loading instead of children. */
  loadingText?: string;
  /** Stretches the button to fill its container width. */
  fullWidth?: boolean;
  /** Optional icon rendered before the button label. */
  leftIcon?: React.ReactNode;
  /** Optional icon rendered after the button label. */
  rightIcon?: React.ReactNode;
}

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function getButtonClassName({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  className,
}: ButtonClassOptions = {}): string {
  const classes = [
    "asapn-btn",
    `asapn-btn-${variant}`,
    `asapn-btn-${size}`,
  ];

  if (fullWidth) classes.push("asapn-btn-full");
  if (loading) classes.push("asapn-btn-loading");
  if (disabled) classes.push("asapn-btn-disabled");
  if (className) classes.push(className);

  return classes.join(" ");
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    loadingText,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled = false,
    type = "button",
    className,
    children,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "true" : undefined}
      className={getButtonClassName({
        variant,
        size,
        loading,
        disabled,
        fullWidth,
        className,
      })}
      {...props}
    >
      {loading ? (
        <span className="asapn-btn-spinner" aria-hidden="true" />
      ) : (
        leftIcon && (
          <span className="asapn-btn-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}

      <span>{loading && loadingText ? loadingText : children}</span>

      {!loading && rightIcon && (
        <span className="asapn-btn-icon" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
});

Button.displayName = "Button";
