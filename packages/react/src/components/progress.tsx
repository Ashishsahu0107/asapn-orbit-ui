"use client";

import * as React from "react";

export type ProgressVariant = "default" | "rounded" | "striped" | "animated" | "gradient";

export type ProgressSize = "sm" | "md" | "lg";

export type ProgressColor = "primary" | "success" | "warning" | "danger" | "neutral";

export interface ProgressClassOptions {
  variant?: ProgressVariant;
  size?: ProgressSize;
  color?: ProgressColor;
  indeterminate?: boolean;
  striped?: boolean;
  animated?: boolean;
  className?: string;
}

export function getProgressClassName({
  variant = "default",
  size = "md",
  color = "primary",
  indeterminate = false,
  striped = false,
  animated = false,
  className,
}: ProgressClassOptions = {}): string {
  return [
    "asapn-progress",
    `asapn-progress-${variant}`,
    `asapn-progress-${size}`,
    `asapn-progress-${color}`,
    striped ? "asapn-progress-striped" : "",
    animated ? "asapn-progress-animated" : "",
    indeterminate ? "asapn-progress-indeterminate" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function clampProgressValue(value: number, min = 0, max = 100): number {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
  if (!Number.isFinite(value)) return safeMin;
  return Math.min(safeMax, Math.max(safeMin, value));
}

export function calculateProgressPercentage(value: number, min = 0, max = 100): number {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
  const clamped = clampProgressValue(value, safeMin, safeMax);
  return Math.round(((clamped - safeMin) / (safeMax - safeMin)) * 10000) / 100;
}

export interface UseProgressOptions {
  value?: number;
  min?: number;
  max?: number;
  indeterminate?: boolean;
  formatValue?: (value: number, percentage: number, min: number, max: number) => string;
}

export interface UseProgressReturn {
  value: number;
  min: number;
  max: number;
  percentage: number;
  formattedValue: string;
  indeterminate: boolean;
}

export function useProgress({
  value = 0,
  min = 0,
  max = 100,
  indeterminate = false,
  formatValue,
}: UseProgressOptions = {}): UseProgressReturn {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
  const clamped = clampProgressValue(value, safeMin, safeMax);
  const percentage = calculateProgressPercentage(clamped, safeMin, safeMax);
  const formattedValue = indeterminate
    ? ""
    : formatValue
      ? formatValue(clamped, percentage, safeMin, safeMax)
      : `${Math.round(percentage)}%`;

  return {
    value: clamped,
    min: safeMin,
    max: safeMax,
    percentage,
    formattedValue,
    indeterminate,
  };
}

interface ProgressContextValue extends UseProgressReturn {
  labelId: string;
  ariaLabel?: string;
}

const ProgressContext = React.createContext<ProgressContextValue | null>(null);

function useProgressContext(): ProgressContextValue {
  const ctx = React.useContext(ProgressContext);
  if (!ctx) {
    throw new Error("Progress subcomponents must be used within <Progress>.");
  }
  return ctx;
}

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current determinate value. */
  value?: number;
  /** Minimum value bound. */
  min?: number;
  /** Maximum value bound. */
  max?: number;
  /** Size preset. */
  size?: ProgressSize;
  /** Visual style variant. */
  variant?: ProgressVariant;
  /** Semantic color state. */
  color?: ProgressColor;
  /** Convenience label text. */
  label?: React.ReactNode;
  /** Optional helper description below the progress bar. */
  description?: React.ReactNode;
  /** Optional start boundary label. */
  startLabel?: React.ReactNode;
  /** Optional end boundary label. */
  endLabel?: React.ReactNode;
  /** Displays the formatted percentage/value. */
  showValue?: boolean;
  /** Marks progress as indeterminate (omits aria-valuenow). */
  indeterminate?: boolean;
  /** Adds diagonal stripes. */
  striped?: boolean;
  /** Animates diagonal stripes. */
  animated?: boolean;
  /** Custom value formatter. */
  formatValue?: (value: number, percentage: number, min: number, max: number) => string;
  /** Accessible label when no visible label is provided. */
  ariaLabel?: string;
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value = 0,
    min = 0,
    max = 100,
    size = "md",
    variant = "default",
    color = "primary",
    label,
    description,
    startLabel,
    endLabel,
    showValue = false,
    indeterminate = false,
    striped = false,
    animated = false,
    formatValue,
    ariaLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const labelId = React.useId();
  const state = useProgress({ value, min, max, indeterminate, formatValue });

  const childArray = React.Children.toArray(children);
  const hasCustomTrack = childArray.some(
    (child) => React.isValidElement(child) && child.type === ProgressTrack,
  );
  const hasCompoundHeader = childArray.some(
    (child) =>
      React.isValidElement(child) &&
      (child.type === ProgressLabel || child.type === ProgressValue),
  );

  const rootClassName = getProgressClassName({
    variant,
    size,
    color,
    indeterminate,
    striped,
    animated,
    className,
  });

  const ctxValue = React.useMemo<ProgressContextValue>(
    () => ({
      ...state,
      labelId,
      ariaLabel: rest["aria-label"] ?? ariaLabel ?? (typeof label === "string" ? label : undefined),
    }),
    [state, labelId, rest, ariaLabel, label],
  );

  return (
    <ProgressContext.Provider value={ctxValue}>
      <div ref={ref} className={rootClassName} {...rest}>
        {hasCompoundHeader ? (
          <div className="asapn-progress-header">{children}</div>
        ) : label || (showValue && !indeterminate) ? (
          <div className="asapn-progress-header">
            {label ? <ProgressLabel>{label}</ProgressLabel> : <span />}
            {showValue && !indeterminate ? <ProgressValue showValue /> : null}
          </div>
        ) : null}

        {hasCustomTrack ? (
          children
        ) : (
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        )}

        {description ? <p className="asapn-progress-description">{description}</p> : null}

        {startLabel || endLabel ? (
          <div className="asapn-progress-bounds">
            <span>{startLabel}</span>
            <span>{endLabel}</span>
          </div>
        ) : null}
      </div>
    </ProgressContext.Provider>
  );
});

