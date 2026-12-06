"use client";

import * as React from "react";
import { getButtonClassName, type ButtonSize, type ButtonVariant } from "./button.js";

export type SpinnerVariant =
  | "circular"
  | "dots"
  | "pulse"
  | "ring"
  | "bars"
  | "dual-ring"
  | "orbit"
  | "custom";

export type SpinnerSize = "sm" | "md" | "lg" | "xl";

export type SpinnerColor =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

export type SpinnerSpeed = "slow" | "normal" | "fast";

export type LoaderAlignment = "start" | "center" | "end";

export interface SpinnerClassOptions {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  color?: SpinnerColor;
  speed?: SpinnerSpeed;
  className?: string;
}

export function getSpinnerClassName({
  variant = "circular",
  size = "md",
  color = "primary",
  speed = "normal",
  className,
}: SpinnerClassOptions = {}): string {
  return [
    "asapn-spinner",
    `asapn-spinner-${variant}`,
    `asapn-spinner-${size}`,
    `asapn-spinner-${color}`,
    `asapn-spinner-speed-${speed}`,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export interface UseLoadingOptions {
  /** Target visibility state. */
  visible?: boolean;
  /** Delay in ms before showing the loader. */
  delay?: number;
  /** Minimum duration in ms to keep the loader visible once shown. */
  minDuration?: number;
}

export function useLoading({
  visible = true,
  delay = 0,
  minDuration = 0,
}: UseLoadingOptions = {}): { isVisible: boolean } {
  const [isVisible, setIsVisible] = React.useState<boolean>(() =>
    visible && delay <= 0 ? true : false,
  );
  const shownAtRef = React.useRef<number | null>(visible && delay <= 0 ? Date.now() : null);
  const delayTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const minTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const clearTimers = () => {
      if (delayTimerRef.current !== null) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (minTimerRef.current !== null) {
        clearTimeout(minTimerRef.current);
        minTimerRef.current = null;
      }
    };

    clearTimers();

    if (visible) {
      if (isVisible) {
        return clearTimers;
      }
      if (delay > 0) {
        delayTimerRef.current = setTimeout(() => {
          shownAtRef.current = Date.now();
          setIsVisible(true);
        }, delay);
      } else {
        shownAtRef.current = Date.now();
        setIsVisible(true);
      }
    } else if (isVisible) {
      const elapsed = shownAtRef.current !== null ? Date.now() - shownAtRef.current : minDuration;
      const remaining = Math.max(0, minDuration - elapsed);
      if (remaining > 0) {
        minTimerRef.current = setTimeout(() => {
          shownAtRef.current = null;
          setIsVisible(false);
        }, remaining);
      } else {
        shownAtRef.current = null;
        setIsVisible(false);
      }
    }

    return clearTimers;
  }, [visible, delay, minDuration, isVisible]);

  return { isVisible };
}

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Visual spinner variant. */
  variant?: SpinnerVariant;
  /** Size preset. */
  size?: SpinnerSize;
  /** Semantic color variant. */
  color?: SpinnerColor;
  /** Animation speed preset. */
  speed?: SpinnerSpeed;
  /** Custom stroke/border thickness (number in px or CSS length). */
  thickness?: number | string;
  /** Optional visible loading label. */
  label?: React.ReactNode;
  /** Accessible label when no visible text is rendered. */
  ariaLabel?: string;
}

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  {
    variant = "circular",
    size = "md",
    color = "primary",
    speed = "normal",
    thickness,
    label,
    ariaLabel = "Loading",
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const spinnerClass = getSpinnerClassName({ variant, size, color, speed, className });
  const customStyle =
    thickness !== undefined
      ? ({
          "--_sp-thickness": typeof thickness === "number" ? `${thickness}px` : thickness,
          ...style,
        } as React.CSSProperties)
      : style;

  const renderGraphic = () => {
    if (variant === "custom") {
      return (
        <span className="asapn-spinner-graphic" aria-hidden="true">
          {children}
        </span>
      );
    }

    if (variant === "dots") {
      return (
        <span className="asapn-spinner-graphic" aria-hidden="true">
          <span className="asapn-spinner-dot" />
          <span className="asapn-spinner-dot" />
          <span className="asapn-spinner-dot" />
        </span>
      );
    }

    if (variant === "bars") {
      return (
        <span className="asapn-spinner-graphic" aria-hidden="true">
          <span className="asapn-spinner-bar" />
          <span className="asapn-spinner-bar" />
          <span className="asapn-spinner-bar" />
          <span className="asapn-spinner-bar" />
        </span>
      );
    }

    if (variant === "orbit") {
      return (
        <span className="asapn-spinner-graphic" aria-hidden="true">
          <span className="asapn-spinner-orbit-dot" />
        </span>
      );
    }

    return <span className="asapn-spinner-graphic" aria-hidden="true" />;
  };

  return (
    <span
      ref={ref}
      role="status"
      aria-live="polite"
      aria-label={label ? undefined : (rest["aria-label"] ?? ariaLabel)}
      className={spinnerClass}
      style={customStyle}
      {...rest}
    >
      {renderGraphic()}
      {label ? <span className="asapn-spinner-label">{label}</span> : null}
    </span>
  );
});

export interface LoaderProps extends Omit<SpinnerProps, "label"> {
  /** Controls loader visibility. */
  visible?: boolean;
  /** Delay in ms before appearing. */
  delay?: number;
  /** Minimum display duration in ms once shown. */
  minDuration?: number;
  /** Alignment inside the container. */
  align?: LoaderAlignment;
  /** Renders inline instead of full-width block. */
  inline?: boolean;
  /** Optional visible loading text. */
  label?: React.ReactNode;
}

