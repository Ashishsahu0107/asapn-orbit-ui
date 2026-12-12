"use client";

import * as React from "react";

export type CommandPaletteSize = "sm" | "md" | "lg";

export interface CommandItemData {
  id: string;
  label: string;
  description?: string;
  keywords?: string[];
  category?: string;
  shortcut?: string[];
  icon?: React.ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandGroupData {
  heading: string;
  items: CommandItemData[];
}

export function getCommandPaletteClassName({
  size = "md",
  inline = false,
  className,
}: {
  size?: CommandPaletteSize;
  inline?: boolean;
  className?: string;
} = {}): string {
  return [
    "asapn-cmd",
    `asapn-cmd-${size}`,
    inline ? "asapn-cmd-inline" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function fuzzyMatchScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  const t = text.toLowerCase();
  if (!q) return 1;
  const idx = t.indexOf(q);
  if (idx !== -1) {
    return idx === 0 ? 100 : 80 - Math.min(idx, 40);
  }
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
    if (t[ti] === q[qi]) qi += 1;
  }
  return qi === q.length ? 30 : 0;
}

export function filterCommands(
  commands: CommandItemData[],
  query: string,
  fuzzy = true,
): CommandItemData[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return commands;

  const scored: Array<{ item: CommandItemData; score: number }> = [];
  for (const item of commands) {
    const fields = [
      item.label,
      item.description ?? "",
      item.category ?? "",
      ...(item.keywords ?? []),
    ];
    let best = 0;
    for (const field of fields) {
      if (!field) continue;
      if (fuzzy) {
        best = Math.max(best, fuzzyMatchScore(trimmed, field));
      } else if (field.toLowerCase().includes(trimmed)) {
        best = Math.max(best, 100);
      }
    }
    if (best > 0) {
      scored.push({ item, score: best });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.item);
}

export function groupCommands(commands: CommandItemData[]): CommandGroupData[] {
  const map = new Map<string, CommandItemData[]>();
  for (const cmd of commands) {
    const heading = cmd.category ?? "Commands";
    const list = map.get(heading) ?? [];
    list.push(cmd);
    map.set(heading, list);
  }
  return Array.from(map.entries()).map(([heading, items]) => ({ heading, items }));
}

export function matchesShortcut(
  event: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean },
  shortcut: string,
): boolean {
  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return false;

  const targetKey = parts[parts.length - 1];
  const needsMod = parts.includes("mod");
  const needsCtrl = parts.includes("ctrl");
  const needsMeta = parts.includes("meta") || parts.includes("cmd");
  const needsAlt = parts.includes("alt");
  const needsShift = parts.includes("shift");

  if (event.key.toLowerCase() !== targetKey) return false;
  if (needsMod && !(event.ctrlKey || event.metaKey)) return false;
  if (needsCtrl && !event.ctrlKey) return false;
  if (needsMeta && !event.metaKey) return false;
  if (event.altKey !== needsAlt) return false;
  if (event.shiftKey !== needsShift) return false;

  return true;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === "undefined" || !(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="asapn-cmd-highlight">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export interface UseCommandPaletteOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  commands?: CommandItemData[];
  shortcut?: string | false;
  fuzzySearch?: boolean;
}

export function useCommandPalette({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  commands = [],
  shortcut = "mod+k",
  fuzzySearch = true,
}: UseCommandPaletteOptions = {}) {
  const isControlled = openProp !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = isControlled ? openProp : uncontrolledOpen;
  const [query, setQuery] = React.useState("");
  const [dynamicCommands, setDynamicCommands] = React.useState<CommandItemData[]>([]);

  const allCommands = React.useMemo(
    () => [...commands, ...dynamicCommands],
    [commands, dynamicCommands],
  );

  const filteredCommands = React.useMemo(
    () => filterCommands(allCommands, query, fuzzySearch),
    [allCommands, query, fuzzySearch],
  );

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (!next) setQuery("");
    },
    [isControlled, onOpenChange],
  );

