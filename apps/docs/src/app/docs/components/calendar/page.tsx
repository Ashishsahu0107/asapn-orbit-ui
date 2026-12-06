import { CalendarPlayground } from "@/components/calendar-playground";

export default function CalendarDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Calendar</h1>
      <p className="docs-lead">
        Full-featured event &amp; schedule calendar built with <code>.asapn-ecal</code> and{" "}
        <code>@asapn/react</code>. Supports Month, Week, Day, Agenda, and Year views, multi-day
        and all-day events, recurring event expansion, overflow indicators, and event detail
        popovers.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch between Month, Week, Day, Agenda, and Year views, click events to inspect details,
        and toggle weekends or week numbers.
      </p>
      <div className="docs-showcase-wrap">
        <CalendarPlayground />
      </div>

      <h2 id="recurrence-and-timezone">Recurrence &amp; Timezone Behavior</h2>
      <p>
        <code>expandRecurringEvents</code> expands <code>daily</code>, <code>weekly</code>,{" "}
        <code>monthly</code>, and <code>yearly</code> schedules within the active view window
        without mutating prop objects. Date-only ISO strings (<code>YYYY-MM-DD</code>) resolve to
        local midnight to prevent UTC shift.
      </p>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Calendar } from "@asapn/react";

<Calendar
  events={events}
  defaultView="week"
  weekStartsOn={1}
  showWeekends
  onDateSelect={(date) => console.log("Selected:", date)}
  onEventClick={(event) => console.log("Event:", event)}
/>`}</code>
      </div>
    </article>
  );
}