export const Loader = React.forwardRef<HTMLDivElement, LoaderProps>(function Loader(
  {
    visible = true,
    delay = 0,
    minDuration = 0,
    align = "center",
    inline = false,
    variant = "circular",
    size = "md",
    color = "primary",
    speed = "normal",
    thickness,
    label,
    ariaLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { isVisible } = useLoading({ visible, delay, minDuration });
  if (!isVisible) return null;

  return (
    <div
      ref={ref}
      className={[
        "asapn-loader",
        inline ? "asapn-loader-inline" : "",
        `asapn-loader-align-${align}`,
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <Spinner
        variant={variant}
        size={size}
        color={color}
        speed={speed}
        thickness={thickness}
        label={label}
        ariaLabel={ariaLabel}
      >
        {children}
      </Spinner>
    </div>
  );
});

export interface InlineLoaderProps extends Omit<LoaderProps, "inline"> {}

export const InlineLoader = React.forwardRef<HTMLDivElement, InlineLoaderProps>(
  function InlineLoader(props, ref) {
    return <Loader ref={ref} inline size="sm" {...props} />;
  },
);

export interface LoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controls overlay visibility. */
  visible?: boolean;
  /** Delay in ms before showing overlay. */
  delay?: number;
  /** Minimum display duration in ms. */
  minDuration?: number;
  /** Renders a backdrop behind the spinner. */
  backdrop?: boolean;
  /** Optional custom backdrop opacity (0..1). */
  backdropOpacity?: number;
  /** Spinner variant. */
  variant?: SpinnerVariant;
  /** Spinner size. */
  size?: SpinnerSize;
  /** Spinner color. */
  color?: SpinnerColor;
  /** Optional loading label. */
  label?: React.ReactNode;
}

export const LoadingOverlay = React.forwardRef<HTMLDivElement, LoadingOverlayProps>(
  function LoadingOverlay(
    {
      visible = true,
      delay = 0,
      minDuration = 0,
      backdrop = true,
      backdropOpacity,
      variant = "circular",
      size = "lg",
      color = "primary",
      label = "Loading...",
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const { isVisible } = useLoading({ visible, delay, minDuration });

    const overlayStyle: React.CSSProperties | undefined =
      backdrop && backdropOpacity !== undefined
        ? { backgroundColor: `rgba(13, 14, 20, ${backdropOpacity})` }
        : undefined;

    return (
      <div
        ref={ref}
        aria-busy={isVisible || undefined}
        className={["asapn-loader-overlay-wrap", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
        {isVisible ? (
          <div
            className={["asapn-loader-overlay", backdrop ? "asapn-loader-backdrop" : ""]
              .filter(Boolean)
              .join(" ")}
            style={overlayStyle}
          >
            <Spinner variant={variant} size={size} color={color} label={label} />
          </div>
        ) : null}
      </div>
    );
  },
);

export interface PageLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controls full-page loader visibility. */
  visible?: boolean;
  /** Delay in ms before showing. */
  delay?: number;
  /** Minimum display duration in ms. */
  minDuration?: number;
  /** Renders a full-screen backdrop. */
  backdrop?: boolean;
  /** Custom backdrop opacity (0..1). */
  backdropOpacity?: number;
  /** Spinner variant. */
  variant?: SpinnerVariant;
  /** Spinner size. */
  size?: SpinnerSize;
  /** Spinner color. */
  color?: SpinnerColor;
  /** Optional loading label. */
  label?: React.ReactNode;
}

export const PageLoader = React.forwardRef<HTMLDivElement, PageLoaderProps>(function PageLoader(
  {
    visible = true,
    delay = 0,
    minDuration = 0,
    backdrop = true,
    backdropOpacity,
    variant = "circular",
    size = "xl",
    color = "primary",
    label = "Loading...",
    className,
    style,
    ...rest
  },
  ref,
) {
  const { isVisible } = useLoading({ visible, delay, minDuration });
  if (!isVisible) return null;

  const customStyle: React.CSSProperties | undefined =
    backdrop && backdropOpacity !== undefined
      ? { backgroundColor: `rgba(13, 14, 20, ${backdropOpacity})`, ...style }
      : style;

  return (
    <div
      ref={ref}
      aria-busy="true"
      className={[
        "asapn-loader-page",
        backdrop ? "asapn-loader-backdrop" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={customStyle}
      {...rest}
    >
      <Spinner variant={variant} size={size} color={color} label={label} />
    </div>
  );
});

export interface ButtonLoaderProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shows spinner and disables button interaction when true. */
  loading?: boolean;
  /** Optional replacement text while loading. */
  loadingText?: React.ReactNode;
  /** Button visual variant. */
  variant?: ButtonVariant;
  /** Button size. */
  size?: ButtonSize;
  /** Spinner variant inside the button. */
  spinnerVariant?: SpinnerVariant;
}

export const ButtonLoader = React.forwardRef<HTMLButtonElement, ButtonLoaderProps>(
  function ButtonLoader(
    {
      loading = false,
      loadingText,
      variant = "primary",
      size = "md",
      spinnerVariant = "circular",
      disabled,
      type = "button",
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const isDisabled = Boolean(disabled || loading);
    const btnClass = getButtonClassName({
      variant,
      size,
      loading,
      className,
    });

    const spinnerColor: SpinnerColor =
      variant === "primary" || variant === "danger" || variant === "success"
        ? "neutral"
        : "primary";

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        className={btnClass}
        {...rest}
      >
        {loading ? (
          <Spinner variant={spinnerVariant} size="sm" color={spinnerColor} ariaLabel="Submitting" />
        ) : null}
        <span>{loading && loadingText !== undefined ? loadingText : children}</span>
      </button>
    );
  },
);
