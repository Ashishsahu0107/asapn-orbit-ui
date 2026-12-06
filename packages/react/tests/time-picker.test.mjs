import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  TimePicker,
  TimeRangePicker,
  TimeSlotPicker,
  parseTimeString,
  formatTimeParts,
  isTimeDisabled,
  isTimeRangeValid,
  groupTimeSlotsByPeriod,
} from "../dist/index.js";

test("parses and formats 12h/24h times, midnight, noon, and seconds accurately", () => {
  assert.deepEqual(parseTimeString("12:00 AM"), { hours: 0, minutes: 0, seconds: 0 });
  assert.deepEqual(parseTimeString("12:00 PM"), { hours: 12, minutes: 0, seconds: 0 });
  assert.deepEqual(parseTimeString("2:45 PM"), { hours: 14, minutes: 45, seconds: 0 });
  assert.deepEqual(parseTimeString("23:59:30"), { hours: 23, minutes: 59, seconds: 30 });
  assert.equal(parseTimeString("25:00"), null);

  assert.equal(
    formatTimeParts({ hours: 0, minutes: 5, seconds: 0 }, { format: "12h" }),
    "12:05 AM",
  );
  assert.equal(
    formatTimeParts({ hours: 14, minutes: 30, seconds: 15 }, { format: "24h", showSeconds: true }),
    "14:30:15",
  );
});

test("validates disabled times, ranges, overnight ranges, and slot grouping", () => {
  assert.equal(
    isTimeDisabled({ hours: 8, minutes: 0, seconds: 0 }, { minTime: "09:00", maxTime: "17:00" }),
    true,
  );
  assert.equal(
    isTimeDisabled({ hours: 12, minutes: 30, seconds: 0 }, { disabledHours: [12] }),
    true,
  );
  assert.equal(
    isTimeDisabled({ hours: 10, minutes: 15, seconds: 0 }, { disabledTimes: ["10:15"] }),
    true,
  );

  assert.equal(isTimeRangeValid("09:00", "17:00"), true);
  assert.equal(isTimeRangeValid("17:00", "09:00", { allowOvernight: false }), false);
  assert.equal(
    isTimeRangeValid("22:00", "02:00", { allowOvernight: true, minDurationMinutes: 120 }),
    true,
  );

  const grouped = groupTimeSlotsByPeriod([
    { value: "09:00" },
    { value: "13:00" },
    { value: "19:00" },
  ]);
  assert.deepEqual(
    grouped.map((g) => g.period),
    ["Morning", "Afternoon", "Evening"],
  );
});

test("renders accessible TimePicker variants, TimeRangePicker, and TimeSlotPicker", () => {
  const inputHtml = renderToStaticMarkup(
    React.createElement(TimePicker, {
      value: "14:30",
      format: "12h",
      showClear: true,
    }),
  );
  assert.match(inputHtml, /class="asapn-tp asapn-tp-md"/);
  assert.match(inputHtml, /value="02:30 PM"/);
  assert.match(inputHtml, /aria-label="Clear time"/);
  assert.match(inputHtml, /Selected time 02:30 PM/);

  const inlineDigital = renderToStaticMarkup(
    React.createElement(TimePicker, {
      variant: "inline",
      value: "09:15",
      minuteStep: 15,
    }),
  );
  assert.match(inlineDigital, /asapn-tp-panel-inline/);
  assert.match(inlineDigital, /role="listbox"/);
  assert.match(inlineDigital, /aria-selected="true"/);

  const rangeHtml = renderToStaticMarkup(
    React.createElement(TimeRangePicker, {
      value: { start: "09:00", end: "17:00" },
      format: "24h",
    }),
  );
  assert.match(rangeHtml, /aria-label="Start time"/);
  assert.match(rangeHtml, /aria-label="End time"/);

  const slotsHtml = renderToStaticMarkup(
    React.createElement(TimeSlotPicker, {
      slots: [
        { value: "09:00" },
        { value: "14:00", disabled: true },
        { value: "19:00" },
      ],
      value: "09:00",
    }),
  );
  assert.match(slotsHtml, /Morning/);
  assert.match(slotsHtml, /Afternoon/);
  assert.match(slotsHtml, /Evening/);
  assert.match(slotsHtml, /aria-pressed="true"/);
  assert.match(slotsHtml, /disabled=""/);
});
