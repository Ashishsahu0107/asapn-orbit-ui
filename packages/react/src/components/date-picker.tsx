"use client";

import * as React from "react";

export type DatePickerMode = "single" | "multiple" | "range";

export type DatePickerVariant = "default" | "inline" | "compact";

export type DatePickerSize = "sm" | "md" | "lg";

export type WeekDayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DateRangeValue {
  start: Date | null;
  end: Date | null;
}

export interface DateRangePreset {
  label: string;
  range: DateRangeValue;
}

/**
 * Parses a Date or ISO date string ("YYYY-MM-DD") into a local-midnight Date
 * without mutating the input or shifting across UTC day boundaries.
 */
export function toLocalDate(input?: Date | string | null): Date | null {
  if (!input) return null;
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null;
    return new Date(input.getFullYear(), input.getMonth(), input.getDate());
  }
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const parsed = new Date(year, month, day);
    if (parsed.getFullYear() === year && parsed.getMonth() === month && parsed.getDate() === day) {
      return parsed;
    }
    return null;
  }
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function isSameDay(a?: Date | null, b?: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function compareDays(a: Date, b: Date): number {
  const ta = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const tb = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  if (ta < tb) return -1;
  if (ta > tb) return 1;
  return 0;
}

export function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function addMonths(date: Date, delta: number): Date {
  const targetMonth = date.getMonth() + delta;
  const targetYear = date.getFullYear() + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const maxDay = getDaysInMonth(targetYear, normalizedMonth);
  return new Date(targetYear, normalizedMonth, Math.min(date.getDate(), maxDay));
}

export function getISOWeekNumber(date: Date): number {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNum = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - dayNum);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getCalendarGridDays(
  year: number,
  month: number,
  weekStartsOn: WeekDayIndex = 0,
): Date[] {
  const firstOfMonth = new Date(year, month, 1);
  const firstDayOfWeek = firstOfMonth.getDay();
  const offset = (firstDayOfWeek - weekStartsOn + 7) % 7;
  const startDate = new Date(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, idx) => addDays(startDate, idx));
}

export function formatDateValue(
  date: Date | null | undefined,
  format?: string | ((date: Date) => string),
  locale = "en-US",
): string {
  if (!date || Number.isNaN(date.getTime())) return "";
  if (typeof format === "function") return format(new Date(date.getTime()));

  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");

  if (format === "YYYY-MM-DD") return `${yyyy}-${mm}-${dd}`;
  if (format === "MM/DD/YYYY") return `${mm}/${dd}/${yyyy}`;
  if (format === "DD/MM/YYYY") return `${dd}/${mm}/${yyyy}`;
  if (format) {
    return format
      .replace("YYYY", yyyy)
      .replace("MM", mm)
      .replace("DD", dd);
  }

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export interface DateDisabledOptions {
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDays?: number[];
  isDateDisabled?: (date: Date) => boolean;
}

export function isDateDisabled(date: Date, opts: DateDisabledOptions = {}): boolean {
  const min = toLocalDate(opts.minDate);
  const max = toLocalDate(opts.maxDate);
  if (min && compareDays(date, min) < 0) return true;
  if (max && compareDays(date, max) > 0) return true;
  if (opts.disabledDays?.includes(date.getDay())) return true;
  if (opts.disabledDates?.some((d) => isSameDay(d, date))) return true;
  if (opts.isDateDisabled?.(new Date(date.getTime()))) return true;
  return false;
}

export function isRangeValid(
  start: Date,
  end: Date,
  opts: DateDisabledOptions & { minRange?: number; maxRange?: number } = {},
): boolean {
  if (compareDays(end, start) < 0) return false;
  const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  if (opts.minRange !== undefined && days < opts.minRange) return false;
  if (opts.maxRange !== undefined && days > opts.maxRange) return false;

  for (let i = 0; i < days; i += 1) {
    if (isDateDisabled(addDays(start, i), opts)) return false;
  }
  return true;
}

export function getDefaultRangePresets(now: Date = new Date()): DateRangePreset[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = addDays(today, -1);
  return [
    { label: "Today", range: { start: today, end: today } },
    { label: "Yesterday", range: { start: yesterday, end: yesterday } },
    { label: "Last 7 Days", range: { start: addDays(today, -6), end: today } },
    { label: "Last 30 Days", range: { start: addDays(today, -29), end: today } },
    {
      label: "This Month",
      range: { start: new Date(today.getFullYear(), today.getMonth(), 1), end: today },
    },
  ];
}

export function getDatePickerClassName({
  size = "md",
  className,
}: { size?: DatePickerSize; className?: string } = {}): string {
  return ["asapn-dp", `asapn-dp-${size}`, className ?? ""].filter(Boolean).join(" ");
}

function CalendarSvg() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

function ChevronLeftSvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightSvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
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

export interface UseDatePickerOptions {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function useDatePicker({
  value: valueProp,
  defaultValue = null,
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: UseDatePickerOptions = {}) {
  const isValueControlled = valueProp !== undefined;
  const isOpenControlled = openProp !== undefined;

  const [internalValue, setInternalValue] = React.useState<Date | null>(() => toLocalDate(defaultValue));
  const [internalOpen, setInternalOpen] = React.useState<boolean>(defaultOpen);

  const value = isValueControlled ? toLocalDate(valueProp) : internalValue;
  const open = isOpenControlled ? openProp : internalOpen;

  const setValue = React.useCallback(
    (next: Date | null) => {
      const normalized = toLocalDate(next);
      if (!isValueControlled) setInternalValue(normalized);
      onChange?.(normalized);
    },
    [isValueControlled, onChange],
  );

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isOpenControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange],
  );

  return { value, setValue, open, setOpen };
}

export interface CalendarDayProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  date: Date;
  selected?: boolean;
  today?: boolean;
  outside?: boolean;
  inRange?: boolean;
  rangeStart?: boolean;
  rangeEnd?: boolean;
  highlighted?: boolean;
}