  const registerCommand = React.useCallback((cmd: CommandItemData) => {
    setDynamicCommands((prev) => [...prev.filter((c) => c.id !== cmd.id), cmd]);
    return () => {
      setDynamicCommands((prev) => prev.filter((c) => c.id !== cmd.id));
    };
  }, []);

  React.useEffect(() => {
    if (!shortcut) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
      if (!hasModifier && isEditableElement(event.target)) return;
      if (matchesShortcut(event, shortcut)) {
        event.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [shortcut, open, setOpen]);

  return {
    open,
    setOpen,
    query,
    setQuery,
    commands: allCommands,
    filteredCommands,
    registerCommand,
  };
}

interface CommandContextValue {
  query: string;
  setQuery: (q: string) => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  listId: string;
  close: () => void;
  closeOnSelect: boolean;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);

function useCommandContext(): CommandContextValue {
  const ctx = React.useContext(CommandContext);
  if (!ctx) {
    return {
      query: "",
      setQuery: () => {},
      selectedId: null,
      setSelectedId: () => {},
      listId: "asapn-cmd-list",
      close: () => {},
      closeOnSelect: true,
    };
  }
  return ctx;
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export interface CommandDialogProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  size?: CommandPaletteSize;
  closeOnSelect?: boolean;
  inline?: boolean;
}

export const CommandDialog = React.forwardRef<HTMLDivElement, CommandDialogProps>(
  function CommandDialog(
    {
      open = true,
      onOpenChange,
      size = "md",
      closeOnSelect = true,
      inline = false,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const [query, setQuery] = React.useState("");
    const [selectedId, setSelectedId] = React.useState<string | null>(null);
    const listId = React.useId();
    const dialogRef = React.useRef<HTMLDivElement>(null);
    const previousFocusRef = React.useRef<HTMLElement | null>(null);

    const close = React.useCallback(() => {
      onOpenChange?.(false);
    }, [onOpenChange]);

    React.useEffect(() => {
      if (inline || !open) return;
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = prevOverflow;
        previousFocusRef.current?.focus?.();
      };
    }, [open, inline]);

    React.useEffect(() => {
      if (inline || !open) return;
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, inline, close]);

    const handleContainerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const container = dialogRef.current;
      if (!container) return;
      const items = Array.from(
        container.querySelectorAll<HTMLElement>(
          '[role="option"]:not([aria-disabled="true"])',
        ),
      );
      if (items.length === 0) return;

      const currentIdx = items.findIndex((el) => el.id === selectedId);
      let nextIdx = -1;

      if (event.key === "ArrowDown") {
        nextIdx = currentIdx < items.length - 1 ? currentIdx + 1 : 0;
      } else if (event.key === "ArrowUp") {
        nextIdx = currentIdx > 0 ? currentIdx - 1 : items.length - 1;
      } else if (event.key === "Home") {
        nextIdx = 0;
      } else if (event.key === "End") {
        nextIdx = items.length - 1;
      } else if (event.key === "Enter") {
        event.preventDefault();
        items[currentIdx === -1 ? 0 : currentIdx]?.click();
        return;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        const target = items[nextIdx];
        if (target) {
          setSelectedId(target.id);
          target.scrollIntoView?.({ block: "nearest" });
        }
      }
    };

    const ctxValue = React.useMemo<CommandContextValue>(
      () => ({
        query,
        setQuery,
        selectedId,
        setSelectedId,
        listId,
        close,
        closeOnSelect,
      }),
      [query, selectedId, listId, close, closeOnSelect],
    );

    if (!open && !inline) return null;

    const paletteNode = (
      <div
        ref={(node) => {
          dialogRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role={inline ? "region" : "dialog"}
        aria-modal={inline ? undefined : true}
        aria-label={rest["aria-label"] ?? "Command Palette"}
        className={getCommandPaletteClassName({ size, inline, className })}
        onKeyDown={handleContainerKeyDown}
        {...rest}
      >
        {children}
      </div>
    );

    return (
      <CommandContext.Provider value={ctxValue}>
        {inline ? (
          paletteNode
        ) : (
          <div
            className="asapn-cmd-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                close();
              }
            }}
          >
            {paletteNode}
          </div>
        )}
      </CommandContext.Provider>
    );
  },
);

