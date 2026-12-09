import Link from "next/link";

const footerLinks = [
  { label: "Documentation", href: "/docs" },
  { label: "Components", href: "/#components" },
  { label: "Why ASAPN", href: "/#features" },
  { label: "GitHub", href: "https://github.com/Ashishsahu0107/asapn-orbit-ui", external: true },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark">A</span>
            <span>
              ASAPN<span className="brand-muted"> UI</span>
            </span>
          </Link>
          <span className="footer-note">Build beautifully. Ship confidently.</span>
        </div>

        <nav className="footer-nav" aria-label="Footer navigation">
          {footerLinks.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="footer-link"
              >
                {link.label}
              </a>
            ) : (
              <Link key={link.label} href={link.href} className="footer-link">
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <span className="footer-copy">© {new Date().getFullYear()} ASAPN UI. Built for makers.</span>
      </div>
    </footer>
  );
}
