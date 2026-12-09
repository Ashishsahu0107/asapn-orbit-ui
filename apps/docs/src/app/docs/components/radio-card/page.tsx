import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RadioCard, RadioCardGroup } from "@asapn/react";
import { RadioCardPlayground } from "@/components/choice-card-playground";

export default function RadioCardDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Radio Card</h1>
      <p className="docs-lead">
        Visually rich single-selection cards built on native radio inputs with full keyboard
        arrow-key navigation, responsive grids, badges, pricing, icons, images, and form validation.
      </p>

      <h2 id="interactive-playground">Interactive Playground</h2>
      <p>
        Switch variants, card sizes, grid columns, and error states to preview live behavior and copy
        React or HTML/CSS code.
      </p>
      <RadioCardPlayground />

      <h2 id="visual-variants">Visual Variants</h2>
      <p>
        Supports <code>default</code>, <code>outlined</code>, <code>filled</code>,{" "}
        <code>elevated</code>, <code>minimal</code>, <code>icon</code>, <code>image</code>,{" "}
        <code>horizontal</code>, and <code>vertical</code> card treatments.
      </p>

      <div className="docs-preview-stack" style={{ display: "grid", gap: "1rem" }}>
        <RadioCardGroup
          label="Elevated & Filled Examples"
          defaultValue="elevated-pro"
          variant="elevated"
          columns={2}
        >
          <RadioCard
            value="elevated-starter"
            title="Starter"
            price="Free"
            description="Ideal for prototypes and personal sandboxes."
          />
          <RadioCard
            value="elevated-pro"
            title="Growth"
            badge="Recommended"
            price="$49/mo"
            description="Production scaling with priority support."
          />
        </RadioCardGroup>
      </div>

      <h2 id="accessibility">Accessibility</h2>
      <ul>
        <li>
          Backed by native <code>&lt;input type=&quot;radio&quot;&gt;</code> elements inside a
          semantic <code>&lt;fieldset&gt;</code> and <code>role=&quot;radiogroup&quot;</code>.
        </li>
        <li>
          Supports full-card click targets, <code>Arrow</code> key navigation, visible focus rings,
          and non-color selection indicators.
        </li>
        <li>
          Associates helper text and <code>role=&quot;alert&quot;</code> validation messages via{" "}
          <code>aria-describedby</code>.
        </li>
      </ul>

      <Link className="docs-next" href="/docs/components/choice-card">
        Continue to Choice Card <ArrowRight size={15} />
      </Link>
    </article>
  );
}
