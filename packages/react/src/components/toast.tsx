"use client";

import * as React from "react";

export type ToastVariant =
  | "default"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading"
  | "custom";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ToastSize = "sm" | "md" | "lg";

export type ToastOrder = "newest" | "oldest";

export interface ToastActionConfig {
  label: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
}

export interface ToastOptions {
  /** Optional stable ID. Reusing an existing ID updates that toast instead of duplicating. */
  id?: string;
  /** Visual & semantic variant. */
  variant?: ToastVariant;
  /** Size preset. */
  size?: ToastSize;
  /** Toast heading. */
  title?: React.ReactNode;
  /** Toast body text. */
  description?: React.ReactNode;
  /** Auto-dismiss duration in ms. Use 0 for persistent toasts. */
  duration?: number;
  /** Viewport position override. */
  position?: ToastPosition;
  /** Optional action button configuration. */
  action?: ToastActionConfig;
  /** Shows close button when true (default true). */
  dismissible?: boolean;
  /** Custom leading icon, or false to hide. */
  icon?: React.ReactNode | false;
  /** Shows auto-dismiss progress bar when duration > 0. */
  showProgress?: boolean;
  /** Dismisses toast when clicked. */
  closeOnClick?: boolean;
  /** Screen-reader politeness override. */
  politeness?: "polite" | "assertive";
  /** Custom inner content for custom toasts. */
  content?: React.ReactNode;
  /** Callback fired when toast is dismissed. */
  onDismiss?: (id: string) => void;
}

export interface ToastRecord extends ToastOptions {
  id: string;
  variant: ToastVariant;
  size: ToastSize;
  duration: number;
  dismissible: boolean;
  createdAt: number;
}

export interface ToastClassOptions {
  variant?: ToastVariant;
  size?: ToastSize;
  className?: string;
}

