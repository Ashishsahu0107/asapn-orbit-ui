import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ChoiceCard, ChoiceCardGroup } from "@asapn/react";
import { ChoiceCardPlayground } from "@/components/choice-card-playground";

export default function ChoiceCardDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Choice Card</h1>
      <p className="docs-lead">
        Flexible single or multi-select option cards with <code>minSelected</code>,{" "}
        <code>maxSelected</code>, required constraints, custom content, and native form integration.
      </p>

      <h2 id="interactive-playground">Interactive Playground</h2>
      <p>
        Explore multi-selection constraints, visual variants, and copyable React or HTML/CSS
        snippets.
      </p>
      <ChoiceCardPlayground />

      <h2 id="validation-and-forms">Validation &amp; Form Integration</h2>
      <p>
        Pass <code>name</code>, <code>required</code>, <code>error</code>, and{" "}
        <code>helperText</code> to integrate directly with standard HTML forms and display accessible
        inline validation states.
      </p>

      <div className="docs-preview-stack" style={{ display: "grid", gap: "1rem" }}>
        <ChoiceCardGroup
          label="Notification channels"
          defaultValue={["email"]}
          minSelected={1}
          variant="filled"
          columns={2}
          helperText="At least one channel must remain enabled."
        >
          <ChoiceCard
            value="email"
            title="Email Digests"
            description="Daily summary of critical account activity."
          />
          <ChoiceCard
            value="webhook"
            title="Webhook Events"
            badge="Developer"
            description="Signed JSON payloads delivered to your endpoint."
          />
        </ChoiceCardGroup>
      </div>

      <h2 id="api-reference">API Summary</h2>
      <ul>
        <li>
          <code>ChoiceCardGroup</code>: manages <code>single</code> or <code>multiple</code>{" "}
          selection, <code>options</code> array rendering, <code>columns</code>,{" "}
          <code>minSelected</code>, <code>maxSelected</code>, <code>required</code>, and{" "}
          <code>error</code>.
        </li>
        <li>
          <code>ChoiceCard</code>, <code>ChoiceCardIndicator</code>,{" "}
          <code>ChoiceCardContent</code>, <code>ChoiceCardTitle</code>,{" "}
          <code>ChoiceCardDescription</code>, <code>ChoiceCardBadge</code>, and{" "}
          <code>useChoiceCards</code>.
        </li>
      </ul>

      <Link className="docs-next" href="/docs/components/toggle-group">
        Continue to Toggle Group <ArrowRight size={15} />
      </Link>
    </article>
  );
}
