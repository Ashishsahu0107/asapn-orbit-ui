import Link from "next/link";
import { ArrowRight, ArrowUpRight, Blocks, Braces, Check, Palette, ShieldCheck, Smartphone, Sparkles, Zap } from "lucide-react";
import { HeroPreview } from "@/components/hero-preview";
import { ComponentShowcase } from "@/components/component-showcase";

const features = [
  {
    icon: Blocks,
    title: "Reusable components",
    description: "Composable interface building blocks crafted to work seamlessly together across any screen.",
  },
  {
    icon: Braces,
    title: "Class-based styling",
    description: "Predictable, semantic utility and component classes that keep markup clean and easy to maintain.",
  },
  {
    icon: Palette,
    title: "Customization",
    description: "Tune colors, typography, spacing, radii, and themes from centralized CSS design tokens.",
  },
  {
    icon: Smartphone,
    title: "Responsive utilities",
    description: "Fluid containers, adaptive grids, and breakpoint-ready layouts that scale across every viewport.",
  },
  {
    icon: ShieldCheck,
    title: "Accessibility",
    description: "Semantic HTML, keyboard navigation, focus states, and high-contrast Light and Dark themes built in.",
  },
  {
    icon: Zap,
    title: "Developer experience",
    description: "Clear APIs, minimal setup, and predictable patterns that take you from idea to production fast.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-grid container">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-spark"><Sparkles size={13} /></span> A fresh approach to frontend UI <span className="eyebrow-line" /></div>
            <h1>Build beautifully.<br /><span>Ship confidently.</span></h1>
            <p className="hero-description">A modern UI framework for developers who care about the details. Build consistent, accessible interfaces with less repetitive work.</p>
            <div className="hero-actions">
              <Link href="/docs" className="button button-primary">Get Started <ArrowRight size={16} /></Link>
              <a href="#components" className="button button-quiet">Explore Components <ArrowUpRight size={15} /></a>
            </div>
            <div className="hero-proof"><div className="proof-avatars"><span>A</span><span>U</span><span>+</span></div><span>Made for the modern frontend workflow</span></div>
          </div>
          <div className="hero-visual"><div className="visual-glow" /><HeroPreview /><div className="floating-note"><span className="floating-note-icon"><Check size={14} /></span><span><b>Consistent by default</b><small>One system. Every component.</small></span></div></div>
        </div>
        <div className="hero-bottom container"><span>DESIGNED FOR EVERY FRONTEND DEVELOPER</span><div className="hero-bottom-rule" /><span>CSS · REACT · DESIGN TOKENS</span></div>
      </section>

      <section className="intro-section container" id="features">
        <div className="section-kicker">THE ASAPN APPROACH</div>
        <div className="intro-heading-row"><h2>Everything you need.<br /><span>Nothing you don&apos;t.</span></h2><p>Good interfaces come from good systems. ASAPN UI brings the details together so you can focus on creating useful experiences.</p></div>
        <div className="feature-grid">{features.map(({ icon: Icon, title, description }, index) => <article className="feature-card" key={title}><div className="feature-card-top"><span className="feature-icon"><Icon size={19} /></span><span className="feature-index">0{index + 1}</span></div><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <section className="components-section" id="components">
        <div className="container components-inner">
          <div className="components-copy"><div className="section-kicker">THE BUILDING BLOCKS</div><h2>Small pieces.<br /><span>Beautifully composed.</span></h2><p>Start with the essentials and build up. Each component follows the same visual language, so your product feels cohesive from the first screen.</p><Link href="/docs/components" className="text-link">Explore all components <ArrowRight size={16} /></Link></div>
          <ComponentShowcase />
        </div>
      </section>

      <section className="cta-section container"><div className="cta-panel"><div className="cta-orb cta-orb-one" /><div className="cta-orb cta-orb-two" /><div className="cta-content"><div className="section-kicker">START BUILDING</div><h2>Your next interface<br />starts here.</h2><p>Explore the foundations, try the components and make ASAPN UI your own.</p><Link href="/docs" className="button button-light">Get started with ASAPN <ArrowRight size={16} /></Link></div><div className="cta-mark">A<span>.</span></div></div></section>
    </>
  );
}
