"use client";

import * as React from "react";

export type BadgeVariant =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export type BadgeSize = "xs" | "sm" | "md" | "lg";

export type BadgeAppearance = "solid" | "soft" | "outline";

export type BadgeShape = "rounded" | "pill";

export interface BadgeProps extends React.HTMLAttributes<HTMLElement> {
  /** Semantic color variant. */
  variant?: BadgeVariant;
  /** Size preset of the badge. */
  size?: BadgeSize;
  /** Visual fill style. */
  appearance?: BadgeAppearance;
  /** Border radius shape. */
  shape?: BadgeShape;
  /** Displays a status dot indicator before the label. */
  dot?: boolean;
  /** Optional leading icon. */
  leftIcon?: React.ReactNode;
  /** Optional trailing icon. */
  rightIcon?: React.ReactNode;
  /** Renders an accessible dismiss button inside the badge. */
  dismissible?: boolean;
  /** Callback fired when the dismiss button is clicked. */
  onDismiss?: () => void;
  /** Accessible aria-label for the dismiss button. */
  dismissLabel?: string;
  /** Renders the badge as an interactive button element. */
  interactive?: boolean;
}

export interface BadgeClassOptions {
  variant?: BadgeVariant;
  size?: BadgeSize;
  appearance?: BadgeAppearance;
  shape?: BadgeShape;
  interactive?: boolean;
  className?: string;
}

export function getBadgeClassName({
  variant = "neutral",
  size = "md",
  appearance = "soft",
  shape = "pill",
  interactive = false,
  className,
}: BadgeClassOptions = {}): string {
  const classes = [
    "asapn-badge",
    `asapn-badge-${appearance}`,
    `asapn-badge-${variant}`,
    `asapn-badge-${size}`,
    `asapn-badge-${shape}`,
  ];

  if (interactive) classes.push("asapn-badge-interactive");
  if (className) classes.push(className);

  return classes.join(" ");
}

function DismissIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function Badge({
  variant = "neutral",
  size = "md",
  appearance = "soft",
  shape = "pill",
  dot = false,
  leftIcon,
  rightIcon,
  dismissible = false,
  onDismiss,
  dismissLabel = "Dismiss badge",
  interactive = false,
  onClick,
  className,
  children,
  ...props
}: BadgeProps) {
  const isInteractive = (interactive || Boolean(onClick)) && !dismissible;
  const classes = getBadgeClassName({
    variant,
    size,
    appearance,
    shape,
    interactive: isInteractive,
    className,
  });

  const content = (
    <>
      {dot && <span className="asapn-badge-dot" aria-hidden="true" />}
      {leftIcon && (
        <span className="asapn-badge-icon" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      <span>{children}</span>
      {rightIcon && (
        <span className="asapn-badge-icon" aria-hidden="true">
          {rightIcon}
        </span>
      )}
      {dismissible && (
        <button
          type="button"
          className="asapn-badge-close"
          onClick={(event) => {
            event.stopPropagation();
            onDismiss?.();
          }}
          aria-label={dismissLabel}
        >
          <DismissIcon />
        </button>
      )}
    </>
  );

  if (isInteractive) {
    return (
      <button
        type="button"
        className={classes}
        data-variant={variant}
        data-size={size}
        data-appearance={appearance}
        data-shape={shape}
        onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={classes}
      data-variant={variant}
      data-size={size}
      data-appearance={appearance}
      data-shape={shape}
      {...props}
    >
      {content}
    </span>
  );
}
