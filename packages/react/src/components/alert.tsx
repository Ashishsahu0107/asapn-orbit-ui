"use client";

import * as React from "react";

export type AlertVariant = "primary" | "success" | "warning" | "danger" | "info" | "neutral";

export type AlertAppearance = "solid" | "soft" | "outline";

export type AlertSize = "sm" | "md" | "lg";

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Semantic color variant. */
  variant?: AlertVariant;
  /** Visual fill style. */
  appearance?: AlertAppearance;
  /** Size preset of the alert. */
  size?: AlertSize;
  /** Optional heading displayed at the top of the alert. */
  title?: React.ReactNode;
  /** Optional descriptive message displayed below the title. */
  description?: React.ReactNode;
  /** Custom leading icon, or `false` to hide the default icon. */
  icon?: React.ReactNode | false;
  /** Optional action buttons or links rendered below the description. */
  actions?: React.ReactNode;
  /** Adds a subtle border around soft alerts. */
  bordered?: boolean;
  /** Renders a compact icon-only alert (uses title/aria-label for screen readers). */
  iconOnly?: boolean;
  /** Enables a dismiss button. */
  dismissible?: boolean;
  /** Callback fired when the alert is dismissed. */
  onDismiss?: () => void;
  /** Accessible aria-label for the close button. */
  dismissLabel?: string;
  /** Optional auto-dismiss timeout in milliseconds (disabled by default). */
  autoDismissMs?: number;
}

export interface AlertClassOptions {
  variant?: AlertVariant;
  appearance?: AlertAppearance;
  size?: AlertSize;
  bordered?: boolean;
  iconOnly?: boolean;
  dismissing?: boolean;
  className?: string;
}

export function getAlertRole(variant: AlertVariant = "info"): "alert" | "status" {
  return variant === "danger" || variant === "warning" ? "alert" : "status";
}

export function getAlertClassName({
  variant = "info",
  appearance = "soft",
  size = "md",
  bordered = true,
  iconOnly = false,
  dismissing = false,
  className,
}: AlertClassOptions = {}): string {
  const classes = [
    "asapn-alert",
    `asapn-alert-${appearance}`,
    `asapn-alert-${variant}`,
    `asapn-alert-${size}`,
  ];

  if (bordered) classes.push("asapn-alert-bordered");
  if (iconOnly) classes.push("asapn-alert-icon-only");
  if (dismissing) classes.push("asapn-alert-dismissing");
  if (className) classes.push(className);

  return classes.join(" ");
}

function DefaultAlertIcon({ variant }: { variant: AlertVariant }) {
  switch (variant) {
    case "success":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "warning":
    case "danger":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
  }
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function Alert({
  variant = "info",
  appearance = "soft",
  size = "md",
  title,
  description,
  icon,
  actions,
  bordered = true,
  iconOnly = false,
  dismissible = false,
  onDismiss,
  dismissLabel = "Dismiss alert",
  autoDismissMs,
  role,
  className,
  children,
  ...props
}: AlertProps) {
  const [dismissed, setDismissed] = React.useState(false);

  const handleDismiss = React.useCallback(() => {
    setDismissed(true);
    onDismiss?.();
  }, [onDismiss]);

  React.useEffect(() => {
    if (!autoDismissMs || autoDismissMs <= 0) return;
    const timer = window.setTimeout(handleDismiss, autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [autoDismissMs, handleDismiss]);

  if (dismissed) return null;

  const resolvedRole = role ?? getAlertRole(variant);
  const leadingIcon =
    icon === false ? null : (icon ?? <DefaultAlertIcon variant={variant} />);

  return (
    <div
      role={resolvedRole}
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
      className={getAlertClassName({
        variant,
        appearance,
        size,
        bordered,
        iconOnly,
        className,
      })}
      {...props}
    >
      {leadingIcon && (
        <span className="asapn-alert-icon" aria-hidden="true">
          {leadingIcon}
        </span>
      )}

      {iconOnly ? (
        typeof title === "string" ? (
          <span className="asapn-sr-only">{title}</span>
        ) : null
      ) : (
        <div className="asapn-alert-body">
          {title && <div className="asapn-alert-title">{title}</div>}
          {description && <p className="asapn-alert-description">{description}</p>}
          {children}
          {actions && <div className="asapn-alert-actions">{actions}</div>}
        </div>
      )}

      {dismissible && !iconOnly && (
        <button
          type="button"
          className="asapn-alert-close"
          onClick={handleDismiss}
          aria-label={dismissLabel}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
