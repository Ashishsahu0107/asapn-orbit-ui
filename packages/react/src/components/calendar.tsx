"use client";

import * as React from "react";
import {
  Calendar as DatePickerCalendar,
  addDays,
  addMonths,
  compareDays,
  getCalendarGridDays,
  getISOWeekNumber,
  isDateDisabled,
  isSameDay,
  toLocalDate,
  type CalendarProps as DatePickerCalendarProps,
  type WeekDayIndex,
} from "./date-picker.js";

export type CalendarView = "month" | "week" | "day" | "agenda" | "year";

export type CalendarSize = "sm" | "md" | "lg";

export type CalendarRecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface CalendarRecurrence {
  frequency: CalendarRecurrenceFrequency;
  interval?: number;
  endDate?: Date | string;
  count?: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date | string;
  end: Date | string;
  description?: string;
  location?: string;
  color?: string;
  allDay?: boolean;
  category?: string;
  disabled?: boolean;
  recurrence?: CalendarRecurrence;
  metadata?: Record<string, unknown>;
}

export interface ExpandedCalendarEvent extends CalendarEvent {
  instanceId: string;
  startDate: Date;
  endDate: Date;
}

function parseDateTime(input: Date | string): Date {
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? new Date() : new Date(input.getTime());
  }
  const isoDateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (isoDateOnly) {
    return new Date(Number(isoDateOnly[1]), Number(isoDateOnly[2]) - 1, Number(isoDateOnly[3]));
  }
  const parsed = new Date(input);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function advanceDateByFrequency(date: Date, freq: CalendarRecurrenceFrequency, interval: number): Date {
  if (freq === "daily") return new Date(date.getFullYear(), date.getMonth(), date.getDate() + interval, date.getHours(), date.getMinutes());
  if (freq === "weekly") return new Date(date.getFullYear(), date.getMonth(), date.getDate() + interval * 7, date.getHours(), date.getMinutes());
  if (freq === "monthly") {
    const next = addMonths(date, interval);
    next.setHours(date.getHours(), date.getMinutes(), 0, 0);
    return next;
  }
  return new Date(date.getFullYear() + interval, date.getMonth(), date.getDate(), date.getHours(), date.getMinutes());
}

/**
 * Expands single, multi-day, and recurring events within [rangeStart, rangeEnd]
 * without mutating input events.
 */
export function expandRecurringEvents(
  events: CalendarEvent[],
  rangeStart: Date,
  rangeEnd: Date,
): ExpandedCalendarEvent[] {
  const expanded: ExpandedCalendarEvent[] = [];
  const winStart = toLocalDate(rangeStart) ?? new Date();
  const winEnd = toLocalDate(rangeEnd) ?? new Date();

  for (const ev of events) {
    const baseStart = parseDateTime(ev.start);
    const baseEnd = parseDateTime(ev.end);
    const durationMs = Math.max(0, baseEnd.getTime() - baseStart.getTime());

    if (!ev.recurrence) {
      if (compareDays(baseEnd, winStart) >= 0 && compareDays(baseStart, winEnd) <= 0) {
        expanded.push({
          ...ev,
          instanceId: ev.id,
          startDate: baseStart,
          endDate: baseEnd,
        });
      }
      continue;
    }

    const interval = Math.max(1, ev.recurrence.interval ?? 1);
    const maxCount = ev.recurrence.count ?? 120;
    const recEnd = ev.recurrence.endDate ? parseDateTime(ev.recurrence.endDate) : winEnd;
    const effectiveEnd = recEnd.getTime() < winEnd.getTime() ? recEnd : winEnd;

    let cursor = baseStart;
    for (let i = 0; i < maxCount; i += 1) {
      if (compareDays(cursor, effectiveEnd) > 0) break;
      const occEnd = new Date(cursor.getTime() + durationMs);
      if (compareDays(occEnd, winStart) >= 0 && compareDays(cursor, winEnd) <= 0) {
        expanded.push({
          ...ev,
          instanceId: i === 0 ? ev.id : `${ev.id}__${i}`,
          startDate: cursor,
          endDate: occEnd,
        });
      }
      cursor = advanceDateByFrequency(cursor, ev.recurrence.frequency, interval);
    }
  }

  return expanded;
}

