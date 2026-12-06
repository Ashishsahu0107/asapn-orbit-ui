"use client";

import * as React from "react";

export type BreadcrumbVariant = "default" | "minimal" | "pill" | "contained" | "icon";

export type BreadcrumbSize = "sm" | "md" | "lg";

export type BreadcrumbSeparatorPreset = "slash" | "chevron" | "dot";

export type BreadcrumbSeparatorValue = BreadcrumbSeparatorPreset | React.ReactNode;

export interface BreadcrumbItemData {
  /** Visible label of the breadcrumb item. */
  label: React.ReactNode;
  /** Optional navigation URL. Omit for non-clickable items. */
  href?: string;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Marks the item as disabled and non-interactive. */
  disabled?: boolean;
  /** Explicitly marks this item as the current page. */
  current?: boolean;
  /** Optional item-level click handler. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
}

export interface BreadcrumbClassOptions {
  variant?: BreadcrumbVariant;
  size?: BreadcrumbSize;
  compact?: boolean;
  truncate?: boolean;
  className?: string;
}

export function getBreadcrumbClassName({
  variant = "default",
  size = "md",
  compact = false,
  truncate = false,
  className,
}: BreadcrumbClassOptions = {}): string {
  return [
    "asapn-breadcrumb",
    `asapn-breadcrumb-${variant}`,
    `asapn-breadcrumb-${size}`,
    compact ? "asapn-breadcrumb-compact" : "",
    truncate ? "asapn-breadcrumb-truncate" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export interface CollapsedBreadcrumbResult<T> {
  leading: T[];
  collapsed: T[];
  trailing: T[];
  isCollapsed: boolean;
}

/**
 * Splits breadcrumb items into leading, collapsed, and trailing groups
 * when item count exceeds `maxItems` (minimum 2).
 */
export function collapseBreadcrumbItems<T>(
  items: T[],
  maxItems?: number,
  collapsible = true,
): CollapsedBreadcrumbResult<T> {
  if (!collapsible || !maxItems || maxItems < 2 || items.length <= maxItems) {
    return { leading: items, collapsed: [], trailing: [], isCollapsed: false };
  }

  const trailingCount = Math.max(1, maxItems - 1);
  const leading = items.slice(0, 1);
  const trailing = items.slice(items.length - trailingCount);
  const collapsed = items.slice(1, items.length - trailingCount);

  return {
    leading,
    collapsed,
    trailing,
    isCollapsed: collapsed.length > 0,
  };
}

interface BreadcrumbContextValue {
  separator: BreadcrumbSeparatorValue;
  showHomeIcon: boolean;
  onNavigate?: (
    item: BreadcrumbItemData,
    index: number,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
}

const BreadcrumbContext = React.createContext<BreadcrumbContextValue>({
  separator: "chevron",
  showHomeIcon: false,
});

function DefaultHomeIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9 21v-6h6v6" />
    </svg>
  );
}

function DefaultChevronIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function DefaultEllipsisIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

