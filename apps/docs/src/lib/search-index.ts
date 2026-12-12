import { sidebarGroups } from "./docs-navigation";

export type SearchEntry = {
  id: string;
  title: string;
  description: string;
  category: string;
  keywords: string[];
  href: string;
  section?: string;
};

const generatedEntries: SearchEntry[] = sidebarGroups.flatMap((group) =>
  group.items
    .filter((item) => !item.href.includes("#"))
    .map((item) => ({
      id: `${group.title.toLowerCase().replace(/\s+/g, "-")}:${item.href}`,
      title: item.label,
      description: `${item.label} documentation`,
      category:
        group.title === "COMPONENTS"
          ? "Components"
          : group.title === "FOUNDATION"
            ? "Foundation"
            : group.title === "EFFECTS"
              ? "Effects"
              : group.title === "BORDERS"
                ? "Borders"
                : "Documentation",
      keywords: [item.label, group.title.toLowerCase(), "documentation", "asapn"],
      href: item.href,
    })),
);

const foundationEntries: SearchEntry[] = [
  {
    id: "foundation-colors",
    title: "Colors",
    description: "Brand, semantic, neutral, surface, text, and border color tokens.",
    category: "Foundation",
    keywords: ["palette", "primary", "secondary", "background", "theme", "css variable"],
    href: "/docs/foundation/colors",
    section: "color",
  },
  {
    id: "foundation-typography",
    title: "Typography",
    description: "Font families, type scales, weights, leading, tracking, and responsive styles.",
    category: "Foundation",
    keywords: ["font", "heading", "body", "size", "weight", "letter spacing"],
    href: "/docs/foundation/typography",
    section: "typography",
  },
  {
    id: "foundation-spacing",
    title: "Spacing",
    description: "Spacing scale for padding, margin, gap, and responsive layout.",
    category: "Foundation",
    keywords: ["padding", "margin", "gap", "layout", "scale"],
    href: "/docs/foundation/spacing",
    section: "spacing",
  },
  {
    id: "foundation-spacing-examples",
    title: "Spacing Examples",
    description: "Practical card, section, form, and layout spacing combinations.",
    category: "Foundation",
    keywords: ["card", "section", "form", "layout", "examples"],
    href: "/docs/foundation/spacing-examples",
    section: "spacing-example",
  },
  {
    id: "foundation-radius",
    title: "Radius",
    description: "Border radius scale and component examples.",
    category: "Foundation",
    keywords: ["rounded", "border", "corner", "component", "radius"],
    href: "/docs/foundation/radius",
    section: "radius",
  },
  {
    id: "effects-shadows",
    title: "Shadows",
    description: "Shadow scale, cards, dropdowns, modals, and hover elevation.",
    category: "Effects",
    keywords: ["elevation", "card", "dropdown", "modal", "hover"],
    href: "/docs/effects/shadows",
    section: "shadows",
  },
  {
    id: "effects-blur",
    title: "Blur",
    description: "Blur scale, backdrop blur, and glass-style effects.",
    category: "Effects",
    keywords: ["glass", "backdrop", "background", "filter"],
    href: "/docs/effects/blur",
    section: "blur",
  },
  {
    id: "borders-width",
    title: "Border Width",
    description: "Thin, default, and thick border width tokens.",
    category: "Borders",
    keywords: ["1px", "2px", "thin", "thick", "scale"],
    href: "/docs/borders/border-width",
    section: "border-width",
  },
  {
    id: "borders-color",
    title: "Border Color",
    description: "Primary, neutral, semantic, light, and dark border colors.",
    category: "Borders",
    keywords: ["primary", "neutral", "semantic", "theme", "css"],
    href: "/docs/borders/border-color",
    section: "border-color",
  },
  {
    id: "borders-style",
    title: "Border Style",
    description: "Solid, dashed, dotted, double, and none border styles.",
    category: "Borders",
    keywords: ["solid", "dashed", "dotted", "double", "none"],
    href: "/docs/borders/border-style",
    section: "border-style",
  },
];

export const searchIndex = [
  ...new Map(
    [...foundationEntries, ...generatedEntries].map((entry) => [entry.id, entry]),
  ).values(),
] as SearchEntry[];

export function filterSearchIndex(entries: SearchEntry[], query: string): SearchEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return entries;

  return entries
    .map((entry) => {
      const fields = [
        entry.title,
        entry.description,
        entry.category,
        entry.section ?? "",
        ...entry.keywords,
      ].map((field) => field.toLowerCase());
      const score = fields.reduce((best, field) => {
        if (field === normalized) return Math.max(best, 100);
        if (field.startsWith(normalized)) return Math.max(best, 80);
        if (field.includes(normalized)) return Math.max(best, 60);
        return best;
      }, 0);
      return { entry, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.entry);
}
