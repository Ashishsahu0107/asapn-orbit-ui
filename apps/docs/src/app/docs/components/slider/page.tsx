import { Slider } from "@asapn/react";
import { SliderPlayground } from "@/components/slider-playground";

export default function SliderDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Slider</h1>
      <p className="docs-lead">
        WAI-ARIA compliant single-value and dual-thumb range sliders built with{" "}
        <code>.asapn-slider</code> and <code>@asapn/react</code>. Supports pointer dragging,
        decimal steps, range distance constraints, marks, vertical orientation, and tooltips.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch variants, semantic colors, sizes, single vs range thumbs, vertical orientation,
        marks, and tooltips, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <SliderPlayground />
      </div>

      <h2 id="examples">Decimal Steps, Disabled &amp; Read-Only</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Slider
          label="Opacity"
          defaultValue={0.6}
          min={0}
          max={1}
          step={0.1}
          showValue
          color="success"
        />
        <Slider label="Disabled" defaultValue={40} disabled showValue />
        <Slider label="Read-Only" defaultValue={75} readOnly showValue color="warning" />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Slider } from "@asapn/react";

<Slider
  value={volume}
  onValueChange={setVolume}
  min={0}
  max={100}
  step={1}
  showTooltip
/>

<Slider
  value={[20, 80]}
  onValueChange={setPriceRange}
  min={0}
  max={100}
  step={5}
  minDistance={10}
/>`}</code>
      </div>
    </article>
  );
}
