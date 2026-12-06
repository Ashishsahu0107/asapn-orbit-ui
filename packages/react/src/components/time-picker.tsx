"use client";

import * as React from "react";

export type TimePickerFormat = "12h" | "24h";

export type TimePickerVariant =
  | "default"
  | "inline"
  | "compact"
  | "wheel"
  | "dropdown"
  | "digital";

export type TimePickerSize = "sm" | "md" | "lg";

export interface TimeParts {
  hours: number; // 0..23
  minutes: number; // 0..59
  seconds: number; // 0..59
}

export interface TimeRangeValue {
  start: string | null;
  end: string | null;
}

export interface TimeSlot {
  value: string; // "HH:mm"
  label?: string;
  disabled?: boolean;
  durationMinutes?: number;
}

/**
 * Parses "HH:mm", "HH:mm:ss", or 12-hour "hh:mm AM/PM" strings into 24-hour TimeParts.
 */
export function parseTimeString(input?: string | null): TimeParts | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(trimmed);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] !== undefined ? Number(match[3]) : 0;
  const period = match[4]?.toUpperCase();

  if (minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) return null;

  if (period) {
    if (hours < 1 || hours > 12) return null;
    if (period === "AM") {
      hours = hours === 12 ? 0 : hours;
    } else {
      hours = hours === 12 ? 12 : hours + 12;
    }
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return { hours, minutes, seconds };
}

export function formatTimeParts(
  parts: TimeParts,
  { format = "24h", showSeconds = false }: { format?: TimePickerFormat; showSeconds?: boolean } = {},
): string {
  const mm = String(parts.minutes).padStart(2, "0");
  const ss = String(parts.seconds).padStart(2, "0");

  if (format === "12h") {
    const period = parts.hours >= 12 ? "PM" : "AM";
    const h12 = parts.hours % 12 || 12;
    const hh = String(h12).padStart(2, "0");
    return showSeconds ? `${hh}:${mm}:${ss} ${period}` : `${hh}:${mm} ${period}`;
  }

  const hh = String(parts.hours).padStart(2, "0");
  return showSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
}

export function toCanonicalTime(parts: TimeParts, showSeconds = false): string {
  return formatTimeParts(parts, { format: "24h", showSeconds });
}

export function timeToSeconds(input: string | TimeParts): number | null {
  const parts = typeof input === "string" ? parseTimeString(input) : input;
  if (!parts) return null;
  return parts.hours * 3600 + parts.minutes * 60 + parts.seconds;
}

export interface TimeDisabledOptions {
  minTime?: string;
  maxTime?: string;
  disabledTimes?: string[];
  disabledHours?: number[];
  disabledMinutes?: number[];
}

export function isTimeDisabled(parts: TimeParts, opts: TimeDisabledOptions = {}): boolean {
  const sec = timeToSeconds(parts);
  if (sec === null) return true;

  if (opts.minTime) {
    const minSec = timeToSeconds(opts.minTime);
    if (minSec !== null && sec < minSec) return true;
  }
  if (opts.maxTime) {
    const maxSec = timeToSeconds(opts.maxTime);
    if (maxSec !== null && sec > maxSec) return true;
  }
  if (opts.disabledHours?.includes(parts.hours)) return true;
  if (opts.disabledMinutes?.includes(parts.minutes)) return true;
  if (opts.disabledTimes?.some((t) => timeToSeconds(t) === sec)) return true;

  return false;
}

export function isTimeRangeValid(
  start: string,
  end: string,
  {
    allowOvernight = false,
    minDurationMinutes,
    maxDurationMinutes,
  }: {
    allowOvernight?: boolean;
    minDurationMinutes?: number;
    maxDurationMinutes?: number;
  } = {},
): boolean {
  const s = timeToSeconds(start);
  const e = timeToSeconds(end);
  if (s === null || e === null) return false;
  if (!allowOvernight && e < s) return false;

  const durationMins = allowOvernight && e < s ? (86400 - s + e) / 60 : (e - s) / 60;
  if (minDurationMinutes !== undefined && durationMins < minDurationMinutes) return false;
  if (maxDurationMinutes !== undefined && durationMins > maxDurationMinutes) return false;
  return true;
}