export function getEventsForDate(
  events: ExpandedCalendarEvent[],
  date: Date,
): ExpandedCalendarEvent[] {
  return events.filter(
    (ev) => compareDays(date, ev.startDate) >= 0 && compareDays(date, ev.endDate) <= 0,
  );
}

export interface UseCalendarOptions {
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
}

export function useCalendar({
  date: dateProp,
  defaultDate,
  onDateChange,
  view: viewProp,
  defaultView = "month",
  onViewChange,
}: UseCalendarOptions = {}) {
  const isDateControlled = dateProp !== undefined;
  const isViewControlled = viewProp !== undefined;

  const [internalDate, setInternalDate] = React.useState<Date>(() => toLocalDate(defaultDate) ?? new Date());
  const [internalView, setInternalView] = React.useState<CalendarView>(defaultView);

  const date = isDateControlled ? (toLocalDate(dateProp) ?? new Date()) : internalDate;
  const view = isViewControlled ? viewProp : internalView;

  const setDate = React.useCallback(
    (next: Date) => {
      const normalized = toLocalDate(next) ?? new Date();
      if (!isDateControlled) setInternalDate(normalized);
      onDateChange?.(normalized);
    },
    [isDateControlled, onDateChange],
  );

  const setView = React.useCallback(
    (next: CalendarView) => {
      if (!isViewControlled) setInternalView(next);
      onViewChange?.(next);
    },
    [isViewControlled, onViewChange],
  );

  const navigatePrev = React.useCallback(() => {
    if (view === "month" || view === "agenda") setDate(addMonths(date, -1));
    else if (view === "week") setDate(addDays(date, -7));
    else if (view === "day") setDate(addDays(date, -1));
    else if (view === "year") setDate(new Date(date.getFullYear() - 1, date.getMonth(), 1));
  }, [view, date, setDate]);

  const navigateNext = React.useCallback(() => {
    if (view === "month" || view === "agenda") setDate(addMonths(date, 1));
    else if (view === "week") setDate(addDays(date, 7));
    else if (view === "day") setDate(addDays(date, 1));
    else if (view === "year") setDate(new Date(date.getFullYear() + 1, date.getMonth(), 1));
  }, [view, date, setDate]);

  const navigateToday = React.useCallback(() => {
    const now = new Date();
    setDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, [setDate]);

  return { date, setDate, view, setView, navigatePrev, navigateNext, navigateToday };
}

export interface CalendarNavigationProps extends React.HTMLAttributes<HTMLDivElement> {
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
}

export function CalendarNavigation({
  onPrev,
  onNext,
  onToday,
  className,
  ...rest
}: CalendarNavigationProps) {
  return (
    <div className={["asapn-ecal-nav", className ?? ""].filter(Boolean).join(" ")} {...rest}>
      <button type="button" className="asapn-ecal-btn" aria-label="Previous" onClick={onPrev}>
        ‹
      </button>
      <button type="button" className="asapn-ecal-btn" onClick={onToday}>
        Today
      </button>
      <button type="button" className="asapn-ecal-btn" aria-label="Next" onClick={onNext}>
        ›
      </button>
    </div>
  );
}

export interface CalendarViewSwitcherProps extends React.HTMLAttributes<HTMLDivElement> {
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  views?: CalendarView[];
}

export function CalendarViewSwitcher({
  view,
  onViewChange,
  views = ["month", "week", "day", "agenda", "year"],
  className,
  ...rest
}: CalendarViewSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Calendar view"
      className={["asapn-ecal-views", className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      {views.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          className={["asapn-ecal-view-btn", view === v ? "active" : ""].filter(Boolean).join(" ")}
          onClick={() => onViewChange(v)}
        >
          {v.charAt(0).toUpperCase() + v.slice(1)}
        </button>
      ))}
    </div>
  );
}

export interface CalendarToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function CalendarToolbar({
  title,
  view,
  onViewChange,
  onPrev,
  onNext,
  onToday,
  className,
  ...rest
}: CalendarToolbarProps) {
  return (
    <div className={["asapn-ecal-toolbar", className ?? ""].filter(Boolean).join(" ")} {...rest}>
      <CalendarNavigation onPrev={onPrev} onNext={onNext} onToday={onToday} />
      <h2 className="asapn-ecal-title">{title}</h2>
      <CalendarViewSwitcher view={view} onViewChange={onViewChange} />
    </div>
  );
}

export interface CalendarEventItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  event: ExpandedCalendarEvent;
  showTime?: boolean;
}