export const CalendarDay = React.forwardRef<HTMLButtonElement, CalendarDayProps>(
  function CalendarDay(
    {
      date,
      selected = false,
      today = false,
      outside = false,
      inRange = false,
      rangeStart = false,
      rangeEnd = false,
      highlighted = false,
      disabled = false,
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        role="gridcell"
        aria-selected={selected || rangeStart || rangeEnd}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        data-selected={selected ? "true" : undefined}
        data-today={today ? "true" : undefined}
        data-outside={outside ? "true" : undefined}
        data-in-range={inRange ? "true" : undefined}
        data-range-start={rangeStart ? "true" : undefined}
        data-range-end={rangeEnd ? "true" : undefined}
        data-highlighted={highlighted ? "true" : undefined}
        aria-label={date.toDateString()}
        className={["asapn-cal-day", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {date.getDate()}
      </button>
    );
  },
);

export interface CalendarHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  month: number;
  year: number;
  locale?: string;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onMonthChange?: (month: number) => void;
  onYearChange?: (year: number) => void;
}

export const CalendarHeader = React.forwardRef<HTMLDivElement, CalendarHeaderProps>(
  function CalendarHeader(
    {
      month,
      year,
      locale = "en-US",
      onPrevMonth,
      onNextMonth,
      onMonthChange,
      onYearChange,
      className,
      ...rest
    },
    ref,
  ) {
    const monthNames = React.useMemo(
      () =>
        Array.from({ length: 12 }, (_, idx) =>
          new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(2024, idx, 1)),
        ),
      [locale],
    );

    const yearOptions = React.useMemo(() => {
      const start = year - 10;
      return Array.from({ length: 21 }, (_, idx) => start + idx);
    }, [year]);

    return (
      <div
        ref={ref}
        className={["asapn-cal-header", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <button
          type="button"
          className="asapn-cal-nav-btn"
          aria-label="Previous month"
          onClick={onPrevMonth}
        >
          <ChevronLeftSvg />
        </button>

        <div className="asapn-cal-heading">
          {onMonthChange ? (
            <select
              aria-label="Select month"
              className="asapn-cal-select"
              value={month}
              onChange={(e) => onMonthChange(Number(e.target.value))}
            >
              {monthNames.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <span>{monthNames[month]}</span>
          )}

          {onYearChange ? (
            <select
              aria-label="Select year"
              className="asapn-cal-select"
              value={year}
              onChange={(e) => onYearChange(Number(e.target.value))}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          ) : (
            <span>{year}</span>
          )}
        </div>

        <button
          type="button"
          className="asapn-cal-nav-btn"
          aria-label="Next month"
          onClick={onNextMonth}
        >
          <ChevronRightSvg />
        </button>
      </div>
    );
  },
);

export interface CalendarGridProps extends React.HTMLAttributes<HTMLDivElement> {
  year: number;
  month: number;
  locale?: string;
  weekStartsOn?: WeekDayIndex;
  showOutsideDays?: boolean;
  showWeekNumbers?: boolean;
  selectedDate?: Date | null;
  selectedDates?: Date[];
  range?: DateRangeValue;
  hoverDate?: Date | null;
  highlightedDates?: Date[];
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDays?: number[];
  isDateDisabledFn?: (date: Date) => boolean;
  onSelectDate?: (date: Date) => void;
  onHoverDate?: (date: Date | null) => void;
  focusedDate?: Date;
  onFocusedDateChange?: (date: Date) => void;
}

export const CalendarGrid = React.forwardRef<HTMLDivElement, CalendarGridProps>(
  function CalendarGrid(
    {
      year,
      month,
      locale = "en-US",
      weekStartsOn = 0,
      showOutsideDays = true,
      showWeekNumbers = false,
      selectedDate,
      selectedDates,
      range,
      hoverDate,
      highlightedDates,
      minDate,
      maxDate,
      disabledDates,
      disabledDays,
      isDateDisabledFn,
      onSelectDate,
      onHoverDate,
      focusedDate,
      onFocusedDateChange,
      className,
      ...rest
    },
    ref,
  ) {
    const today = React.useMemo(() => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }, []);

    const days = React.useMemo(
      () => getCalendarGridDays(year, month, weekStartsOn),
      [year, month, weekStartsOn],
    );

    const weekdays = React.useMemo(() => {
      const baseSunday = new Date(2024, 0, 7);
      return Array.from({ length: 7 }, (_, i) => {
        const d = addDays(baseSunday, (weekStartsOn + i) % 7);
        return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d);
      });
    }, [locale, weekStartsOn]);

    const handleGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const current = focusedDate ?? selectedDate ?? new Date(year, month, 1);
      let next: Date | null = null;

      if (event.key === "ArrowLeft") next = addDays(current, -1);
      else if (event.key === "ArrowRight") next = addDays(current, 1);
      else if (event.key === "ArrowUp") next = addDays(current, -7);
      else if (event.key === "ArrowDown") next = addDays(current, 7);
      else if (event.key === "Home") next = addDays(current, -((current.getDay() - weekStartsOn + 7) % 7));
      else if (event.key === "End") next = addDays(current, 6 - ((current.getDay() - weekStartsOn + 7) % 7));
      else if (event.key === "PageUp") next = addMonths(current, -1);
      else if (event.key === "PageDown") next = addMonths(current, 1);
      else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (
          !isDateDisabled(current, {
            minDate,
            maxDate,
            disabledDates,
            disabledDays,
            isDateDisabled: isDateDisabledFn,
          })
        ) {
          onSelectDate?.(current);
        }
        return;
      }

      if (next) {
        event.preventDefault();
        onFocusedDateChange?.(next);
      }
    };

    const previewEnd = range?.start && !range.end && hoverDate ? hoverDate : range?.end;

    return (
      <div
        ref={ref}
        role="grid"
        aria-label={`${new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(year, month, 1))}`}
        className={[
          "asapn-cal-grid",
          showWeekNumbers ? "asapn-cal-grid-weeks" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        onKeyDown={handleGridKeyDown}
        {...rest}
      >
        {showWeekNumbers ? <span className="asapn-cal-weekday" aria-hidden="true">Wk</span> : null}
        {weekdays.map((wd) => (
          <span key={wd} role="columnheader" className="asapn-cal-weekday">
            {wd}
          </span>
        ))}

        {days.map((day, idx) => {
          const isOutside = day.getMonth() !== month;
          const rowStart = idx % 7 === 0;
          const disabled = isDateDisabled(day, {
            minDate,
            maxDate,
            disabledDates,
            disabledDays,
            isDateDisabled: isDateDisabledFn,
          });
          const isSingleSelected = isSameDay(day, selectedDate);
          const isMultiSelected = selectedDates?.some((d) => isSameDay(d, day)) ?? false;
          const isRangeStart = isSameDay(day, range?.start);
          const isRangeEnd = isSameDay(day, previewEnd);
          const inRange =
            Boolean(range?.start && previewEnd) &&
            compareDays(day, range!.start!) > 0 &&
            compareDays(day, previewEnd!) < 0;

          return (
            <React.Fragment key={`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`}>
              {showWeekNumbers && rowStart ? (
                <span className="asapn-cal-weeknum" aria-hidden="true">
                  {getISOWeekNumber(day)}
                </span>
              ) : null}
              {isOutside && !showOutsideDays ? (
                <span className="asapn-cal-day" aria-hidden="true" />
              ) : (
                <CalendarDay
                  date={day}
                  outside={isOutside}
                  today={isSameDay(day, today)}
                  selected={isSingleSelected || isMultiSelected}
                  rangeStart={isRangeStart}
                  rangeEnd={isRangeEnd}
                  inRange={inRange}
                  highlighted={highlightedDates?.some((d) => isSameDay(d, day))}
                  disabled={disabled}
                  onMouseEnter={() => onHoverDate?.(day)}
                  onMouseLeave={() => onHoverDate?.(null)}
                  onClick={() => onSelectDate?.(day)}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  },
);

export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  mode?: DatePickerMode;
  value?: Date | Date[] | DateRangeValue | null;
  onChange?: (value: Date | Date[] | DateRangeValue | null) => void;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDays?: number[];
  isDateDisabled?: (date: Date) => boolean;
  highlightedDates?: Date[];
  locale?: string;
  weekStartsOn?: WeekDayIndex;
  showOutsideDays?: boolean;
  showToday?: boolean;
  showClear?: boolean;
  showWeekNumbers?: boolean;
  numberOfMonths?: number;
  minRange?: number;
  maxRange?: number;
  compact?: boolean;
  inline?: boolean;
}

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  {
    mode = "single",
    value,
    onChange,
    minDate,
    maxDate,
    disabledDates,
    disabledDays,
    isDateDisabled: isDateDisabledFn,
    highlightedDates,
    locale = "en-US",
    weekStartsOn = 0,
    showOutsideDays = true,
    showToday = true,
    showClear = true,
    showWeekNumbers = false,
    numberOfMonths = 1,
    minRange,
    maxRange,
    compact = false,
    inline = false,
    className,
    ...rest
  },
  ref,
) {
  const initialDate = React.useMemo(() => {
    if (value instanceof Date) return value;
    if (Array.isArray(value) && value[0]) return value[0];
    if (value && typeof value === "object" && "start" in value && value.start) return value.start;
    return new Date();
  }, [value]);

  const [viewYear, setViewYear] = React.useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(initialDate.getMonth());
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null);
  const [focusedDate, setFocusedDate] = React.useState<Date>(initialDate);

  const handleSelectDate = (day: Date) => {
    if (mode === "single") {
      onChange?.(day);
      return;
    }

    if (mode === "multiple") {
      const current = Array.isArray(value) ? value : [];
      const exists = current.some((d) => isSameDay(d, day));
      const next = exists ? current.filter((d) => !isSameDay(d, day)) : [...current, day];
      onChange?.(next);
      return;
    }

    if (mode === "range") {
      const current =
        value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)
          ? value
          : { start: null, end: null };

      if (!current.start || (current.start && current.end)) {
        onChange?.({ start: day, end: null });
        return;
      }

      if (compareDays(day, current.start) < 0) {
        onChange?.({ start: day, end: null });
        return;
      }

      if (
        isRangeValid(current.start, day, {
          minDate,
          maxDate,
          disabledDates,
          disabledDays,
          isDateDisabled: isDateDisabledFn,
          minRange,
          maxRange,
        })
      ) {
        onChange?.({ start: current.start, end: day });
      }
    }
  };

  const singleValue = value instanceof Date ? value : null;
  const multiValues = Array.isArray(value) ? value : undefined;
  const rangeValue =
    value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)
      ? value
      : undefined;

  const monthsCount = Math.max(1, Math.min(3, numberOfMonths));

  return (
    <div
      ref={ref}
      className={[
        "asapn-cal",
        inline ? "asapn-cal-inline" : "",
        compact ? "asapn-cal-compact" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <span className="asapn-cal-sr-only" aria-live="polite">
        {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
          new Date(viewYear, viewMonth, 1),
        )}
      </span>

      <div className="asapn-cal-months">
        {Array.from({ length: monthsCount }, (_, mOffset) => {
          const d = addMonths(new Date(viewYear, viewMonth, 1), mOffset);
          const m = d.getMonth();
          const y = d.getFullYear();

          return (
            <div key={`${y}-${m}`} className="asapn-cal-month">
              <CalendarHeader
                month={m}
                year={y}
                locale={locale}
                onPrevMonth={() => {
                  const prev = addMonths(new Date(viewYear, viewMonth, 1), -1);
                  setViewYear(prev.getFullYear());
                  setViewMonth(prev.getMonth());
                }}
                onNextMonth={() => {
                  const next = addMonths(new Date(viewYear, viewMonth, 1), 1);
                  setViewYear(next.getFullYear());
                  setViewMonth(next.getMonth());
                }}
                onMonthChange={mOffset === 0 ? setViewMonth : undefined}
                onYearChange={mOffset === 0 ? setViewYear : undefined}
              />

              <CalendarGrid
                year={y}
                month={m}
                locale={locale}
                weekStartsOn={weekStartsOn}
                showOutsideDays={showOutsideDays}
                showWeekNumbers={showWeekNumbers}
                selectedDate={singleValue}
                selectedDates={multiValues}
                range={rangeValue}
                hoverDate={hoverDate}
                highlightedDates={highlightedDates}
                minDate={minDate}
                maxDate={maxDate}
                disabledDates={disabledDates}
                disabledDays={disabledDays}
                isDateDisabledFn={isDateDisabledFn}
                onSelectDate={handleSelectDate}
                onHoverDate={mode === "range" ? setHoverDate : undefined}
                focusedDate={focusedDate}
                onFocusedDateChange={(nextDate) => {
                  setFocusedDate(nextDate);
                  setViewYear(nextDate.getFullYear());
                  setViewMonth(nextDate.getMonth());
                }}
              />
            </div>
          );
        })}
      </div>

      {showToday || showClear ? (
        <div className="asapn-cal-footer">
          {showToday ? (
            <button
              type="button"
              className="asapn-cal-footer-btn"
              onClick={() => {
                const now = new Date();
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                if (mode === "single") onChange?.(today);
              }}
            >
              Today
            </button>
          ) : (
            <span />
          )}
          {showClear ? (
            <button
              type="button"
              className="asapn-cal-footer-btn"
              onClick={() =>
                onChange?.(
                  mode === "multiple"
                    ? []
                    : mode === "range"
                      ? { start: null, end: null }
                      : null,
                )
              }
            >
              Clear
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});

export interface DatePickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: Date | Date[] | null;
  defaultValue?: Date | Date[] | null;
  onChange?: (value: Date | Date[] | null) => void;
  mode?: "single" | "multiple";
  variant?: DatePickerVariant;
  size?: DatePickerSize;
  placeholder?: string;
  format?: string | ((date: Date) => string);
  locale?: string;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDays?: number[];
  isDateDisabled?: (date: Date) => boolean;
  highlightedDates?: Date[];
  weekStartsOn?: WeekDayIndex;
  showOutsideDays?: boolean;
  showToday?: boolean;
  showClear?: boolean;
  showWeekNumbers?: boolean;
  numberOfMonths?: number;
  disabled?: boolean;
  readOnly?: boolean;
  ariaLabel?: string;
}

export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    value: valueProp,
    defaultValue = null,
    onChange,
    mode = "single",
    variant = "default",
    size = "md",
    placeholder = "Select a date",
    format,
    locale = "en-US",
    minDate,
    maxDate,
    disabledDates,
    disabledDays,
    isDateDisabled: isDateDisabledFn,
    highlightedDates,
    weekStartsOn = 0,
    showOutsideDays = true,
    showToday = true,
    showClear = true,
    showWeekNumbers = false,
    numberOfMonths = 1,
    disabled = false,
    readOnly = false,
    ariaLabel = "Choose date",
    className,
    ...rest
  },
  ref,
) {
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState<Date | Date[] | null>(defaultValue);
  const current = isControlled ? valueProp : internal;

  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const commit = (next: Date | Date[] | null) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
    if (mode === "single" && next !== null) {
      setOpen(false);
    }
  };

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
        triggerRef.current?.focus();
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
      <div
        ref={ref}
        className={getDatePickerClassName({ size, className })}
        {...rest}
      >
        <Calendar
          inline
          mode={mode}
          value={current}
          onChange={(val) => commit(val as Date | Date[] | null)}
          minDate={minDate}
          maxDate={maxDate}
          disabledDates={disabledDates}
          disabledDays={disabledDays}
          isDateDisabled={isDateDisabledFn}
          highlightedDates={highlightedDates}
          locale={locale}
          weekStartsOn={weekStartsOn}
          showOutsideDays={showOutsideDays}
          showToday={showToday}
          showClear={showClear}
          showWeekNumbers={showWeekNumbers}
          numberOfMonths={numberOfMonths}
        />
      </div>
    );
  }

  const displayText =
    mode === "multiple" && Array.isArray(current)
      ? current.length > 0
        ? current.map((d) => formatDateValue(d, format, locale)).join(", ")
        : ""
      : current instanceof Date
        ? formatDateValue(current, format, locale)
        : "";

  const hasValue = Boolean(displayText);

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={getDatePickerClassName({ size, className })}
      {...rest}
    >
      <div className="asapn-dp-trigger-wrap">
        <button
          ref={triggerRef}
          type="button"
          className="asapn-dp-trigger"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => {
            if (!disabled && !readOnly) setOpen((prev) => !prev);
          }}
        >
          <span className="asapn-dp-trigger-main">
            <CalendarSvg />
            <span
              className={[
                "asapn-dp-trigger-text",
                !hasValue ? "asapn-dp-placeholder" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {hasValue ? displayText : placeholder}
            </span>
          </span>
          {showClear && hasValue && !disabled && !readOnly ? (
            <span
              role="button"
              tabIndex={0}
              className="asapn-dp-clear"
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation();
                commit(mode === "multiple" ? [] : null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  commit(mode === "multiple" ? [] : null);
                }
              }}
            >
              <ClearSvg />
            </span>
          ) : null}
        </button>
      </div>

      {open ? (
        <div className="asapn-dp-popover" role="dialog" aria-label="Calendar">
          <Calendar
            compact={variant === "compact"}
            mode={mode}
            value={current}
            onChange={(val) => commit(val as Date | Date[] | null)}
            minDate={minDate}
            maxDate={maxDate}
            disabledDates={disabledDates}
            disabledDays={disabledDays}
            isDateDisabled={isDateDisabledFn}
            highlightedDates={highlightedDates}
            locale={locale}
            weekStartsOn={weekStartsOn}
            showOutsideDays={showOutsideDays}
            showToday={showToday}
            showClear={showClear}
            showWeekNumbers={showWeekNumbers}
            numberOfMonths={numberOfMonths}
          />
        </div>
      ) : null}
    </div>
  );
});

