"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ListTree } from "lucide-react";
import { sidebarGroups } from "@/lib/docs-navigation";

type TocItem = {
  id: string;
  label: string;
};

function isRouteActive(pathname: string, href: string): boolean {
  const route = href.split("#")[0];
  if (route === "/docs" || route === "/docs/components") {
    return pathname === route;
  }
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  const activeItem =
    sidebarGroups.flatMap((group) => group.items).find((item) => isRouteActive(pathname, item.href)) ??
    sidebarGroups[0].items[0];

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>(".docs-article h2[id], .docs-article [data-toc-label][id]"),
    );

    const items: TocItem[] = headings.map((el) => ({
      id: el.id,
      label: el.dataset.tocLabel ?? el.textContent?.trim() ?? el.id,
    }));

    setTocItems(items);
    if (items.length > 0) {
      setActiveId(items[0].id);
    }

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0.1 },
    );

    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div className={tocItems.length > 0 ? "docs-shell container has-toc" : "docs-shell container"}>
      <div className="docs-mobile-bar">
        <button
          type="button"
          className="docs-mobile-trigger"
          onClick={() => setMobileNavOpen((open) => !open)}
          aria-expanded={mobileNavOpen}
          aria-controls="docs-sidebar-nav"
        >
          <span className="docs-mobile-trigger-label">
            <ListTree size={15} />
            <span>{activeItem.label}</span>
          </span>
          <ChevronDown
            size={15}
            className={mobileNavOpen ? "docs-mobile-chevron open" : "docs-mobile-chevron"}
          />
        </button>
      </div>

      <aside
        id="docs-sidebar-nav"
        className={mobileNavOpen ? "docs-sidebar open" : "docs-sidebar"}
        aria-label="Documentation navigation"
      >
        {sidebarGroups.map((group, groupIndex) => (
          <div key={group.title} className={groupIndex > 0 ? "sidebar-group sidebar-spaced" : "sidebar-group"}>
            {["FOUNDATION", "EFFECTS", "BORDERS"].includes(group.title) ? (
              <details className="sidebar-details" open>
                <summary className="sidebar-group-title">{group.title}</summary>
                {group.items.map((item) => {
                  const isActive = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={isActive ? "sidebar-link active" : "sidebar-link"}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileNavOpen(false)}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </details>
            ) : (
              <>
                <div className="sidebar-group-title">{group.title}</div>
                {group.items.map((item) => {
                  const isActive = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={isActive ? "sidebar-link active" : "sidebar-link"}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileNavOpen(false)}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </>
            )}
          </div>
        ))}
      </aside>

      <div className="docs-content">{children}</div>

      {tocItems.length > 0 && (
        <aside className="docs-toc" aria-label="On this page">
          <div className="docs-toc-title">ON THIS PAGE</div>
          <nav className="docs-toc-list">
            {tocItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeId === item.id ? "docs-toc-link active" : "docs-toc-link"}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
      )}
    </div>
  );
}
