import { Badge, Button, Card, CardContent, CardFooter, CardHeader } from "@asapn/react";
import { CardPlayground } from "@/components/card-playground";

export default function CardDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Card</h1>
      <p className="docs-lead">
        Flexible surface containers built with <code>.asapn-card</code> and{" "}
        <code>@asapn/react</code>. Includes <code>CardHeader</code>, <code>CardContent</code>,
        and <code>CardFooter</code> subcomponents, five variants, horizontal/vertical layouts, and
        keyboard-accessible interactive mode.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch variants, sizes, and orientations below, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <CardPlayground />
      </div>

      <h2 id="variants">Variants</h2>
      <p>
        Choose from <code>default</code>, <code>bordered</code>, <code>elevated</code>,{" "}
        <code>outlined</code>, and <code>interactive</code>.
      </p>
      <div className="asapn-cols-2 asapn-mt-4">
        <Card variant="default" title="Default" description="Standard surface card">
          <CardContent>Subtle border and clean surface background.</CardContent>
        </Card>
        <Card variant="bordered" title="Bordered" description="Stronger border emphasis">
          <CardContent>Ideal for structured grids and comparisons.</CardContent>
        </Card>
        <Card variant="elevated" title="Elevated" description="Medium shadow depth">
          <CardContent>Highlights featured content above the canvas.</CardContent>
        </Card>
        <Card variant="outlined" title="Outlined" description="Transparent background">
          <CardContent>Blends directly onto tinted or soft sections.</CardContent>
        </Card>
      </div>

      <h2 id="composition">Header, Content &amp; Footer</h2>
      <p>
        Compose <code>CardHeader</code>, <code>CardContent</code>, and <code>CardFooter</code>{" "}
        with ASAPN UI badges and buttons.
      </p>
      <div className="asapn-mt-4">
        <Card variant="bordered">
          <CardHeader
            title="Release 0.1.0"
            description="Design tokens and core CSS"
            action={<Badge variant="success">Stable</Badge>}
          />
          <CardContent>
            All core form and feedback primitives are now available across Light and Dark themes.
          </CardContent>
          <CardFooter>
            <span className="asapn-text-sm asapn-text-muted">Updated today</span>
            <Button size="xs" variant="primary">
              View changelog
            </Button>
          </CardFooter>
        </Card>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { Card, CardHeader, CardContent, CardFooter } from "@asapn/react";\n\n<Card variant="elevated">\n  <CardHeader title="Card title" description="Subtitle" />\n  <CardContent>Body content</CardContent>\n  <CardFooter>Footer</CardFooter>\n</Card>`}</code>
      </div>
    </article>
  );
}
