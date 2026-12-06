import { Tabs, TabsContent, TabsList, TabsTrigger } from "@asapn/react";
import { TabsPlayground } from "@/components/tabs-playground";

export default function TabsDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Tabs</h1>
      <p className="docs-lead">
        WAI-ARIA compliant tabbed navigation built with <code>.asapn-tabs</code> and{" "}
        <code>@asapn/react</code>. Supports five visual variants, horizontal and vertical
        orientations, automatic or manual keyboard activation, lazy panel mounting, and
        icons/badges.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch between underline, pill, enclosed, vertical, and segmented variants, test keyboard
        arrow navigation, and copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <TabsPlayground />
      </div>

      <h2 id="variants">Visual Variants</h2>
      <p>
        Use <code>segmented</code> for compact view switchers or <code>pill</code> for soft
        navigation bars.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Tabs defaultValue="code" variant="segmented" size="sm">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
          </TabsList>
          <TabsContent value="preview">Live component preview panel.</TabsContent>
          <TabsContent value="code">Source code inspection panel.</TabsContent>
          <TabsContent value="tokens">Design token reference panel.</TabsContent>
        </Tabs>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Tabs, TabsList, TabsTrigger, TabsContent } from "@asapn/react";\n\n<Tabs defaultValue="overview" variant="underline">\n  <TabsList>\n    <TabsTrigger value="overview">Overview</TabsTrigger>\n    <TabsTrigger value="features">Features</TabsTrigger>\n    <TabsTrigger value="pricing">Pricing</TabsTrigger>\n  </TabsList>\n  <TabsContent value="overview">Overview content goes here.</TabsContent>\n  <TabsContent value="features">Features content goes here.</TabsContent>\n  <TabsContent value="pricing">Pricing content goes here.</TabsContent>\n</Tabs>`}</code>
      </div>
    </article>
  );
}
