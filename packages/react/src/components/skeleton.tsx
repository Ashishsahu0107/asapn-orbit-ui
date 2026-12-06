"use client";

import * as React from "react";

export type SkeletonVariant = "default" | "rectangle" | "rounded" | "circle" | "text";

export type SkeletonAnimation = "none" | "pulse" | "shimmer" | "wave";

export type SkeletonSpeed = "slow" | "normal" | "fast";

export type SkeletonAvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type SkeletonControlSize = "sm" | "md" | "lg";

export interface SkeletonClassOptions {
  variant?: SkeletonVariant;
  animation?: SkeletonAnimation;
  speed?: SkeletonSpeed;
  inline?: boolean;
  disabled?: boolean;
  className?: string;
}

export function getSkeletonClassName({
  variant = "default",
  animation = "shimmer",
  speed = "normal",
  inline = false,
  disabled = false,
  className,
}: SkeletonClassOptions = {}): string {
  const effectiveAnimation = disabled ? "none" : animation;

  return [
    "asapn-skeleton",
    `asapn-skeleton-${variant}`,
    `asapn-skeleton-${effectiveAnimation}`,
    `asapn-skeleton-speed-${speed}`,
    inline ? "asapn-skeleton-inline" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

function toCssSize(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Shape variant. */
  variant?: SkeletonVariant;
  /** Animation style ("none" | "pulse" | "shimmer" | "wave"). */
  animation?: SkeletonAnimation;
  /** Animation speed preset. */
  speed?: SkeletonSpeed;
  /** Explicit width (number in px or CSS length). */
  width?: number | string;
  /** Explicit height (number in px or CSS length). */
  height?: number | string;
  /** Custom border radius override. */
  radius?: number | string;
  /** Renders inline-block instead of block. */
  inline?: boolean;
  /** When false, renders `children` instead of the skeleton placeholder. */
  loading?: boolean;
  /** Disables animation when true. */
  disabled?: boolean;
}

export const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  {
    variant = "default",
    animation = "shimmer",
    speed = "normal",
    width,
    height,
    radius,
    inline = false,
    loading = true,
    disabled = false,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  if (!loading) {
    return <>{children ?? null}</>;
  }

  const skeletonClass = getSkeletonClassName({
    variant,
    animation,
    speed,
    inline,
    disabled,
    className,
  });

  const mergedStyle: React.CSSProperties = {
    width: toCssSize(width),
    height: toCssSize(height),
    borderRadius: toCssSize(radius),
    ...style,
  };

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={skeletonClass}
      style={mergedStyle}
      {...rest}
    />
  );
});

export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Marks the region as busy/loading. */
  loading?: boolean;
  /** Screen-reader announcement while loading. */
  loadingLabel?: string;
  /** Flex direction for composed skeleton items. */
  direction?: "row" | "column";
  /** Custom gap between items. */
  gap?: number | string;
}

export const SkeletonGroup = React.forwardRef<HTMLDivElement, SkeletonGroupProps>(
  function SkeletonGroup(
    {
      loading = true,
      loadingLabel = "Loading content",
      direction = "row",
      gap,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role={loading ? "status" : undefined}
        aria-busy={loading || undefined}
        className={[
          "asapn-skeleton-group",
          direction === "column" ? "asapn-skeleton-group-col" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{ gap: toCssSize(gap), ...style }}
        {...rest}
      >
        {loading ? <span className="asapn-skeleton-sr-only">{loadingLabel}</span> : null}
        {children}
      </div>
    );
  },
);

export interface SkeletonTextProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of text lines to render. */
  lines?: number;
  /** Width of the final text line. */
  lastLineWidth?: number | string;
  /** Height of each text line. */
  lineHeight?: number | string;
  /** Vertical gap between text lines. */
  gap?: number | string;
  /** Animation style. */
  animation?: SkeletonAnimation;
  /** Animation speed preset. */
  speed?: SkeletonSpeed;
  /** Disables animation when true. */
  disabled?: boolean;
  /** When false, renders `children` instead of skeleton lines. */
  loading?: boolean;
}