export function CalendarEventItem({
  event,
  showTime = false,
  className,
  style,
  ...rest
}: CalendarEventItemProps) {
  const timeText =
    showTime && !event.allDay
      ? `${String(event.startDate.getHours()).padStart(2, "0")}:${String(
          event.startDate.getMinutes(),
        ).padStart(2, "0")}`
      : null;

  return (
    <button
      type="button"
      disabled={event.disabled}
      aria-label={`${event.title}${event.category ? ` (${event.category})` : ""}`}
      className={["asapn-ecal-event", className ?? ""].filter(Boolean).join(" ")}
      style={
        event.color
          ? ({ "--_ec-ev-color": event.color, ...style } as React.CSSProperties)
          : style
      }
      {...rest}
    >
      <span className="asapn-ecal-event-title">{event.title}</span>
      {timeText ? <span className="asapn-ecal-event-time">{timeText}</span> : null}
    </button>
  );
}

export interface CalendarEventPopoverProps {
  event: ExpandedCalendarEvent;
  onClose: () => void;
  onDelete?: (event: CalendarEvent) => void;
}

export function CalendarEventPopover({ event, onClose, onDelete }: CalendarEventPopoverProps) {
  return (
    <div role="dialog" aria-label={event.title} className="asapn-ecal-popover">
      <div className="asapn-nc-item-top">
        <strong>{event.title}</strong>
        <button type="button" className="asapn-ecal-btn" aria-label="Close event details" onClick={onClose}>
          ×
        </button>
      </div>
      {event.category ? (
        <span className="asapn-nc-unread-pill">{event.category}</span>
      ) : null}
      <div className="asapn-nc-item-desc">
        {event.allDay
          ? event.startDate.toDateString()
          : `${event.startDate.toLocaleString()} – ${event.endDate.toLocaleTimeString()}`}
      </div>
      {event.location ? <div className="asapn-nc-item-desc">Location: {event.location}</div> : null}
      {event.description ? <p className="asapn-nc-item-desc">{event.description}</p> : null}
      {onDelete ? (
        <button
          type="button"
          className="asapn-ecal-btn"
          onClick={() => {
            onDelete(event);
            onClose();
          }}
        >
          Delete event
        </button>
      ) : null}
    </div>
  );
}

export interface CalendarMonthViewProps {
  date: Date;
  selectedDate?: Date | null;
  events: ExpandedCalendarEvent[];
  weekStartsOn?: WeekDayIndex;
  locale?: string;
  showWeekends?: boolean;
  showWeekNumbers?: boolean;
  maxEventsPerDay?: number;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  onDateSelect?: (date: Date) => void;
  onEventClick?: (event: ExpandedCalendarEvent) => void;
}

