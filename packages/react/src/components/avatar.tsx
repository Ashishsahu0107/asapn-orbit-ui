"use client";

import * as React from "react";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type AvatarShape = "circle" | "rounded";

export type AvatarVariant =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type AvatarStatus = "online" | "offline" | "busy" | "away";

export type AvatarStatusPosition =
  | "top-right"
  | "top-left"
  | "bottom-right"
  | "bottom-left";

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Image URL for the avatar. */
  src?: string;
  /** Accessible alt text for the avatar image or fallback. */
  alt?: string;
  /** Full name used to compute initials and fallback accessible label. */
  name?: string;
  /** Explicit initials override when no image is shown. */
  initials?: string;
  /** Custom fallback icon when neither image nor initials are available. */
  fallbackIcon?: React.ReactNode;
  /** Size preset of the avatar. */
  size?: AvatarSize;
  /** Shape of the avatar container. */
  shape?: AvatarShape;
  /** Background & foreground color variant for initials/fallback. */
  variant?: AvatarVariant;
  /** Adds a subtle ring border around the avatar. */
  bordered?: boolean;
  /** Optional presence status indicator. */
  status?: AvatarStatus;
  /** Corner position for the status indicator. */
  statusPosition?: AvatarStatusPosition;
  /** Accessible label describing the status indicator. */
  statusLabel?: string;
  /** Additional props passed to the underlying <img> element. */
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum number of visible avatars before showing an overflow count. */
  max?: number;
  /** Optional total avatar count override when calculating remaining count. */
  total?: number;
  /** Shared size applied to all avatars in the group. */
  size?: AvatarSize;
  /** Shared shape applied to all avatars in the group. */
  shape?: AvatarShape;
  children: React.ReactNode;
}

export interface AvatarClassOptions {
  size?: AvatarSize;
  shape?: AvatarShape;
  variant?: AvatarVariant;
  bordered?: boolean;
  className?: string;
}

export function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarClassName({
  size = "md",
  shape = "circle",
  variant = "primary",
  bordered = false,
  className,
}: AvatarClassOptions = {}): string {
  const classes = [
    "asapn-avatar",
    `asapn-avatar-${size}`,
    `asapn-avatar-${shape}`,
    `asapn-avatar-${variant}`,
  ];
  if (bordered) classes.push("asapn-avatar-bordered");
  if (className) classes.push(className);
  return classes.join(" ");
}

function DefaultUserIcon() {
  return (
    <svg
      width="55%"
      height="55%"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function Avatar({
  src,
  alt,
  name,
  initials,
  fallbackIcon,
  size = "md",
  shape = "circle",
  variant = "primary",
  bordered = false,
  status,
  statusPosition = "bottom-right",
  statusLabel,
  imgProps,
  className,
  ...props
}: AvatarProps) {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [src]);

  const hasValidSrc = Boolean(src && src.trim().length > 0) && !imgError;
  const resolvedInitials = (initials ?? getInitials(name)).trim();
  const accessibleLabel = alt ?? name ?? "User avatar";
  const resolvedStatusLabel = status ? (statusLabel ?? `Status: ${status}`) : undefined;

  return (
    <span
      className={getAvatarClassName({
        size,
        shape,
        variant,
        bordered,
        className,
      })}
      data-size={size}
      data-shape={shape}
      data-variant={variant}
      role={hasValidSrc ? undefined : "img"}
      aria-label={hasValidSrc ? undefined : accessibleLabel}
      {...props}
    >
      {hasValidSrc ? (
        <img
          src={src}
          alt={accessibleLabel}
          className="asapn-avatar-img"
          onError={(event) => {
            setImgError(true);
            imgProps?.onError?.(event);
          }}
          {...imgProps}
        />
      ) : resolvedInitials ? (
        <span className="asapn-avatar-initials" aria-hidden="true">
          {resolvedInitials}
        </span>
      ) : (
        <span className="asapn-avatar-fallback" aria-hidden="true">
          {fallbackIcon ?? <DefaultUserIcon />}
        </span>
      )}

      {status && (
        <span
          role="status"
          aria-label={resolvedStatusLabel}
          title={resolvedStatusLabel}
          className={`asapn-avatar-status asapn-avatar-status-${status} asapn-avatar-status-${statusPosition}`}
        >
          <span className="asapn-sr-only">{resolvedStatusLabel}</span>
        </span>
      )}
    </span>
  );
}

export function AvatarGroup({
  max,
  total,
  size = "md",
  shape = "circle",
  className,
  children,
  ...props
}: AvatarGroupProps) {
  const items = React.Children.toArray(children).filter(React.isValidElement);
  const visibleItems = max !== undefined && max >= 0 ? items.slice(0, max) : items;
  const totalCount = total ?? items.length;
  const remaining = Math.max(0, totalCount - visibleItems.length);

  return (
    <div
      role="group"
      aria-label={`Avatar group (${totalCount} members)`}
      className={className ? `asapn-avatar-group ${className}` : "asapn-avatar-group"}
      {...props}
    >
      {visibleItems.map((child, index) =>
        React.cloneElement(child as React.ReactElement<AvatarProps>, {
          key: child.key ?? index,
          size: (child.props as AvatarProps).size ?? size,
          shape: (child.props as AvatarProps).shape ?? shape,
          bordered: true,
        }),
      )}

      {remaining > 0 && (
        <span
          className={getAvatarClassName({
            size,
            shape,
            variant: "neutral",
            bordered: true,
            className: "asapn-avatar-overflow",
          })}
          aria-label={`${remaining} more members`}
        >
          +{remaining}
        </span>
      )}
    </div>
  );
}