export const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonTextProps>(
  function SkeletonText(
    {
      lines = 3,
      lastLineWidth = "65%",
      lineHeight = "14px",
      gap,
      animation = "shimmer",
      speed = "normal",
      disabled = false,
      loading = true,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) {
    if (!loading) {
      return <>{children ?? null}</>;
    }

    const count = Math.max(1, Math.floor(lines));

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={["asapn-skeleton-text-stack", className ?? ""].filter(Boolean).join(" ")}
        style={{ gap: toCssSize(gap), ...style }}
        {...rest}
      >
        {Array.from({ length: count }, (_, idx) => {
          const isLast = idx === count - 1 && count > 1;
          return (
            <Skeleton
              key={idx}
              variant="text"
              animation={animation}
              speed={speed}
              disabled={disabled}
              width={isLast ? lastLineWidth : "100%"}
              height={lineHeight}
            />
          );
        })}
      </div>
    );
  },
);

export interface SkeletonCircleProps extends Omit<SkeletonProps, "variant" | "width" | "height"> {
  /** Diameter of the circle. */
  size?: number | string;
}

export const SkeletonCircle = React.forwardRef<HTMLSpanElement, SkeletonCircleProps>(
  function SkeletonCircle({ size = 40, ...rest }, ref) {
    return <Skeleton ref={ref} variant="circle" width={size} height={size} {...rest} />;
  },
);

const AVATAR_SIZE_MAP: Record<SkeletonAvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
  "2xl": 80,
};

export interface SkeletonAvatarProps extends Omit<SkeletonProps, "variant" | "width" | "height"> {
  /** Avatar size preset or pixel diameter. */
  size?: SkeletonAvatarSize | number;
  /** Avatar shape. */
  shape?: "circle" | "rounded";
}

export const SkeletonAvatar = React.forwardRef<HTMLSpanElement, SkeletonAvatarProps>(
  function SkeletonAvatar({ size = "md", shape = "circle", ...rest }, ref) {
    const px = typeof size === "number" ? size : AVATAR_SIZE_MAP[size];
    return (
      <Skeleton
        ref={ref}
        variant={shape === "circle" ? "circle" : "rounded"}
        width={px}
        height={px}
        {...rest}
      />
    );
  },
);

export interface SkeletonImageProps extends Omit<SkeletonProps, "variant"> {
  /** Optional CSS aspect-ratio (e.g. "16 / 9"). */
  aspectRatio?: string;
}

export const SkeletonImage = React.forwardRef<HTMLSpanElement, SkeletonImageProps>(
  function SkeletonImage({ width = "100%", height = 180, aspectRatio, style, ...rest }, ref) {
    return (
      <Skeleton
        ref={ref}
        variant="rounded"
        width={width}
        height={aspectRatio ? undefined : height}
        style={{ aspectRatio, ...style }}
        {...rest}
      />
    );
  },
);

const CONTROL_HEIGHT_MAP: Record<SkeletonControlSize, number> = {
  sm: 30,
  md: 38,
  lg: 44,
};

export interface SkeletonButtonProps extends Omit<SkeletonProps, "variant" | "height"> {
  /** Button size preset. */
  size?: SkeletonControlSize;
  /** Expands button to full width. */
  fullWidth?: boolean;
}

export const SkeletonButton = React.forwardRef<HTMLSpanElement, SkeletonButtonProps>(
  function SkeletonButton({ size = "md", width = 104, fullWidth = false, ...rest }, ref) {
    return (
      <Skeleton
        ref={ref}
        variant="rounded"
        width={fullWidth ? "100%" : width}
        height={CONTROL_HEIGHT_MAP[size]}
        {...rest}
      />
    );
  },
);

export interface SkeletonInputProps extends Omit<SkeletonProps, "variant" | "height"> {
  /** Input size preset. */
  size?: SkeletonControlSize;
  /** Expands input to full width. */
  fullWidth?: boolean;
}

export const SkeletonInput = React.forwardRef<HTMLSpanElement, SkeletonInputProps>(
  function SkeletonInput({ size = "md", width = "100%", fullWidth = true, ...rest }, ref) {
    return (
      <Skeleton
        ref={ref}
        variant="rounded"
        width={fullWidth ? "100%" : width}
        height={CONTROL_HEIGHT_MAP[size]}
        {...rest}
      />
    );
  },
);

export interface SkeletonCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shows a media placeholder at the top of the card. */
  hasImage?: boolean;
  /** Media placeholder height. */
  imageHeight?: number | string;
  /** Shows an avatar header row. */
  hasAvatar?: boolean;
  /** Number of body text lines. */
  lines?: number;
  /** Shows a footer action row. */
  hasFooter?: boolean;
  /** Animation style. */
  animation?: SkeletonAnimation;
  /** Animation speed preset. */
  speed?: SkeletonSpeed;
  /** Accessible loading label. */
  loadingLabel?: string;
}

