import { DatePickerPlayground } from "@/components/date-picker-playground";

export default function DatePickerDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Date Picker</h1>
      <p className="docs-lead">
        Timezone-safe, keyboard-accessible date, range, month, year, and date-time selection
        components built with <code>.asapn-dp</code>, <code>.asapn-cal</code>, and{" "}
        <code>@asapn/react</code>.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch between single, inline, range with presets, date-time, and month/year pickers, then
        copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <DatePickerPlayground />
      </div>

      <h2 id="timezone-notes">Local Date &amp; Timezone Handling</h2>
      <p>
        All calendar cells operate on local calendar dates (<code>new Date(year, month, day)</code>
        ) and parse ISO <code>YYYY-MM-DD</code> strings without UTC offset shifting. Input{" "}
        <code>Date</code> instances are never mutated.
      </p>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { DatePicker, DateRangePicker, DateTimePicker } from "@asapn/react";

<DatePicker
  value={selectedDate}
  onChange={setSelectedDate}
  placeholder="Select a date"
  minDate={new Date()}
  showClear
/>

<DateRangePicker
  value={dateRange}
  onChange={setDateRange}
  numberOfMonths={2}
  presets
/>

<DateTimePicker
  value={selectedDateTime}
  onChange={setSelectedDateTime}
  timeFormat="24h"
  minuteStep={15}
/>`}</code>
      </div>
    </article>
  );
}
