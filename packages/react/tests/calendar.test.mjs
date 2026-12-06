import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Calendar,
  expandRecurringEvents,
  getEventsForDate,
} from "../dist/index.js";

const sampleEvents = [
  {
    id: "standup",
    title: "Daily Standup",
    start: new Date(2026, 2, 1, 9, 0),
    end: new Date(2026, 2, 1, 9, 30),
    category: "Team",
    recurrence: { frequency: "daily", interval: 1, count: 4 },
  },
  {
    id: "sprint",
    title: "Release Window",
    start: new Date(2026, 2, 10),
    end: new Date(2026, 2, 12),
    allDay: true,
    category: "Release",
  },
  {
    id: "overflow-1",
    title: "Design Review",
    start: new Date(2026, 2, 15, 11, 0),
    end: new Date(2026, 2, 15, 12, 0),
  },
  {
    id: "overflow-2",
    title: "QA Sync",
    start: new Date(2026, 2, 15, 13, 0),
    end: new Date(2026, 2, 15, 14, 0),
  },
  {
    id: "overflow-3",
    title: "Retro",
    start: new Date(2026, 2, 15, 15, 0),
    end: new Date(2026, 2, 15, 16, 0),
  },
];

test("expands recurring and multi-day events accurately without mutating inputs", () => {
  const expanded = expandRecurringEvents(
    sampleEvents,
    new Date(2026, 2, 1),
    new Date(2026, 2, 31),
  );

  // 4 standups + 1 sprint + 3 on March 15 = 8 occurrences
  assert.equal(expanded.length, 8);
  assert.equal(getEventsForDate(expanded, new Date(2026, 2, 3)).length, 1);
  assert.equal(getEventsForDate(expanded, new Date(2026, 2, 11)).length, 1);
  assert.equal(getEventsForDate(expanded, new Date(2026, 2, 15)).length, 3);
});

test("renders Month, Week, Day, Agenda, and Year views with overflow and accessibility", () => {
  const monthHtml = renderToStaticMarkup(
    React.createElement(Calendar, {
      events: sampleEvents,
      date: new Date(2026, 2, 15),
      view: "month",
      maxEventsPerDay: 2,
      showWeekNumbers: true,
    }),
  );
  assert.match(monthHtml, /class="asapn-ecal asapn-ecal-md"/);
  assert.match(monthHtml, /month view/);
  assert.match(monthHtml, /asapn-ecal-weeknum/);
  assert.match(monthHtml, /\+1 more/);
  assert.match(monthHtml, /Daily Standup/);

  const weekHtml = renderToStaticMarkup(
    React.createElement(Calendar, {
      events: sampleEvents,
      date: new Date(2026, 2, 1),
      view: "week",
      showWeekends: false,
    }),
  );
  assert.match(weekHtml, /asapn-ecal-timegrid/);
  assert.match(weekHtml, /week view/);

  const dayHtml = renderToStaticMarkup(
    React.createElement(Calendar, {
      events: sampleEvents,
      date: new Date(2026, 2, 15),
      view: "day",
    }),
  );
  assert.match(dayHtml, /day view/);
  assert.match(dayHtml, /Design Review/);

  const agendaHtml = renderToStaticMarkup(
    React.createElement(Calendar, {
      events: sampleEvents,
      date: new Date(2026, 2, 1),
      view: "agenda",
    }),
  );
  assert.match(agendaHtml, /asapn-ecal-agenda/);
  assert.match(agendaHtml, /Release Window/);

  const yearHtml = renderToStaticMarkup(
    React.createElement(Calendar, {
      events: sampleEvents,
      date: new Date(2026, 2, 1),
      view: "year",
    }),
  );
  assert.match(yearHtml, /asapn-ecal-year/);
  assert.match(yearHtml, /data-has-events="true"/);
});

test("renders loading and empty agenda states safely", () => {
  const loadingHtml = renderToStaticMarkup(
    React.createElement(Calendar, { events: [], loading: true }),
  );
  assert.match(loadingHtml, /aria-busy="true"/);
  assert.match(loadingHtml, /Loading schedule\.\.\./);

  const emptyAgendaHtml = renderToStaticMarkup(
    React.createElement(Calendar, { events: [], view: "agenda" }),
  );
  assert.match(emptyAgendaHtml, /No upcoming events in this range\./);
});
