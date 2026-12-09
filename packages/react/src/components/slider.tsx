"use client";

import * as React from "react";

export type SliderVariant =
  | "default"
  | "filled"
  | "outlined"
  | "stepped"
  | "segmented"
  | "labeled";

export type SliderSize = "sm" | "md" | "lg";

export type SliderColor = "primary" | "secondary" | "success" | "warning" | "danger";

export type SliderOrientation = "horizontal" | "vertical";

export type SliderValue = number | [number, number];

export type SliderMarkInput = number | { value: number; label?: React.ReactNode };

export interface SliderClassOptions {
  variant?: SliderVariant;
  size?: SliderSize;
  color?: SliderColor;
  orientation?: SliderOrientation;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

export function getSliderClassName({
  variant = "default",
  size = "md",
  color = "primary",
  orientation = "horizontal",
  disabled = false,
  readOnly = false,
  className,
}: SliderClassOptions = {}): string {
  return [
    "asapn-slider",
    `asapn-slider-${variant}`,
    `asapn-slider-${size}`,
    `asapn-slider-${color}`,
    `asapn-slider-${orientation}`,
    disabled ? "asapn-slider-disabled" : "",
    readOnly ? "asapn-slider-readonly" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

function getDecimalPlaces(num: number): number {
  const str = String(num);
  const dotIdx = str.indexOf(".");
  return dotIdx === -1 ? 0 : str.length - dotIdx - 1;
}

export function clampSliderNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function roundToStep(value: number, min: number, max: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  const clamped = clampSliderNumber(value, min, max);
  const stepped = min + Math.round((clamped - min) / safeStep) * safeStep;
  const precision = Math.max(getDecimalPlaces(min), getDecimalPlaces(safeStep));
  const rounded = Number(stepped.toFixed(precision));
  return clampSliderNumber(rounded, min, max);
}

export function valueToPercent(
  value: number,
  min: number,
  max: number,
  reversed = false,
): number {
  if (max <= min) return 0;
  const pct = ((clampSliderNumber(value, min, max) - min) / (max - min)) * 100;
  return reversed ? 100 - pct : pct;
}

export function applyRangeConstraints(
  nextRange: [number, number],
  changedIndex: 0 | 1,
  {
    min,
    max,
    step,
    minDistance = 0,
    maxDistance,
    disableThumbCrossing = true,
  }: {
    min: number;
    max: number;
    step: number;
    minDistance?: number;
    maxDistance?: number;
    disableThumbCrossing?: boolean;
  },
): [number, number] {
  let [low, high] = nextRange;
  low = roundToStep(low, min, max, step);
  high = roundToStep(high, min, max, step);

  if (disableThumbCrossing) {
    if (changedIndex === 0 && low > high - minDistance) {
      low = roundToStep(high - minDistance, min, max, step);
    } else if (changedIndex === 1 && high < low + minDistance) {
      high = roundToStep(low + minDistance, min, max, step);
    }
  } else if (low > high) {
    [low, high] = [high, low];
  }

  if (maxDistance !== undefined && high - low > maxDistance) {
    if (changedIndex === 0) {
      low = roundToStep(high - maxDistance, min, max, step);
    } else {
      high = roundToStep(low + maxDistance, min, max, step);
    }
  }

  return [low, high];
}

export interface UseSliderOptions {
  value?: SliderValue;
  defaultValue?: SliderValue;
  onValueChange?: (value: SliderValue) => void;
  onValueCommit?: (value: SliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  minDistance?: number;
  maxDistance?: number;
  disableThumbCrossing?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

export function useSlider({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  minDistance = 0,
  maxDistance,
  disableThumbCrossing = true,
  disabled = false,
  readOnly = false,
}: UseSliderOptions = {}) {
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState<SliderValue>(defaultValue);
  const raw = isControlled ? valueProp : internal;
  const isRange = Array.isArray(raw);

  const values: number[] = React.useMemo(() => {
    if (Array.isArray(raw)) {
      return [
        roundToStep(raw[0], min, max, step),
        roundToStep(raw[1], min, max, step),
      ];
    }
    return [roundToStep(raw, min, max, step)];
  }, [raw, min, max, step]);

  const emitChange = React.useCallback(
    (next: number[]) => {
      const payload: SliderValue = isRange ? [next[0], next[1]] : next[0];
      if (!isControlled) setInternal(payload);
      onValueChange?.(payload);
      return payload;
    },
    [isControlled, isRange, onValueChange],
  );

  const updateThumb = React.useCallback(
    (index: 0 | 1, nextRaw: number, commit = false) => {
      if (disabled || readOnly) return;
      const snapped = roundToStep(nextRaw, min, max, step);
      let nextArr: number[];
      if (isRange) {
        const pair: [number, number] = [values[0], values[1]];
        pair[index] = snapped;
        nextArr = applyRangeConstraints(pair, index, {
          min,
          max,
          step,
          minDistance,
          maxDistance,
          disableThumbCrossing,
        });
      } else {
        nextArr = [snapped];
      }
      const payload = emitChange(nextArr);
      if (commit) onValueCommit?.(payload);
    },
    [
      disabled,
      readOnly,
      min,
      max,
      step,
      isRange,
      values,
      minDistance,
      maxDistance,
      disableThumbCrossing,
      emitChange,
      onValueCommit,
    ],
  );

  const commitCurrent = React.useCallback(() => {
    if (disabled || readOnly) return;
    const payload: SliderValue = isRange ? [values[0], values[1]] : values[0];
    onValueCommit?.(payload);
  }, [disabled, readOnly, isRange, values, onValueCommit]);

  return {
    values,
    isRange,
    updateThumb,
    commitCurrent,
  };
}

interface SliderContextValue {
  min: number;
  max: number;
  step: number;
  orientation: SliderOrientation;
  reversed: boolean;
  disabled: boolean;
  readOnly: boolean;
  values: number[];
  isRange: boolean;
  showTooltip: boolean;
  formatValue: (val: number) => string;
  updateThumb: (index: 0 | 1, nextRaw: number, commit?: boolean) => void;
  commitCurrent: () => void;
  draggingIndex: number | null;
  setDraggingIndex: (idx: number | null) => void;
  thumbSize?: number | string;
}

const SliderContext = React.createContext<SliderContextValue | null>(null);

function useSliderContext(): SliderContextValue {
  const ctx = React.useContext(SliderContext);
  if (!ctx) throw new Error("Slider subcomponents must be used within <Slider>.");
  return ctx;
}

export type SliderLabelProps = React.HTMLAttributes<HTMLSpanElement>;

export const SliderLabel = React.forwardRef<HTMLSpanElement, SliderLabelProps>(
  function SliderLabel({ className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={["asapn-slider-label", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

export type SliderTooltipProps = React.HTMLAttributes<HTMLSpanElement>;

export const SliderTooltip = React.forwardRef<HTMLSpanElement, SliderTooltipProps>(
  function SliderTooltip({ className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={["asapn-slider-tooltip", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

export interface SliderMarkProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: number;
  label?: React.ReactNode;
}

export const SliderMark = React.forwardRef<HTMLButtonElement, SliderMarkProps>(
  function SliderMark({ value, label, className, style, ...rest }, ref) {
    const ctx = useSliderContext();
    const pct = valueToPercent(value, ctx.min, ctx.max, ctx.reversed);
    const active = ctx.isRange
      ? value >= ctx.values[0] && value <= ctx.values[1]
      : value <= ctx.values[0];

    return (
      <button
        ref={ref}
        type="button"
        data-active={active ? "true" : undefined}
        className={["asapn-slider-mark", className ?? ""].filter(Boolean).join(" ")}
        style={{ left: `${pct}%`, ...style }}
        onClick={() => ctx.updateThumb(0, value, true)}
        {...rest}
      >
        <span className="asapn-slider-mark-dot" />
        <span>{label ?? ctx.formatValue(value)}</span>
      </button>
    );
  },
);

export interface SliderRangeProps extends React.HTMLAttributes<HTMLDivElement> {
  startPct?: number;
  endPct?: number;
}

export const SliderRange = React.forwardRef<HTMLDivElement, SliderRangeProps>(
  function SliderRange({ startPct, endPct, className, style, ...rest }, ref) {
    const ctx = useSliderContext();
    const p0 = valueToPercent(ctx.values[0], ctx.min, ctx.max, ctx.reversed);
    const p1 = ctx.isRange
      ? valueToPercent(ctx.values[1], ctx.min, ctx.max, ctx.reversed)
      : p0;

    const minP = startPct ?? (ctx.isRange ? Math.min(p0, p1) : ctx.reversed ? p0 : 0);
    const maxP = endPct ?? (ctx.isRange ? Math.max(p0, p1) : ctx.reversed ? 100 : p0);

    const rangeStyle: React.CSSProperties =
      ctx.orientation === "vertical"
        ? { bottom: `${minP}%`, height: `${Math.max(0, maxP - minP)}%`, ...style }
        : { left: `${minP}%`, width: `${Math.max(0, maxP - minP)}%`, ...style };

    return (
      <div
        ref={ref}
        className={["asapn-slider-range", className ?? ""].filter(Boolean).join(" ")}
        style={rangeStyle}
        {...rest}
      />
    );
  },
);

export type SliderTrackProps = React.HTMLAttributes<HTMLDivElement>;

export const SliderTrack = React.forwardRef<HTMLDivElement, SliderTrackProps>(
  function SliderTrack({ className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={["asapn-slider-track", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export interface SliderThumbProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  index?: 0 | 1;
}

export const SliderThumb = React.forwardRef<HTMLButtonElement, SliderThumbProps>(
  function SliderThumb({ index = 0, className, style, ...rest }, ref) {
    const ctx = useSliderContext();
    const val = ctx.values[index] ?? ctx.min;
    const pct = valueToPercent(val, ctx.min, ctx.max, ctx.reversed);
    const isDragging = ctx.draggingIndex === index;

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (ctx.disabled || ctx.readOnly) return;
      const dir = ctx.reversed ? -1 : 1;
      let next: number | null = null;

      if (event.key === "ArrowRight" || event.key === "ArrowUp") next = val + ctx.step * dir;
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = val - ctx.step * dir;
      else if (event.key === "PageUp") next = val + ctx.step * 10 * dir;
      else if (event.key === "PageDown") next = val - ctx.step * 10 * dir;
      else if (event.key === "Home") next = ctx.min;
      else if (event.key === "End") next = ctx.max;

      if (next !== null) {
        event.preventDefault();
        ctx.updateThumb(index, next, true);
      }
    };

    const posStyle: React.CSSProperties =
      ctx.orientation === "vertical"
        ? { bottom: `${pct}%`, ...style }
        : { left: `${pct}%`, ...style };

    return (
      <button
        ref={ref}
        type="button"
        role="slider"
        tabIndex={ctx.disabled ? -1 : 0}
        disabled={ctx.disabled}
        aria-valuemin={ctx.min}
        aria-valuemax={ctx.max}
        aria-valuenow={val}
        aria-valuetext={ctx.formatValue(val)}
        aria-orientation={ctx.orientation}
        aria-disabled={ctx.disabled || undefined}
        aria-readonly={ctx.readOnly || undefined}
        data-dragging={isDragging ? "true" : undefined}
        className={["asapn-slider-thumb", className ?? ""].filter(Boolean).join(" ")}
        style={posStyle}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {ctx.showTooltip ? <SliderTooltip>{ctx.formatValue(val)}</SliderTooltip> : null}
      </button>
    );
  },
);

export interface SliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  value?: SliderValue;
  defaultValue?: SliderValue;
  onValueChange?: (value: SliderValue) => void;
  onValueCommit?: (value: SliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  orientation?: SliderOrientation;
  variant?: SliderVariant;
  size?: SliderSize;
  color?: SliderColor;
  marks?: SliderMarkInput[];
  label?: React.ReactNode;
  showValue?: boolean;
  showTooltip?: boolean;
  formatValue?: (value: number) => string;
  minDistance?: number;
  maxDistance?: number;
  disableThumbCrossing?: boolean;
  reversed?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  trackThickness?: number | string;
  thumbSize?: number | string;
  ariaLabel?: string;
  thumbLabels?: [string, string];
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value,
    defaultValue = 0,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    orientation = "horizontal",
    variant = "default",
    size = "md",
    color = "primary",
    marks,
    label,
    showValue = false,
    showTooltip = false,
    formatValue = (v) => String(v),
    minDistance = 0,
    maxDistance,
    disableThumbCrossing = true,
    reversed = false,
    disabled = false,
    readOnly = false,
    trackThickness,
    thumbSize,
    ariaLabel,
    thumbLabels = ["Minimum value", "Maximum value"],
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const slider = useSlider({
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min,
    max,
    step,
    minDistance,
    maxDistance,
    disableThumbCrossing,
    disabled,
    readOnly,
  });

  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const controlRef = React.useRef<HTMLDivElement>(null);
  const labelId = React.useId();

  const pointerToValue = React.useCallback(
    (clientX: number, clientY: number): number => {
      const rect = controlRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return min;
      let ratio =
        orientation === "vertical"
          ? 1 - (clientY - rect.top) / rect.height
          : (clientX - rect.left) / rect.width;
      ratio = Math.min(1, Math.max(0, ratio));
      if (reversed) ratio = 1 - ratio;
      return min + ratio * (max - min);
    },
    [min, max, orientation, reversed],
  );

  const activeThumbRef = React.useRef<0 | 1>(0);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || readOnly) return;
    const rawVal = pointerToValue(event.clientX, event.clientY);
    let idx: 0 | 1 = 0;
    if (slider.isRange) {
      const d0 = Math.abs(rawVal - slider.values[0]);
      const d1 = Math.abs(rawVal - slider.values[1]);
      idx = d1 < d0 ? 1 : 0;
    }
    activeThumbRef.current = idx;
    setDraggingIndex(idx);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    slider.updateThumb(idx, rawVal, false);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (draggingIndex === null || disabled || readOnly) return;
    const rawVal = pointerToValue(event.clientX, event.clientY);
    slider.updateThumb(activeThumbRef.current, rawVal, false);
  };

  const handlePointerEnd = () => {
    if (draggingIndex === null) return;
    setDraggingIndex(null);
    slider.commitCurrent();
  };

  const ctxValue = React.useMemo<SliderContextValue>(
    () => ({
      min,
      max,
      step,
      orientation,
      reversed,
      disabled,
      readOnly,
      values: slider.values,
      isRange: slider.isRange,
      showTooltip,
      formatValue,
      updateThumb: slider.updateThumb,
      commitCurrent: slider.commitCurrent,
      draggingIndex,
      setDraggingIndex,
      thumbSize,
    }),
    [
      min,
      max,
      step,
      orientation,
      reversed,
      disabled,
      readOnly,
      slider.values,
      slider.isRange,
      showTooltip,
      formatValue,
      slider.updateThumb,
      slider.commitCurrent,
      draggingIndex,
      thumbSize,
    ],
  );

  const customStyle: React.CSSProperties = {
    ...(trackThickness !== undefined
      ? {
          "--_sl-track-size":
            typeof trackThickness === "number" ? `${trackThickness}px` : trackThickness,
        }
      : {}),
    ...(thumbSize !== undefined
      ? { "--_sl-thumb-size": typeof thumbSize === "number" ? `${thumbSize}px` : thumbSize }
      : {}),
    ...style,
  } as React.CSSProperties;

  const formattedSummary = slider.isRange
    ? `${formatValue(slider.values[0])} – ${formatValue(slider.values[1])}`
    : formatValue(slider.values[0]);

  return (
    <SliderContext.Provider value={ctxValue}>
      <div
        ref={ref}
        className={getSliderClassName({
          variant,
          size,
          color,
          orientation,
          disabled,
          readOnly,
          className,
        })}
        style={customStyle}
        {...rest}
      >
        {label || showValue ? (
          <div className="asapn-slider-header">
            {label ? <SliderLabel id={labelId}>{label}</SliderLabel> : <span />}
            {showValue ? <span className="asapn-slider-value">{formattedSummary}</span> : null}
          </div>
        ) : null}

        <div
          ref={controlRef}
          className="asapn-slider-control"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          {children ?? (
            <>
              <SliderTrack>
                <SliderRange />
              </SliderTrack>
              <SliderThumb
                index={0}
                aria-label={
                  slider.isRange
                    ? thumbLabels[0]
                    : (ariaLabel ?? (typeof label === "string" ? label : "Slider value"))
                }
                aria-labelledby={!slider.isRange && label ? labelId : undefined}
              />
              {slider.isRange ? <SliderThumb index={1} aria-label={thumbLabels[1]} /> : null}
            </>
          )}
        </div>

        {marks && marks.length > 0 && orientation === "horizontal" ? (
          <div className="asapn-slider-marks">
            {marks.map((m) => {
              const mVal = typeof m === "number" ? m : m.value;
              const mLabel = typeof m === "number" ? undefined : m.label;
              return <SliderMark key={mVal} value={mVal} label={mLabel} />;
            })}
          </div>
        ) : null}
      </div>
    </SliderContext.Provider>
  );
});