export interface CommandInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value?: string;
  onValueChange?: (value: string) => void;
  shortcutHint?: string;
}

export const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  function CommandInput(
    {
      value,
      onValueChange,
      placeholder = "Search commands...",
      shortcutHint = "ESC",
      className,
      ...rest
    },
    ref,
  ) {
    const ctx = useCommandContext();
    const resolvedValue = value !== undefined ? value : ctx.query;

    return (
      <div className="asapn-cmd-input-wrap">
        <span className="asapn-cmd-search-icon">
          <SearchIcon />
        </span>
        <input
          ref={ref}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={ctx.listId}
          aria-activedescendant={ctx.selectedId ?? undefined}
          aria-autocomplete="list"
          autoFocus
          placeholder={placeholder}
          value={resolvedValue}
          onChange={(event) => {
            const next = event.target.value;
            if (value === undefined) ctx.setQuery(next);
            onValueChange?.(next);
          }}
          className={["asapn-cmd-input", className ?? ""].filter(Boolean).join(" ")}
          {...rest}
        />
        {shortcutHint ? <kbd className="asapn-cmd-kbd">{shortcutHint}</kbd> : null}
      </div>
    );
  },
);

export type CommandListProps = React.HTMLAttributes<HTMLDivElement>;

export const CommandList = React.forwardRef<HTMLDivElement, CommandListProps>(
  function CommandList({ className, children, id, ...rest }, ref) {
    const ctx = useCommandContext();
    return (
      <div
        ref={ref}
        id={id ?? ctx.listId}
        role="listbox"
        aria-label="Command results"
        className={["asapn-cmd-list", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  heading?: React.ReactNode;
}

export const CommandGroup = React.forwardRef<HTMLDivElement, CommandGroupProps>(
  function CommandGroup({ heading, className, children, ...rest }, ref) {
    const headingId = React.useId();
    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={heading ? headingId : undefined}
        className={["asapn-cmd-group", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {heading ? (
          <div id={headingId} className="asapn-cmd-group-heading">
            {heading}
          </div>
        ) : null}
        {children}
      </div>
    );
  },
);

export interface CommandItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> {
  icon?: React.ReactNode;
  description?: React.ReactNode;
  shortcut?: string[];
  disabled?: boolean;
  onSelect?: () => void;
}

export const CommandItem = React.forwardRef<HTMLButtonElement, CommandItemProps>(
  function CommandItem(
    {
      icon,
      description,
      shortcut,
      disabled = false,
      onSelect,
      className,
      children,
      id,
      onClick,
      ...rest
    },
    ref,
  ) {
    const ctx = useCommandContext();
    const generatedId = React.useId();
    const itemId = id ?? generatedId;
    const isSelected = ctx.selectedId === itemId;

    return (
      <button
        ref={ref}
        id={itemId}
        type="button"
        role="option"
        aria-selected={isSelected}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        data-selected={isSelected ? "true" : undefined}
        className={["asapn-cmd-item", className ?? ""].filter(Boolean).join(" ")}
        onMouseEnter={() => {
          if (!disabled) ctx.setSelectedId(itemId);
        }}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
          onSelect?.();
          if (ctx.closeOnSelect) {
            ctx.close();
          }
        }}
        {...rest}
      >
        <span className="asapn-cmd-item-main">
          {icon ? <span className="asapn-cmd-item-icon">{icon}</span> : null}
          <span className="asapn-cmd-item-text">
            <span className="asapn-cmd-item-label">{children}</span>
            {description ? <span className="asapn-cmd-item-desc">{description}</span> : null}
          </span>
        </span>
        {shortcut && shortcut.length > 0 ? <CommandShortcut keys={shortcut} /> : null}
      </button>
    );
  },
);

export interface CommandShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  keys?: string[];
}

export const CommandShortcut = React.forwardRef<HTMLSpanElement, CommandShortcutProps>(
  function CommandShortcut({ keys = [], className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={["asapn-cmd-shortcut", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ??
          keys.map((key, idx) => (
            <kbd key={idx} className="asapn-cmd-kbd">
              {key}
            </kbd>
          ))}
      </span>
    );
  },
);

export type CommandEmptyProps = React.HTMLAttributes<HTMLDivElement>;

export const CommandEmpty = React.forwardRef<HTMLDivElement, CommandEmptyProps>(
  function CommandEmpty({ className, children = "No commands found.", ...rest }, ref) {
    return (
      <div
        ref={ref}
        role="status"
        className={["asapn-cmd-empty", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type CommandSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

export const CommandSeparator = React.forwardRef<HTMLDivElement, CommandSeparatorProps>(
  function CommandSeparator({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        role="separator"
        className={["asapn-cmd-separator", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      />
    );
  },
);

export interface CommandLoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
}

export const CommandLoading = React.forwardRef<HTMLDivElement, CommandLoadingProps>(
  function CommandLoading({ label = "Loading commands...", className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        className={["asapn-cmd-loading", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? (
          <>
            <span className="asapn-spinner asapn-spinner-circular asapn-spinner-sm asapn-spinner-primary" aria-hidden="true">
              <span className="asapn-spinner-graphic" />
            </span>
            <span>{label}</span>
          </>
        )}
      </div>
    );
  },
);

export interface CommandPaletteProps extends Omit<CommandDialogProps, "children"> {
  defaultOpen?: boolean;
  commands: CommandItemData[];
  placeholder?: string;
  shortcut?: string | false;
  searchable?: boolean;
  fuzzySearch?: boolean;
  loading?: boolean;
  error?: React.ReactNode;
  emptyMessage?: React.ReactNode;
  onCommandSelect?: (command: CommandItemData) => void;
}

export const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(
    {
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      commands,
      placeholder = "Search commands...",
      shortcut = "mod+k",
      searchable = true,
      fuzzySearch = true,
      loading = false,
      error,
      emptyMessage = "No commands found.",
      closeOnSelect = true,
      onCommandSelect,
      size = "md",
      inline = false,
      className,
      ...rest
    },
    ref,
  ) {
    const palette = useCommandPalette({
      open: openProp,
      defaultOpen,
      onOpenChange,
      commands,
      shortcut: inline ? false : shortcut,
      fuzzySearch,
    });

    const groups = React.useMemo(
      () => groupCommands(palette.filteredCommands),
      [palette.filteredCommands],
    );

    const shortcutLabel = shortcut ? shortcut.toUpperCase().replace("MOD", "Ctrl/⌘") : undefined;

    return (
      <CommandDialog
        ref={ref}
        open={palette.open}
        onOpenChange={palette.setOpen}
        size={size}
        closeOnSelect={closeOnSelect}
        inline={inline}
        className={className}
        {...rest}
      >
        {searchable ? (
          <CommandInput
            value={palette.query}
            onValueChange={palette.setQuery}
            placeholder={placeholder}
            shortcutHint={shortcutLabel}
          />
        ) : null}

        <span className="asapn-cmd-sr-only" aria-live="polite">
          {palette.filteredCommands.length} results available
        </span>

        <CommandList>
          {loading ? (
            <CommandLoading />
          ) : error ? (
            <CommandEmpty role="alert">{error}</CommandEmpty>
          ) : groups.length === 0 ? (
            <CommandEmpty>{emptyMessage}</CommandEmpty>
          ) : (
            groups.map((group, gIdx) => (
              <React.Fragment key={group.heading}>
                {gIdx > 0 ? <CommandSeparator /> : null}
                <CommandGroup heading={group.heading}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      icon={item.icon}
                      description={item.description}
                      shortcut={item.shortcut}
                      disabled={item.disabled}
                      onSelect={() => {
                        item.onSelect?.();
                        onCommandSelect?.(item);
                      }}
                    >
                      {highlightMatch(item.label, palette.query)}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </React.Fragment>
            ))
          )}
        </CommandList>
      </CommandDialog>
    );
  },
);
