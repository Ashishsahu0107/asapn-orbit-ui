"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { GlobalSearch } from "@/components/global-search";

const navItems = [
  { label: "Documentation", href: "/docs", matchPrefix: "/docs" },
  { label: "Components", href: "/#components" },
  { label: "Why ASAPN", href: "/#features" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link href="/" className="brand" aria-label="ASAPN UI home">
          <span className="brand-mark">A</span>
          <span>
            ASAPN<span className="brand-muted"> UI</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = item.matchPrefix ? pathname.startsWith(item.matchPrefix) : false;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={isActive ? "nav-link active" : "nav-link"}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <GlobalSearch />
          <a
            className="github-link"
            href="https://github.com/Ashishsahu0107/asapn-orbit-ui"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <Github size={17} />
          </a>
          <ThemeToggle />
          <Link className="button button-small button-dark header-cta" href="/docs">
            Get started <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            className="icon-button mobile-menu-button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="mobile-nav-panel">
          <nav className="mobile-nav container" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const isActive = item.matchPrefix ? pathname.startsWith(item.matchPrefix) : false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isActive ? "mobile-nav-link active" : "mobile-nav-link"}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mobile-nav-footer">
              <a
                className="mobile-nav-link"
                href="https://github.com/Ashishsahu0107/asapn-orbit-ui"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileOpen(false)}
              >
                <span>GitHub</span>
                <ArrowUpRight size={14} />
              </a>
              <Link
                className="button button-small button-primary mobile-nav-cta"
                href="/docs"
                onClick={() => setMobileOpen(false)}
              >
                Get started <ArrowUpRight size={15} />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
