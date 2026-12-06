import { ArrowRight, Folder, Home, Layers, Settings } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@asapn/react";
import { BreadcrumbPlayground } from "@/components/breadcrumb-playground";

export default function BreadcrumbDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Breadcrumb</h1>
      <p className="docs-lead">
        Semantic, keyboard-accessible navigation hierarchy built with <code>.asapn-breadcrumb</code>{" "}
        and <code>@asapn/react</code>. Supports five visual variants, custom separators,
        collapsible middle items with an accessible dropdown, truncation, and dynamic item lists.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Explore variants, sizes, separators, home icons, collapsed ellipsis menus, and label
        truncation, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <BreadcrumbPlayground />
      </div>

      <h2 id="variants">Visual Variants</h2>
      <p>
        Choose between <code>default</code>, <code>minimal</code>, <code>pill</code>,{" "}
        <code>contained</code>, and <code>icon</code> variants.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Breadcrumb
          variant="default"
          items={[
            { label: "Home", href: "#home" },
            { label: "Components", href: "#components" },
            { label: "Breadcrumb" },
          ]}
        />
        <Breadcrumb
          variant="minimal"
          items={[
            { label: "Home", href: "#home" },
            { label: "Components", href: "#components" },
            { label: "Breadcrumb" },
          ]}
        />
        <Breadcrumb
          variant="pill"
          items={[
            { label: "Home", href: "#home" },
            { label: "Components", href: "#components" },
            { label: "Breadcrumb" },
          ]}
        />
        <Breadcrumb
          variant="contained"
          items={[
            { label: "Home", href: "#home" },
            { label: "Components", href: "#components" },
            { label: "Breadcrumb" },
          ]}
        />
        <Breadcrumb
          variant="icon"
          items={[
            { label: "Home", href: "#home", icon: <Home size={13} /> },
            { label: "Workspace", href: "#workspace", icon: <Folder size={13} /> },
            { label: "Settings", icon: <Settings size={13} /> },
          ]}
        />
      </div>

      <h2 id="sizes-and-separators">Sizes &amp; Custom Separators</h2>
      <p>
        Use <code>sm</code>, <code>md</code>, or <code>lg</code> sizes with{" "}
        <code>chevron</code>, <code>slash</code>, <code>dot</code>, or any custom React node as a
        separator.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Breadcrumb
          size="sm"
          separator="slash"
          items={[
            { label: "Docs", href: "#docs" },
            { label: "Tokens", href: "#tokens" },
            { label: "Colors" },
          ]}
        />
        <Breadcrumb
          size="md"
          separator="dot"
          items={[
            { label: "Docs", href: "#docs" },
            { label: "Components", href: "#components" },
            { label: "Breadcrumb" },
          ]}
        />
        <Breadcrumb
          size="lg"
          separator={<ArrowRight size={13} />}
          items={[
            { label: "Organization", href: "#org" },
            { label: "Projects", href: "#projects" },
            { label: "ASAPN UI" },
          ]}
        />
      </div>

      <h2 id="collapsed-and-truncation">Collapsed Items &amp; Truncation</h2>
      <p>
        Set <code>maxItems</code> to collapse middle items into an accessible ellipsis dropdown menu
        (supporting <code>ArrowDown</code>, <code>ArrowUp</code>, <code>Home</code>,{" "}
        <code>End</code>, and <code>Escape</code>), and enable <code>truncate</code> for long labels.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Breadcrumb
          showHomeIcon
          maxItems={3}
          truncate
          items={[
            { label: "Home", href: "#home" },
            { label: "Engineering", href: "#engineering", icon: <Folder size={13} /> },
            { label: "Design Systems", href: "#design-systems", icon: <Layers size={13} /> },
            { label: "Core Packages", href: "#core" },
            { label: "Very Long Breadcrumb Component Documentation Title" },
          ]}
        />
        <Breadcrumb
          compact
          items={[
            { label: "Home", href: "#home" },
            { label: "Disabled Step", disabled: true },
            { label: "Current Page" },
          ]}
        />
      </div>

      <h2 id="usage">Compound Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@asapn/react";

<Breadcrumb ariaLabel="Main navigation">
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbLink href="/components">Components</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`}</code>
      </div>

      <h2 id="compound-preview">Live Compound Preview</h2>
      <div className="showcase-canvas asapn-mt-4">
        <Breadcrumb ariaLabel="Main navigation">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/docs/components">Components</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </article>
  );
}