export function getToastClassName({
  variant = "default",
  size = "md",
  className,
}: ToastClassOptions = {}): string {
  return [
    "asapn-toast",
    `asapn-toast-${variant}`,
    `asapn-toast-${size}`,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function getToastViewportClassName(position: ToastPosition = "bottom-right"): string {
  return `asapn-toast-viewport asapn-toast-${position}`;
}

export function getToastRole(
  variant: ToastVariant = "default",
  politeness?: "polite" | "assertive",
): "alert" | "status" {
  if (politeness === "assertive") return "alert";
  if (politeness === "polite") return "status";
  return variant === "error" ? "alert" : "status";
}

const DEFAULT_DURATION = 4500;
let toastCounter = 0;

function generateToastId(): string {
  toastCounter += 1;
  return `asapn-toast-${toastCounter}`;
}

function normalizeInput(
  messageOrOptions: React.ReactNode | ToastOptions,
  extra?: ToastOptions,
): ToastOptions {
  if (
    typeof messageOrOptions === "object" &&
    messageOrOptions !== null &&
    !React.isValidElement(messageOrOptions)
  ) {
    return { ...(messageOrOptions as ToastOptions), ...extra };
  }
  return { title: messageOrOptions as React.ReactNode, ...extra };
}

export function createToastStore() {
  let toasts: ToastRecord[] = [];
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const getSnapshot = () => toasts;

  const add = (options: ToastOptions): string => {
    const id = options.id ?? generateToastId();
    const existingIndex = toasts.findIndex((item) => item.id === id);
    const variant = options.variant ?? "default";
    const defaultDuration = variant === "loading" ? 0 : DEFAULT_DURATION;

    if (existingIndex !== -1) {
      const existing = toasts[existingIndex];
      const updated: ToastRecord = {
        ...existing,
        ...options,
        id,
        variant,
        size: options.size ?? existing.size,
        duration: options.duration ?? defaultDuration,
        dismissible: options.dismissible ?? existing.dismissible,
      };
      toasts = [
        ...toasts.slice(0, existingIndex),
        updated,
        ...toasts.slice(existingIndex + 1),
      ];
      emit();
      return id;
    }

    const record: ToastRecord = {
      ...options,
      id,
      variant,
      size: options.size ?? "md",
      duration: options.duration ?? defaultDuration,
      dismissible: options.dismissible ?? true,
      createdAt: Date.now(),
    };

    toasts = [...toasts, record];
    emit();
    return id;
  };

  const update = (id: string, patch: ToastOptions) => {
    const idx = toasts.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const prev = toasts[idx];
    const nextVariant = patch.variant ?? prev.variant;
    const nextDuration =
      patch.duration !== undefined
        ? patch.duration
        : prev.variant === "loading" && nextVariant !== "loading"
          ? DEFAULT_DURATION
          : prev.duration;

    const updated: ToastRecord = {
      ...prev,
      ...patch,
      id,
      variant: nextVariant,
      duration: nextDuration,
    };
    toasts = [...toasts.slice(0, idx), updated, ...toasts.slice(idx + 1)];
    emit();
  };

  const dismiss = (id?: string) => {
    if (id === undefined) {
      const prev = toasts;
      toasts = [];
      emit();
      for (const item of prev) {
        item.onDismiss?.(item.id);
      }
      return;
    }

    const target = toasts.find((item) => item.id === id);
    if (!target) return;
    toasts = toasts.filter((item) => item.id !== id);
    emit();
    target.onDismiss?.(id);
  };

  const clear = () => {
    toasts = [];
    emit();
  };

  return { subscribe, getSnapshot, add, update, dismiss, clear };
}

export const defaultToastStore = createToastStore();

export interface ToastPromiseMessages<T> {
  loading: React.ReactNode | ToastOptions;
  success: React.ReactNode | ((data: T) => React.ReactNode | ToastOptions);
  error: React.ReactNode | ((error: unknown) => React.ReactNode | ToastOptions);
}

export interface ToastApi {
  (messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions): string;
  success: (messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions) => string;
  error: (messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions) => string;
  warning: (messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions) => string;
  info: (messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions) => string;
  loading: (messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions) => string;
  custom: (options: ToastOptions) => string;
  update: (id: string, patch: ToastOptions) => void;
  dismiss: (id?: string) => void;
  promise: <T>(
    promise: Promise<T> | (() => Promise<T>),
    messages: ToastPromiseMessages<T>,
    options?: ToastOptions,
  ) => Promise<T>;
}

function createToastApi(store = defaultToastStore): ToastApi {
  const fn = ((messageOrOptions: React.ReactNode | ToastOptions, options?: ToastOptions) =>
    store.add(normalizeInput(messageOrOptions, options))) as ToastApi;

  fn.success = (msg, opts) =>
    store.add({ ...normalizeInput(msg, opts), variant: "success" });
  fn.error = (msg, opts) =>
    store.add({ ...normalizeInput(msg, opts), variant: "error" });
  fn.warning = (msg, opts) =>
    store.add({ ...normalizeInput(msg, opts), variant: "warning" });
  fn.info = (msg, opts) =>
    store.add({ ...normalizeInput(msg, opts), variant: "info" });
  fn.loading = (msg, opts) =>
    store.add({ ...normalizeInput(msg, opts), variant: "loading", duration: opts?.duration ?? 0 });
  fn.custom = (opts) =>
    store.add({ ...opts, variant: opts.variant ?? "custom" });
  fn.update = (id, patch) => store.update(id, patch);
  fn.dismiss = (id) => store.dismiss(id);

  fn.promise = async <T,>(
    promiseOrFactory: Promise<T> | (() => Promise<T>),
    messages: ToastPromiseMessages<T>,
    options?: ToastOptions,
  ): Promise<T> => {
    const id = fn.loading(messages.loading, options);
    try {
      const target =
        typeof promiseOrFactory === "function" ? promiseOrFactory() : promiseOrFactory;
      const result = await target;
      const resolved =
        typeof messages.success === "function" ? messages.success(result) : messages.success;
      store.update(id, {
        ...normalizeInput(resolved, options),
        variant: "success",
      });
      return result;
    } catch (err) {
      const rejected =
        typeof messages.error === "function" ? messages.error(err) : messages.error;
      store.update(id, {
        ...normalizeInput(rejected, options),
        variant: "error",
      });
      throw err;
    }
  };

  return fn;
}

export const toast: ToastApi = createToastApi(defaultToastStore);

export function useToast() {
  const toasts = React.useSyncExternalStore(
    defaultToastStore.subscribe,
    defaultToastStore.getSnapshot,
    defaultToastStore.getSnapshot,
  );

  return {
    toasts,
    toast,
    dismiss: toast.dismiss,
    update: toast.update,
  };
}

function DefaultToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (variant === "error") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6" />
        <path d="m9 9 6 6" />
      </svg>
    );
  }
  if (variant === "warning") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }
  if (variant === "loading") {
    return (
      <span
        className="asapn-spinner asapn-spinner-circular asapn-spinner-sm asapn-spinner-info"
        aria-hidden="true"
      >
        <span className="asapn-spinner-graphic" />
      </span>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

interface ToastProviderContextValue {
  position: ToastPosition;
  maxVisible: number;
  order: ToastOrder;
}

const ToastProviderContext = React.createContext<ToastProviderContextValue>({
  position: "bottom-right",
  maxVisible: 5,
  order: "newest",
});

export interface ToastProviderProps {
  position?: ToastPosition;
  maxVisible?: number;
  order?: ToastOrder;
  children: React.ReactNode;
}

export function ToastProvider({
  position = "bottom-right",
  maxVisible = 5,
  order = "newest",
  children,
}: ToastProviderProps) {
  const value = React.useMemo(
    () => ({ position, maxVisible, order }),
    [position, maxVisible, order],
  );
  return <ToastProviderContext.Provider value={value}>{children}</ToastProviderContext.Provider>;
}

export interface ToastViewportProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: ToastPosition;
}

export const ToastViewport = React.forwardRef<HTMLDivElement, ToastViewportProps>(
  function ToastViewport({ position, className, children, ...rest }, ref) {
    const ctx = React.useContext(ToastProviderContext);
    const resolvedPosition = position ?? ctx.position;

    return (
      <div
        ref={ref}
        className={[getToastViewportClassName(resolvedPosition), className ?? ""]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type ToastTitleProps = React.HTMLAttributes<HTMLDivElement>;

export const ToastTitle = React.forwardRef<HTMLDivElement, ToastTitleProps>(function ToastTitle(
  { className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={["asapn-toast-title", className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      {children}
    </div>
  );
});

export type ToastDescriptionProps = React.HTMLAttributes<HTMLDivElement>;

export const ToastDescription = React.forwardRef<HTMLDivElement, ToastDescriptionProps>(
  function ToastDescription({ className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={["asapn-toast-description", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type ToastActionProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export const ToastAction = React.forwardRef<HTMLButtonElement, ToastActionProps>(
  function ToastAction({ className, type = "button", children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={["asapn-toast-action", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export interface ToastCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  ariaLabel?: string;
}

export const ToastClose = React.forwardRef<HTMLButtonElement, ToastCloseProps>(function ToastClose(
  { ariaLabel = "Dismiss notification", className, type = "button", children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={rest["aria-label"] ?? ariaLabel}
      className={["asapn-toast-close", className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      {children ?? <CloseIcon />}
    </button>
  );
});

export interface ToastProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "content"> {
  id?: string;
  variant?: ToastVariant;
  size?: ToastSize;
  title?: React.ReactNode;
  description?: React.ReactNode;
  duration?: number;
  action?: ToastActionConfig;
  dismissible?: boolean;
  icon?: React.ReactNode | false;
  showProgress?: boolean;
  closeOnClick?: boolean;
  politeness?: "polite" | "assertive";
  onDismiss?: () => void;
}

export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    id,
    variant = "default",
    size = "md",
    title,
    description,
    duration = DEFAULT_DURATION,
    action,
    dismissible = true,
    icon,
    showProgress = true,
    closeOnClick = false,
    politeness,
    onDismiss,
    className,
    children,
    ...rest
  },
  ref,
) {
  const [paused, setPaused] = React.useState(false);
  const remainingRef = React.useRef(duration);
  const startedAtRef = React.useRef<number>(Date.now());
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeStartXRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    remainingRef.current = duration;
  }, [duration, title, description, variant]);

  React.useEffect(() => {
    if (duration <= 0 || !onDismiss) return;
    if (paused) {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
      return;
    }

    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onDismiss();
    }, remainingRef.current);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [duration, paused, onDismiss]);

  const role = getToastRole(variant, politeness);
  const ariaLive = politeness ?? (role === "alert" ? "assertive" : "polite");
  const resolvedIcon =
    icon === false ? null : (icon ?? <DefaultToastIcon variant={variant} />);

  return (
    <div
      ref={ref}
      id={id}
      role={role}
      aria-live={ariaLive}
      aria-atomic="true"
      data-paused={paused ? "true" : undefined}
      className={getToastClassName({ variant, size, className })}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      onPointerDown={(event) => {
        swipeStartXRef.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (swipeStartXRef.current !== null) {
          const deltaX = Math.abs(event.clientX - swipeStartXRef.current);
          swipeStartXRef.current = null;
          if (deltaX >= 72) {
            onDismiss?.();
          }
        }
      }}
      onClick={(event) => {
        rest.onClick?.(event);
        if (closeOnClick) {
          onDismiss?.();
        }
      }}
      {...rest}
    >
      {resolvedIcon ? <span className="asapn-toast-icon">{resolvedIcon}</span> : null}

      <div className="asapn-toast-body">
        {children ?? (
          <>
            {title ? <ToastTitle>{title}</ToastTitle> : null}
            {description ? <ToastDescription>{description}</ToastDescription> : null}
            {action ? (
              <div className="asapn-toast-actions">
                <ToastAction
                  aria-label={action.ariaLabel}
                  onClick={(event) => {
                    event.stopPropagation();
                    action.onClick?.(event);
                  }}
                >
                  {action.label}
                </ToastAction>
              </div>
            ) : null}
          </>
        )}
      </div>

      {dismissible ? (
        <ToastClose
          onClick={(event) => {
            event.stopPropagation();
            onDismiss?.();
          }}
        />
      ) : null}

      {showProgress && duration > 0 ? (
        <div className="asapn-toast-progress" aria-hidden="true">
          <div
            className="asapn-toast-progress-bar"
            style={{ animationDuration: `${duration}ms` }}
          />
        </div>
      ) : null}
    </div>
  );
});

export interface ToasterProps {
  /** Default viewport position. */
  position?: ToastPosition;
  /** Maximum visible toasts at once. */
  maxVisible?: number;
  /** Stacking order ("newest" | "oldest"). */
  order?: ToastOrder;
  /** Default toast size. */
  size?: ToastSize;
  /** Shows auto-dismiss progress bar by default. */
  showProgress?: boolean;
}

export function Toaster({
  position = "bottom-right",
  maxVisible = 5,
  order = "newest",
  size = "md",
  showProgress = true,
}: ToasterProps) {
  const { toasts, dismiss } = useToast();
  if (toasts.length === 0) return null;

  const grouped = new Map<ToastPosition, ToastRecord[]>();
  for (const item of toasts) {
    const pos = item.position ?? position;
    const list = grouped.get(pos) ?? [];
    list.push(item);
    grouped.set(pos, list);
  }

  return (
    <>
      {Array.from(grouped.entries()).map(([pos, list]) => {
        const ordered = order === "newest" ? [...list].reverse() : list;
        const visible = ordered.slice(0, Math.max(1, maxVisible));

        return (
          <ToastViewport key={pos} position={pos}>
            {visible.map((item) => (
              <Toast
                key={item.id}
                variant={item.variant}
                size={item.size ?? size}
                title={item.title}
                description={item.description}
                duration={item.duration}
                action={item.action}
                dismissible={item.dismissible}
                icon={item.icon}
                showProgress={item.showProgress ?? showProgress}
                closeOnClick={item.closeOnClick}
                politeness={item.politeness}
                onDismiss={() => dismiss(item.id)}
              >
                {item.content}
              </Toast>
            ))}
          </ToastViewport>
        );
      })}
    </>
  );
}
