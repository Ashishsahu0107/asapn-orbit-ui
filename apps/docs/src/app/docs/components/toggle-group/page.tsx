import { ToggleGroup, ToggleGroupItem, Switch } from "@asapn/react";
import { ToggleGroupPlayground } from "@/components/toggle-group-playground";

export default function ToggleGroupDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Toggle Group &amp; Switch</h1>
      <p className="docs-lead">
        Accessible single/multiple toggle groups and enhanced boolean switches built with{" "}
        <code>.asapn-tg</code>, <code>.asapn-switch</code>, and <code>@asapn/react</code>.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test single vs multiple selection, toggle group variants, roving keyboard focus, and
        labeled/colored switches.
      </p>
      <div className="docs-showcase-wrap">
        <ToggleGroupPlayground />
      </div>

      <h2 id="constraints">Selection Constraints &amp; Switch Variants</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <ToggleGroup type="multiple" defaultValue={["bold"]} minSelected={1} maxSelected={2}>
          <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
          <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
          <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
          <ToggleGroupItem value="strike" disabled>
            Disabled
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="asapn-flex asapn-gap-4 asapn-flex-wrap">
          <Switch defaultChecked variant="outline" color="primary" label="Outline" />
          <Switch defaultChecked variant="filled" color="warning" label="Warning" />
          <Switch defaultChecked variant="compact" color="danger" label="Compact" />
        </div>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { ToggleGroup, ToggleGroupItem, Switch, SwitchLabel, SwitchDescription } from "@asapn/react";

<ToggleGroup type="single" value={alignment} onValueChange={setAlignment} variant="segmented">
  <ToggleGroupItem value="left">Left</ToggleGroupItem>
  <ToggleGroupItem value="center">Center</ToggleGroupItem>
  <ToggleGroupItem value="right">Right</ToggleGroupItem>
</ToggleGroup>

<Switch checked={enabled} onCheckedChange={setEnabled}>
  <SwitchLabel>Dark Mode</SwitchLabel>
  <SwitchDescription>Enable the dark appearance.</SwitchDescription>
</Switch>`}</code>
      </div>
    </article>
  );
}