export function groupTimeSlotsByPeriod(
  slots: TimeSlot[],
): Array<{ period: "Morning" | "Afternoon" | "Evening"; slots: TimeSlot[] }> {
  const morning: TimeSlot[] = [];
  const afternoon: TimeSlot[] = [];
  const evening: TimeSlot[] = [];

  for (const slot of slots) {
    const parts = parseTimeString(slot.value);
    const hour = parts?.hours ?? 0;
    if (hour < 12) morning.push(slot);
    else if (hour < 17) afternoon.push(slot);
    else evening.push(slot);
  }

  const groups: Array<{ period: "Morning" | "Afternoon" | "Evening"; slots: TimeSlot[] }> = [];
  if (morning.length > 0) groups.push({ period: "Morning", slots: morning });
  if (afternoon.length > 0) groups.push({ period: "Afternoon", slots: afternoon });
  if (evening.length > 0) groups.push({ period: "Evening", slots: evening });
  return groups;
}

export function getTimePickerClassName({
  size = "md",
  className,
}: { size?: TimePickerSize; className?: string } = {}): string {
  return ["asapn-tp", `asapn-tp-${size}`, className ?? ""].filter(Boolean).join(" ");
}

function ClockSvg() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function ClearSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export interface UseTimePickerOptions {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  format?: TimePickerFormat;
  showSeconds?: boolean;
}

export function useTimePicker({
  value: valueProp,
  defaultValue = null,
  onChange,
  format = "24h",
  showSeconds = false,
}: UseTimePickerOptions = {}) {
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState<string | null>(defaultValue);
  const value = isControlled ? valueProp : internal;

  const parts = React.useMemo(() => parseTimeString(value), [value]);
  const formatted = React.useMemo(
    () => (parts ? formatTimeParts(parts, { format, showSeconds }) : ""),
    [parts, format, showSeconds],
  );

  const setValue = React.useCallback(
    (next: string | null) => {
      if (next === null) {
        if (!isControlled) setInternal(null);
        onChange?.(null);
        return;
      }
      const parsed = parseTimeString(next);
      if (!parsed) return;
      const canonical = toCanonicalTime(parsed, showSeconds);
      if (!isControlled) setInternal(canonical);
      onChange?.(canonical);
    },
    [isControlled, onChange, showSeconds],
  );

  return { value, parts, formatted, setValue };
}

export interface TimePickerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string | null;
  format?: TimePickerFormat;
  showSeconds?: boolean;
}

export function TimePickerHeader({
  value,
  format = "24h",
  showSeconds = false,
  className,
  ...rest
}: TimePickerHeaderProps) {
  const parts = parseTimeString(value);
  const label = parts ? formatTimeParts(parts, { format, showSeconds }) : "--:--";

  return (
    <div className={["asapn-tp-header", className ?? ""].filter(Boolean).join(" ")} {...rest}>
      <span>Selected time</span>
      <span>{label}</span>
    </div>
  );
}

