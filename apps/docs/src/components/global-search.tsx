"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandLoading,
  groupCommands,
  type CommandItemData,
} from "@asapn/react";
import { filterSearchIndex, searchIndex, type SearchEntry } from "@/lib/search-index";

function highlight(text: string, query: string) {
  const normalized = query.trim();
  if (!normalized) return text;
  const index = text.toLowerCase().indexOf(normalized.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="asapn-cmd-highlight">
        {text.slice(index, index + normalized.length)}
      </mark>
      {text.slice(index + normalized.length)}
    </>
  );
}

export function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 120);
    return () => window.clearTimeout(timer);
  }, [open]);

  const results = useMemo(() => filterSearchIndex(searchIndex, query), [query]);

  const commands: CommandItemData[] = results.map((entry) => ({
    id: entry.id,
    label: entry.title,
    description: entry.description,
    category: entry.category,
    keywords: entry.keywords,
  }));

  const navigate = (entry: SearchEntry) => {
    setOpen(false);
    setQuery("");
    const [path, hash] = entry.href.split("#");
    const section = hash ?? entry.section;
    router.push(section ? `${path}#${section}` : path);
  };

  const grouped = groupCommands(commands);

  return (
    <>
      <button
        type="button"
        className="global-search-trigger"
        onClick={() => setOpen(true)}
        aria-label="Search documentation"
        aria-haspopup="dialog"
      >
        <Search size={15} />
        <span className="global-search-label">Search</span>
        <kbd>{isMac ? "⌘" : "Ctrl"} + K</kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        size="lg"
        aria-label="Search ASAPN UI documentation"
      >
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search components and documentation..."
          shortcutHint="ESC"
        />
        <CommandList>
          {loading ? (
            <CommandLoading label="Indexing documentation..." />
          ) : results.length === 0 ? (
            <CommandEmpty>
              {query.trim() ? `No results for "${query.trim()}"` : "No documentation found"}
            </CommandEmpty>
          ) : (
            grouped.map((group) => (
              <CommandGroup key={group.heading} heading={group.heading}>
                {group.items.map((command) => {
                  const entry = results.find((item) => item.id === command.id);
                  if (!entry) return null;
                  return (
                    <CommandItem
                      key={entry.id}
                      id={entry.id}
                      description={highlight(entry.description, query)}
                      onSelect={() => navigate(entry)}
                    >
                      {highlight(entry.title, query)}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