export interface DateRangePickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (value: DateRangeValue) => void;
  presets?: boolean | DateRangePreset[];
  numberOfMonths?: number;
  minRange?: number;
  maxRange?: number;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDays?: number[];
  format?: string | ((date: Date) => string);
  locale?: string;
  weekStartsOn?: WeekDayIndex;
  placeholder?: string;
  size?: DatePickerSize;
  disabled?: boolean;
  showClear?: boolean;
}

export const DateRangePicker = React.forwardRef<HTMLDivElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      value: valueProp,
      defaultValue = { start: null, end: null },
      onChange,
      presets = false,
      numberOfMonths = 2,
      minRange,
      maxRange,
      minDate,
      maxDate,
      disabledDates,
      disabledDays,
      format,
      locale = "en-US",
      weekStartsOn = 0,
      placeholder = "Select date range",
      size = "md",
      disabled = false,
      showClear = true,
      className,
      ...rest
    },
    ref,
  ) {
    const isControlled = valueProp !== undefined;
    const [internal, setInternal] = React.useState<DateRangeValue>(defaultValue);
    const current = isControlled ? valueProp : internal;
    const [open, setOpen] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement>(null);

    const commit = (next: DateRangeValue) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
      if (next.start && next.end) {
        setOpen(false);
      }
    };

    React.useEffect(() => {
      if (!open) return;
      const handleOutside = (e: MouseEvent) => {
        if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
      };
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [open]);

    const resolvedPresets =
      presets === true ? getDefaultRangePresets() : Array.isArray(presets) ? presets : [];

    const displayText = current.start
      ? current.end
        ? `${formatDateValue(current.start, format, locale)} – ${formatDateValue(current.end, format, locale)}`
        : `${formatDateValue(current.start, format, locale)} – ...`
      : "";

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={getDatePickerClassName({ size, className })}
        {...rest}
      >
        <button
          type="button"
          className="asapn-dp-trigger"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => !disabled && setOpen((prev) => !prev)}
        >
          <span className="asapn-dp-trigger-main">
            <CalendarSvg />
            <span
              className={[
                "asapn-dp-trigger-text",
                !displayText ? "asapn-dp-placeholder" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {displayText || placeholder}
            </span>
          </span>
        </button>

        {open ? (
          <div className="asapn-dp-popover" role="dialog" aria-label="Date range calendar">
            {resolvedPresets.length > 0 ? (
              <div className="asapn-dp-presets">
                {resolvedPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="asapn-dp-preset-btn"
                    onClick={() => commit(preset.range)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            ) : null}

            <Calendar
              mode="range"
              value={current}
              onChange={(val) => commit(val as DateRangeValue)}
              numberOfMonths={numberOfMonths}
              minRange={minRange}
              maxRange={maxRange}
              minDate={minDate}
              maxDate={maxDate}
              disabledDates={disabledDates}
              disabledDays={disabledDays}
              locale={locale}
              weekStartsOn={weekStartsOn}
              showClear={showClear}
              showToday={false}
            />
          </div>
        ) : null}
      </div>
    );
  },
);

export interface DateTimePickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  timeFormat?: "12h" | "24h";
  minuteStep?: number;
  showSeconds?: boolean;
  minDate?: Date;
  maxDate?: Date;
  locale?: string;
  placeholder?: string;
  size?: DatePickerSize;
  disabled?: boolean;
}

