import { TimePickerPlayground } from "@/components/time-picker-playground";

export default function TimePickerDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Time Picker</h1>
      <p className="docs-lead">
        Timezone-independent time selection built with <code>.asapn-tp</code> and{" "}
        <code>@asapn/react</code>. Supports 12h/24h formats, typed input validation, wheel,
        dropdown, digital, inline, range (with optional overnight support), and grouped time-slot
        pickers.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Explore all visual variants, 12-hour vs 24-hour formats, range selection, and grouped time
        slots, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <TimePickerPlayground />
      </div>

      <h2 id="time-format">Time Representation</h2>
      <p>
        Values are stored in canonical 24-hour <code>HH:mm</code> (or <code>HH:mm:ss</code> when{" "}
        <code>showSeconds</code> is enabled) strings, keeping time-only selection independent of
        local timezone offsets.
      </p>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { TimePicker, TimeRangePicker, TimeSlotPicker } from "@asapn/react";

<TimePicker
  value={selectedTime}
  onChange={setSelectedTime}
  format="24h"
  minuteStep={15}
  placeholder="Select time"
/>

<TimeRangePicker
  value={timeRange}
  onChange={setTimeRange}
  format="12h"
  allowOvernight={false}
/>

<TimeSlotPicker
  slots={availableSlots}
  value={selectedSlot}
  onChange={setSelectedSlot}
/>`}</code>
      </div>
    </article>
  );
}