export interface TimePickerOptionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export const TimePickerOption = React.forwardRef<HTMLButtonElement, TimePickerOptionProps>(
  function TimePickerOption({ selected = false, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        role="option"
        aria-selected={selected}
        data-selected={selected ? "true" : undefined}
        className={["asapn-tp-option", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type TimePickerColumnProps = React.HTMLAttributes<HTMLDivElement>;

export const TimePickerColumn = React.forwardRef<HTMLDivElement, TimePickerColumnProps>(
  function TimePickerColumn({ className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        role="listbox"
        className={["asapn-tp-column", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export interface TimePickerPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string | null;
  onSelectTime?: (parts: TimeParts) => void;
  variant?: TimePickerVariant;
  format?: TimePickerFormat;
  minuteStep?: number;
  secondStep?: number;
  showSeconds?: boolean;
  showPeriod?: boolean;
  minTime?: string;
  maxTime?: string;
  disabledTimes?: string[];
  disabledHours?: number[];
  disabledMinutes?: number[];
  showNow?: boolean;
  showClear?: boolean;
  onClear?: () => void;
}

export function TimePickerPanel({
  value,
  onSelectTime,
  variant = "default",
  format = "24h",
  minuteStep = 1,
  secondStep = 1,
  showSeconds = false,
  showPeriod,
  minTime,
  maxTime,
  disabledTimes,
  disabledHours,
  disabledMinutes,
  showNow = true,
  showClear = true,
  onClear,
  className,
  ...rest
}: TimePickerPanelProps) {
  const active = parseTimeString(value) ?? { hours: 9, minutes: 0, seconds: 0 };
  const use12h = showPeriod ?? format === "12h";
  const isPm = active.hours >= 12;

  const hoursList = React.useMemo(
    () => (use12h ? Array.from({ length: 12 }, (_, i) => i + 1) : Array.from({ length: 24 }, (_, i) => i)),
    [use12h],
  );

  const minutesList = React.useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const arr: number[] = [];
    for (let m = 0; m < 60; m += step) arr.push(m);
    return arr;
  }, [minuteStep]);

  const secondsList = React.useMemo(() => {
    const step = Math.max(1, Math.min(30, secondStep));
    const arr: number[] = [];
    for (let s = 0; s < 60; s += step) arr.push(s);
    return arr;
  }, [secondStep]);

  const to24Hour = (h: number) => (use12h ? (h % 12) + (isPm ? 12 : 0) : h);
  const displayHour = use12h ? active.hours % 12 || 12 : active.hours;

  const commitParts = (next: TimeParts) => {
    if (
      isTimeDisabled(next, {
        minTime,
        maxTime,
        disabledTimes,
        disabledHours,
        disabledMinutes,
      })
    ) {
      return;
    }
    onSelectTime?.(next);
  };

  return (
    <div
      className={[
        "asapn-tp-panel",
        variant === "inline" ? "asapn-tp-panel-inline" : "",
        variant === "compact" ? "asapn-tp-panel-compact" : "",
        variant === "wheel" ? "asapn-tp-wheel" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <TimePickerHeader value={value} format={format} showSeconds={showSeconds} />

      {variant === "digital" ? (
        <div className="asapn-tp-digital">
          <div className="asapn-tp-digital-unit">
            <button
              type="button"
              className="asapn-tp-icon-btn"
              aria-label="Increment hour"
              onClick={() => commitParts({ ...active, hours: (active.hours + 1) % 24 })}
            >
              +
            </button>
            <span className="asapn-tp-digital-val">{String(displayHour).padStart(2, "0")}</span>
            <button
              type="button"
              className="asapn-tp-icon-btn"
              aria-label="Decrement hour"
              onClick={() => commitParts({ ...active, hours: (active.hours + 23) % 24 })}
            >
              −
            </button>
          </div>
          <span>:</span>
          <div className="asapn-tp-digital-unit">
            <button
              type="button"
              className="asapn-tp-icon-btn"
              aria-label="Increment minute"
              onClick={() =>
                commitParts({ ...active, minutes: (active.minutes + minuteStep) % 60 })
              }
            >
              +
            </button>
            <span className="asapn-tp-digital-val">{String(active.minutes).padStart(2, "0")}</span>
            <button
              type="button"
              className="asapn-tp-icon-btn"
              aria-label="Decrement minute"
              onClick={() =>
                commitParts({ ...active, minutes: (active.minutes - minuteStep + 60) % 60 })
              }
            >
              −
            </button>
          </div>
          {use12h ? (
            <button
              type="button"
              className="asapn-tp-slot-btn"
              aria-label="Toggle AM or PM"
              onClick={() =>
                commitParts({ ...active, hours: (active.hours + 12) % 24 })
              }
            >
              {isPm ? "PM" : "AM"}
            </button>
          ) : null}
        </div>
      ) : variant === "dropdown" ? (
        <div className="asapn-tp-dropdowns">
          <select
            aria-label="Hour"
            className="asapn-tp-select"
            value={displayHour}
            onChange={(e) => commitParts({ ...active, hours: to24Hour(Number(e.target.value)) })}
          >
            {hoursList.map((h) => (
              <option key={h} value={h} disabled={disabledHours?.includes(to24Hour(h))}>
                {String(h).padStart(2, "0")}
              </option>
            ))}
          </select>
          <span>:</span>
          <select
            aria-label="Minute"
            className="asapn-tp-select"
            value={active.minutes}
            onChange={(e) => commitParts({ ...active, minutes: Number(e.target.value) })}
          >
            {minutesList.map((m) => (
              <option key={m} value={m} disabled={disabledMinutes?.includes(m)}>
                {String(m).padStart(2, "0")}
              </option>
            ))}
          </select>
          {showSeconds ? (
            <>
              <span>:</span>
              <select
                aria-label="Second"
                className="asapn-tp-select"
                value={active.seconds}
                onChange={(e) => commitParts({ ...active, seconds: Number(e.target.value) })}
              >
                {secondsList.map((s) => (
                  <option key={s} value={s}>
                    {String(s).padStart(2, "0")}
                  </option>
                ))}
              </select>
            </>
          ) : null}
          {use12h ? (
            <select
              aria-label="AM or PM"
              className="asapn-tp-select"
              value={isPm ? "PM" : "AM"}
              onChange={(e) => {
                const nextPm = e.target.value === "PM";
                const base12 = active.hours % 12;
                commitParts({ ...active, hours: nextPm ? base12 + 12 : base12 });
              }}
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          ) : null}
        </div>
      ) : (
        <div className="asapn-tp-columns">
          <TimePickerColumn aria-label="Hours">
            {hoursList.map((h) => {
              const h24 = to24Hour(h);
              const disabled = isTimeDisabled(
                { ...active, hours: h24 },
                { minTime, maxTime, disabledTimes, disabledHours, disabledMinutes },
              );
              return (
                <TimePickerOption
                  key={h}
                  selected={displayHour === h}
                  disabled={disabled}
                  onClick={() => commitParts({ ...active, hours: h24 })}
                >
                  {String(h).padStart(2, "0")}
                </TimePickerOption>
              );
            })}
          </TimePickerColumn>

          <TimePickerColumn aria-label="Minutes">
            {minutesList.map((m) => {
              const disabled = isTimeDisabled(
                { ...active, minutes: m },
                { minTime, maxTime, disabledTimes, disabledHours, disabledMinutes },
              );
              return (
                <TimePickerOption
                  key={m}
                  selected={active.minutes === m}
                  disabled={disabled}
                  onClick={() => commitParts({ ...active, minutes: m })}
                >
                  {String(m).padStart(2, "0")}
                </TimePickerOption>
              );
            })}
          </TimePickerColumn>

          {showSeconds ? (
            <TimePickerColumn aria-label="Seconds">
              {secondsList.map((s) => (
                <TimePickerOption
                  key={s}
                  selected={active.seconds === s}
                  onClick={() => commitParts({ ...active, seconds: s })}
                >
                  {String(s).padStart(2, "0")}
                </TimePickerOption>
              ))}
            </TimePickerColumn>
          ) : null}

          {use12h ? (
            <TimePickerColumn aria-label="AM or PM">
              <TimePickerOption
                selected={!isPm}
                onClick={() => commitParts({ ...active, hours: active.hours % 12 })}
              >
                AM
              </TimePickerOption>
              <TimePickerOption
                selected={isPm}
                onClick={() => commitParts({ ...active, hours: (active.hours % 12) + 12 })}
              >
                PM
              </TimePickerOption>
            </TimePickerColumn>
          ) : null}
        </div>
      )}

      {showNow || showClear ? (
        <div className="asapn-tp-footer">
          {showNow ? (
            <button
              type="button"
              className="asapn-tp-footer-btn"
              onClick={() => {
                const now = new Date();
                onSelectTime?.({
                  hours: now.getHours(),
                  minutes: now.getMinutes(),
                  seconds: now.getSeconds(),
                });
              }}
            >
              Now
            </button>
          ) : (
            <span />
          )}
          {showClear ? (
            <button type="button" className="asapn-tp-footer-btn" onClick={onClear}>
              Clear
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export type TimeInputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const TimeInput = React.forwardRef<HTMLInputElement, TimeInputProps>(function TimeInput(
  { className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      type="text"
      className={["asapn-tp-input", className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    />
  );
});

export interface TimePickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  variant?: TimePickerVariant;
  size?: TimePickerSize;
  format?: TimePickerFormat;
  minuteStep?: number;
  secondStep?: number;
  showSeconds?: boolean;
  showPeriod?: boolean;
  minTime?: string;
  maxTime?: string;
  disabledTimes?: string[];
  disabledHours?: number[];
  disabledMinutes?: number[];
  placeholder?: string;
  showClear?: boolean;
  showNow?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  ariaLabel?: string;
}

export const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>(function TimePicker(
  {
    value: valueProp,
    defaultValue = null,
    onChange,
    variant = "default",
    size = "md",
    format = "24h",
    minuteStep = 1,
    secondStep = 1,
    showSeconds = false,
    showPeriod,
    minTime,
    maxTime,
    disabledTimes,
    disabledHours,
    disabledMinutes,
    placeholder = "Select time",
    showClear = true,
    showNow = true,
    disabled = false,
    readOnly = false,
    ariaLabel = "Select time",
    className,
    ...rest
  },
  ref,
) {
  const picker = useTimePicker({
    value: valueProp,
    defaultValue,
    onChange,
    format,
    showSeconds,
  });

  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(picker.formatted);
  const [invalid, setInvalid] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setDraft(picker.formatted);
    setInvalid(false);
  }, [picker.formatted]);

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <div ref={ref} className={getTimePickerClassName({ size, className })} {...rest}>
        <TimePickerPanel
          variant="inline"
          value={picker.value}
          format={format}
          minuteStep={minuteStep}
          secondStep={secondStep}
          showSeconds={showSeconds}
          showPeriod={showPeriod}
          minTime={minTime}
          maxTime={maxTime}
          disabledTimes={disabledTimes}
          disabledHours={disabledHours}
          disabledMinutes={disabledMinutes}
          showNow={showNow}
          showClear={showClear}
          onSelectTime={(parts) => picker.setValue(toCanonicalTime(parts, showSeconds))}
          onClear={() => picker.setValue(null)}
        />
      </div>
    );
  }

  const commitDraft = () => {
    if (!draft.trim()) {
      setInvalid(false);
      picker.setValue(null);
      return;
    }
    const parsed = parseTimeString(draft);
    if (
      !parsed ||
      isTimeDisabled(parsed, { minTime, maxTime, disabledTimes, disabledHours, disabledMinutes })
    ) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    picker.setValue(toCanonicalTime(parsed, showSeconds));
  };

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={getTimePickerClassName({ size, className })}
      {...rest}
    >
      <span className="asapn-tp-sr-only" aria-live="polite">
        {picker.formatted ? `Selected time ${picker.formatted}` : "No time selected"}
      </span>

      <div
        className="asapn-tp-input-wrap"
        data-disabled={disabled ? "true" : undefined}
        data-invalid={invalid ? "true" : undefined}
      >
        <ClockSvg />
        <TimeInput
          ref={inputRef}
          aria-label={ariaLabel}
          aria-invalid={invalid || undefined}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          value={draft}
          onFocus={() => {
            if (!disabled && !readOnly) setOpen(true);
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              commitDraft();
              setOpen(false);
            }
          }}
        />
        {showClear && picker.value && !disabled && !readOnly ? (
          <button
            type="button"
            className="asapn-tp-icon-btn"
            aria-label="Clear time"
            onClick={() => picker.setValue(null)}
          >
            <ClearSvg />
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="asapn-tp-popover" role="dialog" aria-label="Time picker">
          <TimePickerPanel
            variant={variant}
            value={picker.value}
            format={format}
            minuteStep={minuteStep}
            secondStep={secondStep}
            showSeconds={showSeconds}
            showPeriod={showPeriod}
            minTime={minTime}
            maxTime={maxTime}
            disabledTimes={disabledTimes}
            disabledHours={disabledHours}
            disabledMinutes={disabledMinutes}
            showNow={showNow}
            showClear={showClear}
            onSelectTime={(parts) => picker.setValue(toCanonicalTime(parts, showSeconds))}
            onClear={() => {
              picker.setValue(null);
              setOpen(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
});

export interface TimeRangePickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: TimeRangeValue;
  defaultValue?: TimeRangeValue;
  onChange?: (value: TimeRangeValue) => void;
  format?: TimePickerFormat;
  minuteStep?: number;
  allowOvernight?: boolean;
  minDurationMinutes?: number;
  maxDurationMinutes?: number;
  size?: TimePickerSize;
  disabled?: boolean;
}

export const TimeRangePicker = React.forwardRef<HTMLDivElement, TimeRangePickerProps>(
  function TimeRangePicker(
    {
      value: valueProp,
      defaultValue = { start: null, end: null },
      onChange,
      format = "24h",
      minuteStep = 15,
      allowOvernight = false,
      minDurationMinutes,
      maxDurationMinutes,
      size = "md",
      disabled = false,
      className,
      ...rest
    },
    ref,
  ) {
    const isControlled = valueProp !== undefined;
    const [internal, setInternal] = React.useState<TimeRangeValue>(defaultValue);
    const current = isControlled ? valueProp : internal;

    const commit = (next: TimeRangeValue) => {
      if (
        next.start &&
        next.end &&
        !isTimeRangeValid(next.start, next.end, {
          allowOvernight,
          minDurationMinutes,
          maxDurationMinutes,
        })
      ) {
        return;
      }
      if (!isControlled) setInternal(next);
      onChange?.(next);
    };

    return (
      <div
        ref={ref}
        className={["asapn-tp-range", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <div className="asapn-tp-range-field">
          <TimePicker
            value={current.start}
            onChange={(start) => commit({ ...current, start })}
            format={format}
            minuteStep={minuteStep}
            size={size}
            disabled={disabled}
            placeholder="Start time"
            ariaLabel="Start time"
          />
        </div>
        <span>–</span>
        <div className="asapn-tp-range-field">
          <TimePicker
            value={current.end}
            onChange={(end) => commit({ ...current, end })}
            format={format}
            minuteStep={minuteStep}
            minTime={!allowOvernight && current.start ? current.start : undefined}
            size={size}
            disabled={disabled}
            placeholder="End time"
            ariaLabel="End time"
          />
        </div>
      </div>
    );
  },
);

export interface TimeSlotPickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  slots: TimeSlot[];
  value?: string | null;
  onChange?: (slotValue: string) => void;
  format?: TimePickerFormat;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
  renderSlot?: (slot: TimeSlot, selected: boolean) => React.ReactNode;
}

export const TimeSlotPicker = React.forwardRef<HTMLDivElement, TimeSlotPickerProps>(
  function TimeSlotPicker(
    {
      slots,
      value,
      onChange,
      format = "12h",
      loading = false,
      emptyMessage = "No available time slots.",
      renderSlot,
      className,
      ...rest
    },
    ref,
  ) {
    const groups = React.useMemo(() => groupTimeSlotsByPeriod(slots), [slots]);

    return (
      <div
        ref={ref}
        aria-busy={loading || undefined}
        className={["asapn-tp-slots", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {loading ? (
          <div className="asapn-nc-item-desc">Loading available slots...</div>
        ) : groups.length === 0 ? (
          <div className="asapn-nc-item-desc">{emptyMessage}</div>
        ) : (
          groups.map((group) => (
            <div key={group.period}>
              <div className="asapn-tp-slot-group-title">{group.period}</div>
              <div className="asapn-tp-slot-grid">
                {group.slots.map((slot) => {
                  const selected = value === slot.value;
                  const parts = parseTimeString(slot.value);
                  const label =
                    slot.label ??
                    (parts ? formatTimeParts(parts, { format }) : slot.value);

                  return (
                    <button
                      key={slot.value}
                      type="button"
                      disabled={slot.disabled}
                      aria-pressed={selected}
                      data-selected={selected ? "true" : undefined}
                      className="asapn-tp-slot-btn"
                      onClick={() => onChange?.(slot.value)}
                    >
                      {renderSlot ? renderSlot(slot, selected) : label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    );
  },
);