export type ProgressLabelProps = React.HTMLAttributes<HTMLSpanElement>;

export const ProgressLabel = React.forwardRef<HTMLSpanElement, ProgressLabelProps>(
  function ProgressLabel({ className, children, id, ...rest }, ref) {
    const ctx = useProgressContext();
    return (
      <span
        ref={ref}
        id={id ?? ctx.labelId}
        className={["asapn-progress-label", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

export interface ProgressValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Controls visibility of the formatted value. */
  showValue?: boolean;
}

export const ProgressValue = React.forwardRef<HTMLSpanElement, ProgressValueProps>(
  function ProgressValue({ showValue = true, className, children, ...rest }, ref) {
    const ctx = useProgressContext();
    if (!showValue || ctx.indeterminate) return null;

    return (
      <span
        ref={ref}
        className={["asapn-progress-value", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? ctx.formattedValue}
      </span>
    );
  },
);

export type ProgressTrackProps = React.HTMLAttributes<HTMLDivElement>;

export const ProgressTrack = React.forwardRef<HTMLDivElement, ProgressTrackProps>(
  function ProgressTrack({ className, children, ...rest }, ref) {
    const ctx = useProgressContext();

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={ctx.min}
        aria-valuemax={ctx.max}
        aria-valuenow={ctx.indeterminate ? undefined : ctx.value}
        aria-label={ctx.ariaLabel}
        aria-labelledby={!ctx.ariaLabel ? ctx.labelId : undefined}
        data-state={ctx.indeterminate ? "indeterminate" : "determinate"}
        className={["asapn-progress-track", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type ProgressIndicatorProps = React.HTMLAttributes<HTMLDivElement>;

export const ProgressIndicator = React.forwardRef<HTMLDivElement, ProgressIndicatorProps>(
  function ProgressIndicator({ className, style, ...rest }, ref) {
    const ctx = useProgressContext();

    return (
      <div
        ref={ref}
        className={["asapn-progress-indicator", className ?? ""].filter(Boolean).join(" ")}
        style={
          ctx.indeterminate
            ? style
            : {
                width: `${ctx.percentage}%`,
                ...style,
              }
        }
        {...rest}
      />
    );
  },
);

export interface CircularProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current determinate value. */
  value?: number;
  /** Minimum value bound. */
  min?: number;
  /** Maximum value bound. */
  max?: number;
  /** Size preset ("sm" | "md" | "lg") or pixel diameter. */
  size?: ProgressSize | number;
  /** Semantic color state. */
  color?: ProgressColor;
  /** Stroke width in pixels. */
  strokeWidth?: number;
  /** Starting rotation angle in degrees (default -90 = 12 o'clock). */
  rotation?: number;
  /** Displays the formatted value in the center. */
  showValue?: boolean;
  /** Marks progress as indeterminate. */
  indeterminate?: boolean;
  /** Optional caption label below the circle. */
  label?: React.ReactNode;
  /** Custom formatter for center value. */
  formatValue?: (value: number, percentage: number, min: number, max: number) => string;
  /** Accessible label for screen readers. */
  ariaLabel?: string;
}

export const CircularProgress = React.forwardRef<HTMLDivElement, CircularProgressProps>(
  function CircularProgress(
    {
      value = 0,
      min = 0,
      max = 100,
      size = "md",
      color = "primary",
      strokeWidth = 5,
      rotation = -90,
      showValue = false,
      indeterminate = false,
      label,
      formatValue,
      ariaLabel,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) {
    const labelId = React.useId();
    const { value: clamped, min: safeMin, max: safeMax, percentage, formattedValue } = useProgress({
      value,
      min,
      max,
      indeterminate,
      formatValue,
    });

    const sizeClass = typeof size === "string" ? `asapn-progress-${size}` : "asapn-progress-md";
    const viewSize = 48;
    const safeStroke = Math.max(2, Math.min(12, strokeWidth));
    const radius = (viewSize - safeStroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = indeterminate
      ? circumference * 0.72
      : circumference - (percentage / 100) * circumference;

    const customSizeStyle =
      typeof size === "number"
        ? ({ "--_pgs-circle-size": `${size}px`, ...style } as React.CSSProperties)
        : style;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={safeMin}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-label={rest["aria-label"] ?? ariaLabel ?? (typeof label === "string" ? label : undefined)}
        aria-labelledby={label ? labelId : undefined}
        data-state={indeterminate ? "indeterminate" : "determinate"}
        className={[
          "asapn-progress",
          "asapn-progress-circular",
          sizeClass,
          `asapn-progress-${color}`,
          indeterminate ? "asapn-progress-circular-indeterminate" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={customSizeStyle}
        {...rest}
      >
        <div className="asapn-progress-circular-box">
          <svg
            className="asapn-progress-circular-svg"
            viewBox={`0 0 ${viewSize} ${viewSize}`}
            aria-hidden="true"
          >
            <circle
              className="asapn-progress-circular-track"
              cx={viewSize / 2}
              cy={viewSize / 2}
              r={radius}
              strokeWidth={safeStroke}
            />
            <circle
              className="asapn-progress-circular-indicator"
              cx={viewSize / 2}
              cy={viewSize / 2}
              r={radius}
              strokeWidth={safeStroke}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform={`rotate(${rotation} ${viewSize / 2} ${viewSize / 2})`}
            />
          </svg>
          {children || (showValue && !indeterminate) ? (
            <div className="asapn-progress-circular-content">
              {children ?? formattedValue}
            </div>
          ) : null}
        </div>
        {label ? (
          <span id={labelId} className="asapn-progress-label">
            {label}
          </span>
        ) : null}
      </div>
    );
  },
);

export interface ProgressSegment {
  /** Segment value (0..max). */
  value: number;
  /** Segment max (defaults to 100). */
  max?: number;
  /** Optional segment label shown in legend. */
  label?: string;
  /** Optional semantic color for this segment. */
  color?: ProgressColor;
}

export interface SegmentedProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of progress segments. */
  segments: ProgressSegment[];
  /** Size preset. */
  size?: ProgressSize;
  /** Default color when a segment does not specify its own. */
  color?: ProgressColor;
  /** Visual radius variant. */
  variant?: "default" | "rounded";
  /** Optional header label. */
  label?: React.ReactNode;
  /** Displays overall average percentage. */
  showValue?: boolean;
  /** Displays segment labels below the bar. */
  showLegend?: boolean;
  /** Accessible label for screen readers. */
  ariaLabel?: string;
}

export const SegmentedProgress = React.forwardRef<HTMLDivElement, SegmentedProgressProps>(
  function SegmentedProgress(
    {
      segments,
      size = "md",
      color = "primary",
      variant = "default",
      label,
      showValue = false,
      showLegend = false,
      ariaLabel,
      className,
      ...rest
    },
    ref,
  ) {
    const labelId = React.useId();

    const percentages = segments.map((seg) =>
      calculateProgressPercentage(seg.value, 0, seg.max ?? 100),
    );
    const overall =
      percentages.length > 0
        ? Math.round(percentages.reduce((sum, p) => sum + p, 0) / percentages.length)
        : 0;

    return (
      <div
        ref={ref}
        className={[
          "asapn-progress",
          `asapn-progress-${variant}`,
          `asapn-progress-${size}`,
          `asapn-progress-${color}`,
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        {label || showValue ? (
          <div className="asapn-progress-header">
            {label ? (
              <span id={labelId} className="asapn-progress-label">
                {label}
              </span>
            ) : (
              <span />
            )}
            {showValue ? <span className="asapn-progress-value">{overall}%</span> : null}
          </div>
        ) : null}

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overall}
          aria-label={rest["aria-label"] ?? ariaLabel ?? (typeof label === "string" ? label : undefined)}
          aria-labelledby={label ? labelId : undefined}
          className="asapn-progress-segments"
        >
          {segments.map((seg, idx) => {
            const pct = percentages[idx] ?? 0;
            const segColor = seg.color ?? color;
            return (
              <div key={idx} className="asapn-progress-segment" title={seg.label}>
                <div
                  className={`asapn-progress-segment-fill asapn-progress-segment-fill-${segColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            );
          })}
        </div>

        {showLegend && segments.some((s) => s.label) ? (
          <div className="asapn-progress-segment-legend">
            {segments.map((seg, idx) =>
              seg.label ? (
                <span key={idx} className="asapn-progress-segment-legend-item">
                  <span>{seg.label}</span>
                  <strong>{Math.round(percentages[idx] ?? 0)}%</strong>
                </span>
              ) : null,
            )}
          </div>
        ) : null}
      </div>
    );
  },
);