export const SkeletonCard = React.forwardRef<HTMLDivElement, SkeletonCardProps>(
  function SkeletonCard(
    {
      hasImage = true,
      imageHeight = 140,
      hasAvatar = false,
      lines = 3,
      hasFooter = true,
      animation = "shimmer",
      speed = "normal",
      loadingLabel = "Loading card",
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        className={["asapn-skeleton-card", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <span className="asapn-skeleton-sr-only">{loadingLabel}</span>
        {hasImage ? (
          <SkeletonImage height={imageHeight} animation={animation} speed={speed} />
        ) : null}
        {hasAvatar ? (
          <div className="asapn-skeleton-group">
            <SkeletonAvatar size="md" animation={animation} speed={speed} />
            <div className="asapn-skeleton-text-stack">
              <Skeleton width="45%" height={14} animation={animation} speed={speed} />
              <Skeleton width="30%" height={11} animation={animation} speed={speed} />
            </div>
          </div>
        ) : null}
        <SkeletonText lines={lines} animation={animation} speed={speed} />
        {hasFooter ? (
          <div className="asapn-skeleton-group">
            <SkeletonButton size="sm" width={88} animation={animation} speed={speed} />
            <SkeletonButton size="sm" width={72} animation={animation} speed={speed} />
          </div>
        ) : null}
      </div>
    );
  },
);

export interface SkeletonListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of list items. */
  items?: number;
  /** Shows leading avatar placeholder per row. */
  hasAvatar?: boolean;
  /** Number of text lines per row. */
  lines?: number;
  /** Animation style. */
  animation?: SkeletonAnimation;
  /** Animation speed preset. */
  speed?: SkeletonSpeed;
  /** Accessible loading label. */
  loadingLabel?: string;
}

export const SkeletonList = React.forwardRef<HTMLDivElement, SkeletonListProps>(
  function SkeletonList(
    {
      items = 3,
      hasAvatar = true,
      lines = 2,
      animation = "shimmer",
      speed = "normal",
      loadingLabel = "Loading list",
      className,
      ...rest
    },
    ref,
  ) {
    const count = Math.max(1, Math.floor(items));
    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        className={["asapn-skeleton-list", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <span className="asapn-skeleton-sr-only">{loadingLabel}</span>
        {Array.from({ length: count }, (_, idx) => (
          <div key={idx} className="asapn-skeleton-list-item">
            {hasAvatar ? <SkeletonAvatar size="md" animation={animation} speed={speed} /> : null}
            <SkeletonText
              lines={lines}
              lastLineWidth="55%"
              animation={animation}
              speed={speed}
            />
          </div>
        ))}
      </div>
    );
  },
);

export interface SkeletonTableProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of body rows. */
  rows?: number;
  /** Number of columns per row. */
  columns?: number;
  /** Renders a header row above body rows. */
  hasHeader?: boolean;
  /** Animation style. */
  animation?: SkeletonAnimation;
  /** Animation speed preset. */
  speed?: SkeletonSpeed;
  /** Accessible loading label. */
  loadingLabel?: string;
}

export const SkeletonTable = React.forwardRef<HTMLDivElement, SkeletonTableProps>(
  function SkeletonTable(
    {
      rows = 4,
      columns = 4,
      hasHeader = true,
      animation = "shimmer",
      speed = "normal",
      loadingLabel = "Loading table",
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const rowCount = Math.max(1, Math.floor(rows));
    const colCount = Math.max(1, Math.floor(columns));

    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        className={["asapn-skeleton-table", className ?? ""].filter(Boolean).join(" ")}
        style={{ "--_sk-cols": colCount, ...style } as React.CSSProperties}
        {...rest}
      >
        <span className="asapn-skeleton-sr-only">{loadingLabel}</span>
        {hasHeader ? (
          <div className="asapn-skeleton-table-row">
            {Array.from({ length: colCount }, (_, cIdx) => (
              <Skeleton key={`h-${cIdx}`} height={16} animation={animation} speed={speed} />
            ))}
          </div>
        ) : null}
        {Array.from({ length: rowCount }, (_, rIdx) => (
          <div key={`r-${rIdx}`} className="asapn-skeleton-table-row">
            {Array.from({ length: colCount }, (_, cIdx) => (
              <Skeleton key={`c-${cIdx}`} height={12} animation={animation} speed={speed} />
            ))}
          </div>
        ))}
      </div>
    );
  },
);