export const DateTimePicker = React.forwardRef<HTMLDivElement, DateTimePickerProps>(
  function DateTimePicker(
    {
      value: valueProp,
      defaultValue = null,
      onChange,
      timeFormat = "24h",
      minuteStep = 15,
      showSeconds = false,
      minDate,
      maxDate,
      locale = "en-US",
      placeholder = "Select date and time",
      size = "md",
      disabled = false,
      className,
      ...rest
    },
    ref,
  ) {
    const isControlled = valueProp !== undefined;
    const [internal, setInternal] = React.useState<Date | null>(defaultValue);
    const current = isControlled ? valueProp : internal;
    const [open, setOpen] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement>(null);

    const activeDate = current ?? new Date();
    const hours24 = activeDate.getHours();
    const minutes = activeDate.getMinutes();
    const seconds = activeDate.getSeconds();

    const commit = (next: Date | null) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    };

    const updateTime = (nextHours24: number, nextMinutes: number, nextSeconds: number) => {
      const base = current ? new Date(current.getTime()) : new Date();
      base.setHours(nextHours24, nextMinutes, nextSeconds, 0);
      commit(base);
    };

    const minutesOptions = React.useMemo(() => {
      const step = Math.max(1, Math.min(30, minuteStep));
      const opts: number[] = [];
      for (let m = 0; m < 60; m += step) opts.push(m);
      return opts;
    }, [minuteStep]);

    React.useEffect(() => {
      if (!open) return;
      const handleOutside = (e: MouseEvent) => {
        if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
      };
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [open]);

    const displayText = current
      ? `${formatDateValue(current, undefined, locale)} ${new Intl.DateTimeFormat(locale, {
          hour: "2-digit",
          minute: "2-digit",
          second: showSeconds ? "2-digit" : undefined,
          hour12: timeFormat === "12h",
        }).format(current)}`
      : "";

    const isPm = hours24 >= 12;
    const displayHour = timeFormat === "12h" ? hours24 % 12 || 12 : hours24;

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={getDatePickerClassName({ size, className })}
        {...rest}
      >
        <button
          type="button"
          className="asapn-dp-trigger"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => !disabled && setOpen((prev) => !prev)}
        >
          <span className="asapn-dp-trigger-main">
            <CalendarSvg />
            <span
              className={[
                "asapn-dp-trigger-text",
                !displayText ? "asapn-dp-placeholder" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {displayText || placeholder}
            </span>
          </span>
        </button>

        {open ? (
          <div
            className="asapn-dp-popover"
            role="dialog"
            aria-label="Date and time picker"
            style={{ flexDirection: "column" }}
          >
            <Calendar
              mode="single"
              value={current}
              minDate={minDate}
              maxDate={maxDate}
              locale={locale}
              onChange={(val) => {
                if (val instanceof Date) {
                  const merged = new Date(
                    val.getFullYear(),
                    val.getMonth(),
                    val.getDate(),
                    hours24,
                    minutes,
                    seconds,
                  );
                  commit(merged);
                } else {
                  commit(null);
                }
              }}
            />

            <div className="asapn-dp-time">
              <select
                aria-label="Hour"
                className="asapn-cal-select"
                value={displayHour}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const next24 =
                    timeFormat === "12h"
                      ? (val % 12) + (isPm ? 12 : 0)
                      : val;
                  updateTime(next24, minutes, seconds);
                }}
              >
                {Array.from({ length: timeFormat === "12h" ? 12 : 24 }, (_, idx) => {
                  const h = timeFormat === "12h" ? idx + 1 : idx;
                  return (
                    <option key={h} value={h}>
                      {String(h).padStart(2, "0")}
                    </option>
                  );
                })}
              </select>
              <span>:</span>
              <select
                aria-label="Minute"
                className="asapn-cal-select"
                value={minutes}
                onChange={(e) => updateTime(hours24, Number(e.target.value), seconds)}
              >
                {minutesOptions.map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, "0")}
                  </option>
                ))}
              </select>
              {showSeconds ? (
                <>
                  <span>:</span>
                  <select
                    aria-label="Second"
                    className="asapn-cal-select"
                    value={seconds}
                    onChange={(e) => updateTime(hours24, minutes, Number(e.target.value))}
                  >
                    {Array.from({ length: 60 }, (_, s) => (
                      <option key={s} value={s}>
                        {String(s).padStart(2, "0")}
                      </option>
                    ))}
                  </select>
                </>
              ) : null}
              {timeFormat === "12h" ? (
                <select
                  aria-label="AM or PM"
                  className="asapn-cal-select"
                  value={isPm ? "PM" : "AM"}
                  onChange={(e) => {
                    const nextPm = e.target.value === "PM";
                    const base12 = hours24 % 12;
                    updateTime(nextPm ? base12 + 12 : base12, minutes, seconds);
                  }}
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  },
);