function resolveSeparatorNode(separator: BreadcrumbSeparatorValue): React.ReactNode {
  if (separator === "slash") return "/";
  if (separator === "dot") return "•";
  if (separator === "chevron") return <DefaultChevronIcon />;
  return separator;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  /** Dynamic list of breadcrumb items. Optional when composing subcomponents manually. */
  items?: BreadcrumbItemData[];
  /** Visual style variant. */
  variant?: BreadcrumbVariant;
  /** Size preset. */
  size?: BreadcrumbSize;
  /** Separator preset ("slash" | "chevron" | "dot") or custom React node. */
  separator?: BreadcrumbSeparatorValue;
  /** Maximum visible items before middle items collapse into an ellipsis. */
  maxItems?: number;
  /** Renders a home icon on the first item when no custom icon is provided. */
  showHomeIcon?: boolean;
  /** Accessible navigation label. */
  ariaLabel?: string;
  /** Enables collapsing middle items when `maxItems` is exceeded. */
  collapsible?: boolean;
  /** Keeps items on a single horizontal scrollable line. */
  compact?: boolean;
  /** Truncates long item labels with ellipsis. */
  truncate?: boolean;
  /** Navigation callback for dynamic `items` links. */
  onNavigate?: (
    item: BreadcrumbItemData,
    index: number,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  /** Custom item renderer when using the `items` prop. */
  renderItem?: (
    item: BreadcrumbItemData,
    context: { isCurrent: boolean; index: number },
  ) => React.ReactNode;
}

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  function Breadcrumb(
    {
      items,
      variant = "default",
      size = "md",
      separator = "chevron",
      maxItems,
      showHomeIcon = false,
      ariaLabel = "Breadcrumb",
      collapsible = true,
      compact = false,
      truncate = false,
      onNavigate,
      renderItem,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const rootClassName = getBreadcrumbClassName({
      variant,
      size,
      compact,
      truncate,
      className,
    });

    const contextValue = React.useMemo<BreadcrumbContextValue>(
      () => ({ separator, showHomeIcon, onNavigate }),
      [separator, showHomeIcon, onNavigate],
    );

    const renderDynamicItem = (item: BreadcrumbItemData, index: number, total: number) => {
      const isCurrent = item.current ?? index === total - 1;
      const icon = item.icon ?? (index === 0 && showHomeIcon ? <DefaultHomeIcon /> : undefined);

      if (renderItem) {
        return (
          <BreadcrumbItem key={index}>
            {renderItem({ ...item, icon }, { isCurrent, index })}
          </BreadcrumbItem>
        );
      }

      if (isCurrent) {
        return (
          <BreadcrumbItem key={index}>
            <BreadcrumbPage icon={icon}>{item.label}</BreadcrumbPage>
          </BreadcrumbItem>
        );
      }

      const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        if (item.disabled) {
          event.preventDefault();
          return;
        }
        item.onClick?.(event);
        onNavigate?.(item, index, event);
      };

      if (!item.href && !item.onClick && !onNavigate) {
        return (
          <BreadcrumbItem key={index}>
            <span className="asapn-breadcrumb-link asapn-breadcrumb-link-disabled" aria-disabled="true">
              {icon ? <span className="asapn-breadcrumb-icon-slot">{icon}</span> : null}
              <span className="asapn-breadcrumb-label">{item.label}</span>
            </span>
          </BreadcrumbItem>
        );
      }

      return (
        <BreadcrumbItem key={index}>
          <BreadcrumbLink
            href={item.href}
            icon={icon}
            disabled={item.disabled}
            onClick={handleClick}
          >
            {item.label}
          </BreadcrumbLink>
        </BreadcrumbItem>
      );
    };

    const renderDynamicList = () => {
      if (!items || items.length === 0) return null;
      const { leading, collapsed, trailing, isCollapsed } = collapseBreadcrumbItems(
        items,
        maxItems,
        collapsible,
      );

      if (!isCollapsed) {
        return (
          <BreadcrumbList>
            {items.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 ? <BreadcrumbSeparator /> : null}
                {renderDynamicItem(item, idx, items.length)}
              </React.Fragment>
            ))}
          </BreadcrumbList>
        );
      }

      const trailingStartIndex = items.length - trailing.length;

      return (
        <BreadcrumbList>
          {leading.map((item, idx) => (
            <React.Fragment key={`lead-${idx}`}>
              {idx > 0 ? <BreadcrumbSeparator /> : null}
              {renderDynamicItem(item, idx, items.length)}
            </React.Fragment>
          ))}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis
              collapsedItems={collapsed}
              onNavigate={(item, cIdx, event) => onNavigate?.(item, 1 + cIdx, event)}
            />
          </BreadcrumbItem>
          {trailing.map((item, idx) => (
            <React.Fragment key={`trail-${idx}`}>
              <BreadcrumbSeparator />
              {renderDynamicItem(item, trailingStartIndex + idx, items.length)}
            </React.Fragment>
          ))}
        </BreadcrumbList>
      );
    };

    return (
      <BreadcrumbContext.Provider value={contextValue}>
        <nav
          ref={ref}
          aria-label={rest["aria-label"] ?? ariaLabel}
          className={rootClassName}
          {...rest}
        >
          {items ? renderDynamicList() : children}
        </nav>
      </BreadcrumbContext.Provider>
    );
  },
);

export type BreadcrumbListProps = React.OlHTMLAttributes<HTMLOListElement>;

export const BreadcrumbList = React.forwardRef<HTMLOListElement, BreadcrumbListProps>(
  function BreadcrumbList({ className, children, ...rest }, ref) {
    return (
      <ol
        ref={ref}
        className={["asapn-breadcrumb-list", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </ol>
    );
  },
);

export type BreadcrumbItemProps = React.LiHTMLAttributes<HTMLLIElement>;

export const BreadcrumbItem = React.forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  function BreadcrumbItem({ className, children, ...rest }, ref) {
    return (
      <li
        ref={ref}
        className={["asapn-breadcrumb-item", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </li>
    );
  },
);

export interface BreadcrumbLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Disables navigation and interaction. */
  disabled?: boolean;
  /** Optional custom link element (e.g., Next.js Link). */
  asChild?: boolean;
}

export const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  function BreadcrumbLink(
    { icon, disabled = false, href, onClick, className, children, asChild = false, ...rest },
    ref,
  ) {
    const linkClass = [
      "asapn-breadcrumb-link",
      disabled ? "asapn-breadcrumb-link-disabled" : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    const content = (
      <>
        {icon ? <span className="asapn-breadcrumb-icon-slot">{icon}</span> : null}
        <span className="asapn-breadcrumb-label">{children}</span>
      </>
    );

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<Record<string, unknown>>;
      return React.cloneElement(child, {
        className: [linkClass, child.props.className as string | undefined]
          .filter(Boolean)
          .join(" "),
        "aria-disabled": disabled || undefined,
      });
    }

    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    if (!href) {
      return (
        <button
          type="button"
          className={linkClass}
          disabled={disabled}
          aria-disabled={disabled || undefined}
          onClick={onClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
        >
          {content}
        </button>
      );
    }

    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : rest.tabIndex}
        className={linkClass}
        onClick={handleClick}
        {...rest}
      >
        {content}
      </a>
    );
  },
);