export function CalendarMonthView({
  date,
  selectedDate,
  events,
  weekStartsOn = 0,
  locale = "en-US",
  showWeekends = true,
  showWeekNumbers = false,
  maxEventsPerDay = 3,
  minDate,
  maxDate,
  disabledDates,
  onDateSelect,
  onEventClick,
}: CalendarMonthViewProps) {
  const today = new Date();
  const grid = React.useMemo(
    () => getCalendarGridDays(date.getFullYear(), date.getMonth(), weekStartsOn),
    [date, weekStartsOn],
  );

  const visibleGrid = React.useMemo(
    () => (showWeekends ? grid : grid.filter((d) => d.getDay() !== 0 && d.getDay() !== 6)),
    [grid, showWeekends],
  );

  const cols = showWeekends ? 7 : 5;

  const weekdayLabels = React.useMemo(() => {
    const baseSunday = new Date(2024, 0, 7);
    const list: string[] = [];
    for (let i = 0; i < 7; i += 1) {
      const d = addDays(baseSunday, (weekStartsOn + i) % 7);
      if (!showWeekends && (d.getDay() === 0 || d.getDay() === 6)) continue;
      list.push(new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d));
    }
    return list;
  }, [locale, weekStartsOn, showWeekends]);

  return (
    <div style={{ "--_ec-cols": cols } as React.CSSProperties}>
      <div
        className={[
          "asapn-ecal-month-header",
          showWeekNumbers ? "asapn-ecal-month-header-weeks" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showWeekNumbers ? <span className="asapn-ecal-weekday">Wk</span> : null}
        {weekdayLabels.map((wd) => (
          <span key={wd} className="asapn-ecal-weekday">
            {wd}
          </span>
        ))}
      </div>

      <div
        role="grid"
        aria-label="Month schedule"
        className={[
          "asapn-ecal-month-grid",
          showWeekNumbers ? "asapn-ecal-month-grid-weeks" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {visibleGrid.map((day, idx) => {
          const isRowStart = idx % cols === 0;
          const isOutside = day.getMonth() !== date.getMonth();
          const disabled = isDateDisabled(day, { minDate, maxDate, disabledDates });
          const dayEvents = getEventsForDate(events, day);
          const visibleEvents = dayEvents.slice(0, maxEventsPerDay);
          const overflow = Math.max(0, dayEvents.length - maxEventsPerDay);

          return (
            <React.Fragment key={`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`}>
              {showWeekNumbers && isRowStart ? (
                <span className="asapn-ecal-weeknum">{getISOWeekNumber(day)}</span>
              ) : null}
              <div
                role="gridcell"
                aria-selected={isSameDay(day, selectedDate)}
                data-outside={isOutside ? "true" : undefined}
                data-selected={isSameDay(day, selectedDate) ? "true" : undefined}
                data-disabled={disabled ? "true" : undefined}
                className="asapn-ecal-cell"
                onClick={() => {
                  if (!disabled) onDateSelect?.(day);
                }}
              >
                <button
                  type="button"
                  disabled={disabled}
                  data-today={isSameDay(day, today) ? "true" : undefined}
                  aria-label={day.toDateString()}
                  className="asapn-ecal-day-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled) onDateSelect?.(day);
                  }}
                >
                  {day.getDate()}
                </button>

                {visibleEvents.map((ev) => (
                  <CalendarEventItem
                    key={ev.instanceId}
                    event={ev}
                    showTime
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick?.(ev);
                    }}
                  />
                ))}

                {overflow > 0 ? (
                  <button
                    type="button"
                    className="asapn-ecal-more"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDateSelect?.(day);
                    }}
                  >
                    +{overflow} more
                  </button>
                ) : null}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

export interface CalendarTimeGridProps {
  days: Date[];
  events: ExpandedCalendarEvent[];
  locale?: string;
  onSlotSelect?: (date: Date) => void;
  onEventClick?: (event: ExpandedCalendarEvent) => void;
}

export function CalendarTimeGrid({
  days,
  events,
  locale = "en-US",
  onSlotSelect,
  onEventClick,
}: CalendarTimeGridProps) {
  const hours = Array.from({ length: 12 }, (_, idx) => idx + 8); // 08:00 - 19:00

  return (
    <div className="asapn-ecal-timegrid" style={{ "--_ec-cols": days.length } as React.CSSProperties}>
      <div className="asapn-ecal-time-header">
        <span className="asapn-ecal-weekday">Time</span>
        {days.map((d) => (
          <span key={d.toDateString()} className="asapn-ecal-weekday">
            {new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" }).format(d)}
          </span>
        ))}
      </div>

      {hours.map((hour) => (
        <div key={hour} className="asapn-ecal-time-row">
          <span className="asapn-ecal-time-label">{`${String(hour).padStart(2, "0")}:00`}</span>
          {days.map((d) => {
            const slotEvents = getEventsForDate(events, d).filter(
              (ev) => ev.allDay ? hour === 8 : ev.startDate.getHours() === hour,
            );
            return (
              <div
                key={`${d.toDateString()}-${hour}`}
                className="asapn-ecal-slot"
                onClick={() => {
                  const slotDate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0);
                  onSlotSelect?.(slotDate);
                }}
              >
                {slotEvents.map((ev) => (
                  <CalendarEventItem
                    key={ev.instanceId}
                    event={ev}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick?.(ev);
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function CalendarWeekView({
  date,
  events,
  weekStartsOn = 0,
  showWeekends = true,
  locale = "en-US",
  onDateSelect,
  onEventClick,
}: {
  date: Date;
  events: ExpandedCalendarEvent[];
  weekStartsOn?: WeekDayIndex;
  showWeekends?: boolean;
  locale?: string;
  onDateSelect?: (d: Date) => void;
  onEventClick?: (ev: ExpandedCalendarEvent) => void;
}) {
  const offset = (date.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(date, -offset);
  const allDays = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const days = showWeekends ? allDays : allDays.filter((d) => d.getDay() !== 0 && d.getDay() !== 6);

  return (
    <CalendarTimeGrid
      days={days}
      events={events}
      locale={locale}
      onSlotSelect={onDateSelect}
      onEventClick={onEventClick}
    />
  );
}

export function CalendarDayView({
  date,
  events,
  locale = "en-US",
  onDateSelect,
  onEventClick,
}: {
  date: Date;
  events: ExpandedCalendarEvent[];
  locale?: string;
  onDateSelect?: (d: Date) => void;
  onEventClick?: (ev: ExpandedCalendarEvent) => void;
}) {
  return (
    <CalendarTimeGrid
      days={[date]}
      events={events}
      locale={locale}
      onSlotSelect={onDateSelect}
      onEventClick={onEventClick}
    />
  );
}

export function CalendarAgendaView({
  events,
  locale = "en-US",
  onEventClick,
}: {
  events: ExpandedCalendarEvent[];
  locale?: string;
  onEventClick?: (ev: ExpandedCalendarEvent) => void;
}) {
  const sorted = React.useMemo(
    () => [...events].sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
    [events],
  );

  if (sorted.length === 0) {
    return <div className="asapn-ecal-state">No upcoming events in this range.</div>;
  }

  return (
    <div className="asapn-ecal-agenda">
      {sorted.map((ev) => (
        <div key={ev.instanceId} className="asapn-ecal-agenda-day">
          <div className="asapn-ecal-agenda-date">
            {new Intl.DateTimeFormat(locale, {
              weekday: "short",
              month: "short",
              day: "numeric",
            }).format(ev.startDate)}
          </div>
          <CalendarEventItem event={ev} showTime onClick={() => onEventClick?.(ev)} />
          {ev.location || ev.description ? (
            <div className="asapn-ecal-agenda-meta">
              {[ev.location, ev.description].filter(Boolean).join(" · ")}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function CalendarYearView({
  date,
  events,
  locale = "en-US",
  weekStartsOn = 0,
  onDateSelect,
}: {
  date: Date;
  events: ExpandedCalendarEvent[];
  locale?: string;
  weekStartsOn?: WeekDayIndex;
  onDateSelect?: (d: Date) => void;
}) {
  const year = date.getFullYear();
  return (
    <div className="asapn-ecal-year">
      {Array.from({ length: 12 }, (_, month) => {
        const title = new Intl.DateTimeFormat(locale, { month: "long" }).format(
          new Date(year, month, 1),
        );
        const days = getCalendarGridDays(year, month, weekStartsOn).filter(
          (d) => d.getMonth() === month,
        );

        return (
          <div key={month} className="asapn-ecal-mini-month">
            <div className="asapn-ecal-mini-title">{title}</div>
            <div className="asapn-ecal-mini-grid">
              {days.map((d) => {
                const hasEvents = getEventsForDate(events, d).length > 0;
                return (
                  <button
                    key={d.getDate()}
                    type="button"
                    className="asapn-ecal-mini-day"
                    data-has-events={hasEvents ? "true" : undefined}
                    onClick={() => onDateSelect?.(d)}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface EventCalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  events?: CalendarEvent[];
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onDateSelect?: (date: Date) => void;
  onEventCreate?: (date: Date) => void;
  onEventDelete?: (event: CalendarEvent) => void;
  weekStartsOn?: WeekDayIndex;
  locale?: string;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  showWeekends?: boolean;
  showWeekNumbers?: boolean;
  maxEventsPerDay?: number;
  size?: CalendarSize;
  readOnly?: boolean;
  loading?: boolean;
  // DatePicker-compatible mini-calendar props
  mode?: DatePickerCalendarProps["mode"];
  inline?: boolean;
  value?: DatePickerCalendarProps["value"];
  onChange?: DatePickerCalendarProps["onChange"];
}

export const Calendar = React.forwardRef<HTMLDivElement, EventCalendarProps>(function Calendar(
  props,
  ref,
) {
  if (props.inline || props.mode !== undefined) {
    return <DatePickerCalendar ref={ref} {...(props as DatePickerCalendarProps)} />;
  }

  const {
    events = [],
    date: dateProp,
    defaultDate,
    onDateChange,
    view: viewProp,
    defaultView = "month",
    onViewChange,
    onEventClick,
    onDateSelect,
    onEventCreate,
    onEventDelete,
    weekStartsOn = 0,
    locale = "en-US",
    minDate,
    maxDate,
    disabledDates,
    showWeekends = true,
    showWeekNumbers = false,
    maxEventsPerDay = 3,
    size = "md",
    readOnly = false,
    loading = false,
    mode: _mode,
    inline: _inline,
    value: _value,
    onChange: _onChange,
    className,
    ...rest
  } = props;

  void _mode;
  void _inline;
  void _value;
  void _onChange;

  const cal = useCalendar({
    date: dateProp,
    defaultDate,
    onDateChange,
    view: viewProp,
    defaultView,
    onViewChange,
  });

  const [selectedDate, setSelectedDate] = React.useState<Date | null>(cal.date);
  const [activeEvent, setActiveEvent] = React.useState<ExpandedCalendarEvent | null>(null);

  const rangeBounds = React.useMemo(() => {
    if (cal.view === "year") {
      return {
        start: new Date(cal.date.getFullYear(), 0, 1),
        end: new Date(cal.date.getFullYear(), 11, 31),
      };
    }
    return {
      start: addDays(new Date(cal.date.getFullYear(), cal.date.getMonth(), 1), -7),
      end: addDays(new Date(cal.date.getFullYear(), cal.date.getMonth() + 1, 0), 7),
    };
  }, [cal.date, cal.view]);

  const expandedEvents = React.useMemo(
    () => expandRecurringEvents(events, rangeBounds.start, rangeBounds.end),
    [events, rangeBounds],
  );

  const title = React.useMemo(() => {
    if (cal.view === "year") return String(cal.date.getFullYear());
    if (cal.view === "day") {
      return new Intl.DateTimeFormat(locale, {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(cal.date);
    }
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(cal.date);
  }, [cal.view, cal.date, locale]);

  const handleDateClick = (d: Date) => {
    setSelectedDate(d);
    onDateSelect?.(d);
    if (!readOnly) onEventCreate?.(d);
  };

  const handleEventClick = (ev: ExpandedCalendarEvent) => {
    setActiveEvent(ev);
    onEventClick?.(ev);
  };

  return (
    <div
      ref={ref}
      aria-busy={loading || undefined}
      className={["asapn-ecal", `asapn-ecal-${size}`, className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      <span className="asapn-ecal-sr-only" aria-live="polite">
        {cal.view} view, {title}
      </span>

      <CalendarToolbar
        title={title}
        view={cal.view}
        onViewChange={cal.setView}
        onPrev={cal.navigatePrev}
        onNext={cal.navigateNext}
        onToday={cal.navigateToday}
      />

      {loading ? (
        <div className="asapn-ecal-state">Loading schedule...</div>
      ) : cal.view === "month" ? (
        <CalendarMonthView
          date={cal.date}
          selectedDate={selectedDate}
          events={expandedEvents}
          weekStartsOn={weekStartsOn}
          locale={locale}
          showWeekends={showWeekends}
          showWeekNumbers={showWeekNumbers}
          maxEventsPerDay={maxEventsPerDay}
          minDate={minDate}
          maxDate={maxDate}
          disabledDates={disabledDates}
          onDateSelect={handleDateClick}
          onEventClick={handleEventClick}
        />
      ) : cal.view === "week" ? (
        <CalendarWeekView
          date={cal.date}
          events={expandedEvents}
          weekStartsOn={weekStartsOn}
          showWeekends={showWeekends}
          locale={locale}
          onDateSelect={handleDateClick}
          onEventClick={handleEventClick}
        />
      ) : cal.view === "day" ? (
        <CalendarDayView
          date={cal.date}
          events={expandedEvents}
          locale={locale}
          onDateSelect={handleDateClick}
          onEventClick={handleEventClick}
        />
      ) : cal.view === "agenda" ? (
        <CalendarAgendaView
          events={expandedEvents}
          locale={locale}
          onEventClick={handleEventClick}
        />
      ) : (
        <CalendarYearView
          date={cal.date}
          events={expandedEvents}
          locale={locale}
          weekStartsOn={weekStartsOn}
          onDateSelect={handleDateClick}
        />
      )}

      {activeEvent ? (
        <CalendarEventPopover
          event={activeEvent}
          onClose={() => setActiveEvent(null)}
          onDelete={!readOnly ? onEventDelete : undefined}
        />
      ) : null}
    </div>
  );
});
