import { CommandPalettePlayground } from "@/components/command-palette-playground";

export default function CommandPaletteDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Command Palette</h1>
      <p className="docs-lead">
        Keyboard-first command search and execution interface built with <code>.asapn-cmd</code>{" "}
        and <code>@asapn/react</code>. Supports <code>Ctrl/Cmd + K</code> activation, fuzzy search
        with match highlighting, grouped commands, shortcut badges, loading/empty states, and full
        keyboard navigation.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Search commands directly in the embedded preview or press <code>Ctrl + K</code> /{" "}
        <code>Cmd + K</code> to open the modal command dialog.
      </p>
      <div className="docs-showcase-wrap">
        <CommandPalettePlayground />
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { CommandPalette } from "@asapn/react";

function App() {
  return (
    <CommandPalette
      shortcut="mod+k"
      placeholder="Search commands..."
      commands={[
        {
          id: "dashboard",
          label: "Open Dashboard",
          category: "Navigation",
          keywords: ["home", "overview"],
          shortcut: ["G", "D"],
          onSelect: () => console.log("Dashboard opened"),
        },
        {
          id: "settings",
          label: "Open Settings",
          category: "Navigation",
          keywords: ["preferences"],
          onSelect: () => console.log("Settings opened"),
        },
      ]}
    />
  );
}`}</code>
      </div>

      <h2 id="compound-usage">Compound Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
} from "@asapn/react";

<CommandDialog open={open} onOpenChange={setOpen}>
  <CommandInput placeholder="Search commands..." />
  <CommandList>
    <CommandEmpty>No commands found.</CommandEmpty>
    <CommandGroup heading="Navigation">
      <CommandItem onSelect={openDashboard}>Open Dashboard</CommandItem>
      <CommandItem onSelect={openSettings}>Open Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</CommandDialog>`}</code>
      </div>
    </article>
  );
}
