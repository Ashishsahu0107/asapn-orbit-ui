import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DatePicker,
  Calendar,
  DateRangePicker,
  DateTimePicker,
  MonthPicker,
  YearPicker,
  toLocalDate,
  isLeapYear,
  getDaysInMonth,
  addMonths,
  getCalendarGridDays,
  formatDateValue,
  isDateDisabled,
  isRangeValid,
  getISOWeekNumber,
} from "../dist/index.js";

test("handles leap years, month clamping, local ISO parsing, and calendar grid generation", () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2023), false);
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2000), true);

  assert.equal(getDaysInMonth(2024, 1), 29);
  assert.equal(getDaysInMonth(2025, 1), 28);

  const jan31 = new Date(2025, 0, 31);
  const feb = addMonths(jan31, 1);
  assert.equal(feb.getFullYear(), 2025);
  assert.equal(feb.getMonth(), 1);
  assert.equal(feb.getDate(), 28);

  const parsed = toLocalDate("2026-03-15");
  assert.ok(parsed);
  assert.equal(parsed.getFullYear(), 2026);
  assert.equal(parsed.getMonth(), 2);
  assert.equal(parsed.getDate(), 15);
  assert.equal(formatDateValue(parsed, "YYYY-MM-DD"), "2026-03-15");
  assert.equal(formatDateValue(parsed, "DD/MM/YYYY"), "15/03/2026");

  const grid = getCalendarGridDays(2026, 2, 1);
  assert.equal(grid.length, 42);
  assert.equal(grid[0].getDay(), 1);
  assert.equal(getISOWeekNumber(new Date(2026, 0, 1)), 1);
});

test("validates disabled dates, weekdays, min/max bounds, and date ranges", () => {
  const minDate = new Date(2026, 2, 10);
  const maxDate = new Date(2026, 2, 20);
  const disabledDate = new Date(2026, 2, 15);

  assert.equal(isDateDisabled(new Date(2026, 2, 9), { minDate, maxDate }), true);
  assert.equal(isDateDisabled(new Date(2026, 2, 21), { minDate, maxDate }), true);
  assert.equal(isDateDisabled(disabledDate, { disabledDates: [disabledDate] }), true);
  assert.equal(isDateDisabled(new Date(2026, 2, 14), { disabledDays: [6] }), true);

  assert.equal(
    isRangeValid(new Date(2026, 2, 12), new Date(2026, 2, 16), {
      disabledDates: [disabledDate],
    }),
    false,
  );
  assert.equal(
    isRangeValid(new Date(2026, 2, 16), new Date(2026, 2, 12)),
    false,
  );
  assert.equal(
    isRangeValid(new Date(2026, 2, 10), new Date(2026, 2, 14), {
      minRange: 3,
      maxRange: 7,
    }),
    true,
  );
});

test("renders accessible DatePicker, Calendar, DateRangePicker, DateTimePicker, MonthPicker, and YearPicker", () => {
  const dpHtml = renderToStaticMarkup(
    React.createElement(DatePicker, {
      value: new Date(2026, 5, 10),
      format: "YYYY-MM-DD",
      showClear: true,
    }),
  );
  assert.match(dpHtml, /class="asapn-dp asapn-dp-md"/);
  assert.match(dpHtml, /aria-haspopup="dialog"/);
  assert.match(dpHtml, /2026-06-10/);
  assert.match(dpHtml, /aria-label="Clear date"/);

  const inlineHtml = renderToStaticMarkup(
    React.createElement(Calendar, {
      inline: true,
      showWeekNumbers: true,
      value: new Date(2026, 5, 10),
    }),
  );
  assert.match(inlineHtml, /role="grid"/);
  assert.match(inlineHtml, /role="gridcell"/);
  assert.match(inlineHtml, /asapn-cal-weeknum/);
  assert.match(inlineHtml, /data-selected="true"/);
  assert.match(inlineHtml, /aria-label="Previous month"/);
  assert.match(inlineHtml, /aria-label="Next month"/);

  const rangeHtml = renderToStaticMarkup(
    React.createElement(DateRangePicker, {
      value: { start: new Date(2026, 5, 10), end: new Date(2026, 5, 15) },
      format: "YYYY-MM-DD",
      presets: true,
    }),
  );
  assert.match(rangeHtml, /2026-06-10 – 2026-06-15/);

  const dtHtml = renderToStaticMarkup(
    React.createElement(DateTimePicker, {
      value: new Date(2026, 5, 10, 14, 30),
      timeFormat: "24h",
    }),
  );
  assert.match(dtHtml, /asapn-dp-trigger/);

  const monthHtml = renderToStaticMarkup(
    React.createElement(MonthPicker, { value: { month: 5, year: 2026 } }),
  );
  assert.match(monthHtml, /role="grid"[^>]*aria-label="Select month"/);
  assert.match(monthHtml, /data-selected="true"/);

  const yearHtml = renderToStaticMarkup(
    React.createElement(YearPicker, { value: 2026 }),
  );
  assert.match(yearHtml, /role="grid"[^>]*aria-label="Select year"/);
  assert.match(yearHtml, /data-selected="true"/);
});