export interface MonthPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: { month: number; year: number } | null;
  onChange?: (value: { month: number; year: number }) => void;
  locale?: string;
}

export const MonthPicker = React.forwardRef<HTMLDivElement, MonthPickerProps>(
  function MonthPicker({ value, onChange, locale = "en-US", className, ...rest }, ref) {
    const [year, setYear] = React.useState(value?.year ?? new Date().getFullYear());
    const months = React.useMemo(
      () =>
        Array.from({ length: 12 }, (_, idx) =>
          new Intl.DateTimeFormat(locale, { month: "short" }).format(new Date(2024, idx, 1)),
        ),
      [locale],
    );

    return (
      <div
        ref={ref}
        className={["asapn-cal asapn-cal-inline", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <div className="asapn-cal-header">
          <button
            type="button"
            className="asapn-cal-nav-btn"
            aria-label="Previous year"
            onClick={() => setYear((y) => y - 1)}
          >
            <ChevronLeftSvg />
          </button>
          <span className="asapn-cal-heading">{year}</span>
          <button
            type="button"
            className="asapn-cal-nav-btn"
            aria-label="Next year"
            onClick={() => setYear((y) => y + 1)}
          >
            <ChevronRightSvg />
          </button>
        </div>
        <div className="asapn-cal-ym-grid" role="grid" aria-label="Select month">
          {months.map((label, idx) => (
            <button
              key={label}
              type="button"
              className="asapn-cal-ym-btn"
              data-selected={value?.month === idx && value?.year === year ? "true" : undefined}
              onClick={() => onChange?.({ month: idx, year })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  },
);

export interface YearPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number | null;
  onChange?: (year: number) => void;
  minYear?: number;
  maxYear?: number;
}

export const YearPicker = React.forwardRef<HTMLDivElement, YearPickerProps>(
  function YearPicker({ value, onChange, minYear, maxYear, className, ...rest }, ref) {
    const baseYear = value ?? new Date().getFullYear();
    const [startYear, setStartYear] = React.useState(Math.floor(baseYear / 12) * 12);
    const years = Array.from({ length: 12 }, (_, idx) => startYear + idx);

    return (
      <div
        ref={ref}
        className={["asapn-cal asapn-cal-inline", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <div className="asapn-cal-header">
          <button
            type="button"
            className="asapn-cal-nav-btn"
            aria-label="Previous 12 years"
            onClick={() => setStartYear((y) => y - 12)}
          >
            <ChevronLeftSvg />
          </button>
          <span className="asapn-cal-heading">
            {years[0]} – {years[years.length - 1]}
          </span>
          <button
            type="button"
            className="asapn-cal-nav-btn"
            aria-label="Next 12 years"
            onClick={() => setStartYear((y) => y + 12)}
          >
            <ChevronRightSvg />
          </button>
        </div>
        <div className="asapn-cal-ym-grid" role="grid" aria-label="Select year">
          {years.map((y) => {
            const disabled =
              (minYear !== undefined && y < minYear) || (maxYear !== undefined && y > maxYear);
            return (
              <button
                key={y}
                type="button"
                disabled={disabled}
                className="asapn-cal-ym-btn"
                data-selected={value === y ? "true" : undefined}
                onClick={() => onChange?.(y)}
              >
                {y}
              </button>
            );
          })}
        </div>
      </div>
    );
  },
);
