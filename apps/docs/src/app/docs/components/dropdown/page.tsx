import { DropdownPlayground } from "@/components/dropdown-playground";

export default function DropdownDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Dropdown Menu</h1>
      <p className="docs-lead">
        Accessible, composable action menus built with <code>.asapn-dropdown</code> and{" "}
        <code>@asapn/react</code>. Supports grouped items, descriptions, icons, nested submenus,
        destructive actions, viewport-overflow guards, and full keyboard navigation.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Test menu sizes, placements, nested submenus, and keyboard navigation (<code>Arrow</code>,{" "}
        <code>Home</code>, <code>End</code>, <code>Enter</code>, <code>Escape</code>), then copy
        the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <DropdownPlayground />
      </div>

      <h2 id="keyboard">Keyboard &amp; Focus Management</h2>
      <p>
        Triggers announce <code>aria-haspopup=&quot;menu&quot;</code> and{" "}
        <code>aria-expanded</code>. When opened, focus moves to the first enabled{" "}
        <code>menuitem</code>, arrow keys skip disabled items, and pressing <code>Escape</code> or
        selecting an item restores focus to the trigger.
      </p>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownItem } from "@asapn/react";\n\n<DropdownMenu>\n  <DropdownTrigger>Options</DropdownTrigger>\n  <DropdownContent>\n    <DropdownItem onSelect={() => {}}>Edit</DropdownItem>\n    <DropdownItem destructive onSelect={() => {}}>Delete</DropdownItem>\n  </DropdownContent>\n</DropdownMenu>`}</code>
      </div>
    </article>
  );
}