export interface BreadcrumbPageProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Optional leading icon. */
  icon?: React.ReactNode;
}

export const BreadcrumbPage = React.forwardRef<HTMLSpanElement, BreadcrumbPageProps>(
  function BreadcrumbPage({ icon, className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        aria-current="page"
        className={["asapn-breadcrumb-page", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {icon ? <span className="asapn-breadcrumb-icon-slot">{icon}</span> : null}
        <span className="asapn-breadcrumb-label">{children}</span>
      </span>
    );
  },
);

export interface BreadcrumbSeparatorProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** Override separator preset or node for this separator instance. */
  separator?: BreadcrumbSeparatorValue;
}

export const BreadcrumbSeparator = React.forwardRef<HTMLLIElement, BreadcrumbSeparatorProps>(
  function BreadcrumbSeparator({ separator, className, children, ...rest }, ref) {
    const context = React.useContext(BreadcrumbContext);
    const resolved = children ?? resolveSeparatorNode(separator ?? context.separator);

    return (
      <li
        ref={ref}
        role="presentation"
        aria-hidden="true"
        className={["asapn-breadcrumb-separator", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {resolved}
      </li>
    );
  },
);

export interface BreadcrumbEllipsisProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Collapsed items to display inside the accessible dropdown menu. */
  collapsedItems?: BreadcrumbItemData[];
  /** Accessible label for the ellipsis toggle button. */
  ariaLabel?: string;
  /** Callback invoked when a collapsed menu item is activated. */
  onNavigate?: (
    item: BreadcrumbItemData,
    index: number,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
}

export const BreadcrumbEllipsis = React.forwardRef<HTMLSpanElement, BreadcrumbEllipsisProps>(
  function BreadcrumbEllipsis(
    {
      collapsedItems = [],
      ariaLabel = "Show collapsed breadcrumb items",
      onNavigate,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const [open, setOpen] = React.useState(false);
    const wrapRef = React.useRef<HTMLSpanElement>(null);
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    const menuId = React.useId();

    React.useEffect(() => {
      if (!open) return;

      const handleOutside = (event: MouseEvent) => {
        if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      };

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
          buttonRef.current?.focus();
        }
      };

      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [open]);

    const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
      const items = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([aria-disabled="true"])',
        ),
      );
      if (items.length === 0) return;

      const currentIndex = items.indexOf(document.activeElement as HTMLElement);
      let nextIndex = -1;

      if (event.key === "ArrowDown") {
        nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
      } else if (event.key === "ArrowUp") {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = items.length - 1;
      }

      if (nextIndex !== -1) {
        event.preventDefault();
        items[nextIndex]?.focus();
      }
    };

    const hasMenu = collapsedItems.length > 0;

    return (
      <span
        ref={(node) => {
          wrapRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={["asapn-breadcrumb-ellipsis-wrap", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <button
          ref={buttonRef}
          type="button"
          className="asapn-breadcrumb-ellipsis-btn"
          aria-label={ariaLabel}
          aria-expanded={hasMenu ? open : undefined}
          aria-haspopup={hasMenu ? "menu" : undefined}
          aria-controls={hasMenu && open ? menuId : undefined}
          onClick={() => {
            if (hasMenu) setOpen((prev) => !prev);
          }}
        >
          {children ?? <DefaultEllipsisIcon />}
        </button>

        {hasMenu && open ? (
          <ul
            id={menuId}
            role="menu"
            aria-label="Collapsed breadcrumb items"
            className="asapn-breadcrumb-menu"
            onKeyDown={handleMenuKeyDown}
          >
            {collapsedItems.map((item, idx) => (
              <li key={idx} role="none">
                {item.href && !item.disabled ? (
                  <a
                    role="menuitem"
                    href={item.href}
                    className="asapn-breadcrumb-menu-item"
                    onClick={(event) => {
                      item.onClick?.(event);
                      onNavigate?.(item, idx, event);
                      setOpen(false);
                    }}
                  >
                    {item.icon ? <span className="asapn-breadcrumb-icon-slot">{item.icon}</span> : null}
                    <span className="asapn-breadcrumb-label">{item.label}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    aria-disabled={item.disabled || undefined}
                    className="asapn-breadcrumb-menu-item"
                    onClick={(event) => {
                      if (item.disabled) return;
                      item.onClick?.(event);
                      onNavigate?.(item, idx, event);
                      setOpen(false);
                    }}
                  >
                    {item.icon ? <span className="asapn-breadcrumb-icon-slot">{item.icon}</span> : null}
                    <span className="asapn-breadcrumb-label">{item.label}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </span>
    );
  },
);
