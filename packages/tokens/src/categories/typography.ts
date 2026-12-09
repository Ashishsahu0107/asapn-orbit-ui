export const typography = {
  fontFamily: {
    body: "var(--font-body)",
    display: "var(--font-display)",
    mono: "var(--font-mono)",
  },
  fontSize: {
    "3xs": "var(--text-3xs)",
    "2xs": "var(--text-2xs)",
    xs: "var(--text-xs)",
    "2sm": "var(--text-2sm)",
    sm: "var(--text-sm)",
    md: "var(--text-md)",
    base: "var(--text-base)",
    lg: "var(--text-lg)",
    xl: "var(--text-xl)",
    "2xl": "var(--text-2xl)",
    "3xl": "var(--text-3xl)",
    "4xl": "var(--text-4xl)",
    hero: "var(--text-hero)",
  },
  fontWeight: {
    regular: "var(--font-weight-regular)",
    medium: "var(--font-weight-medium)",
    semibold: "var(--font-weight-semibold)",
    bold: "var(--font-weight-bold)",
    extrabold: "var(--font-weight-extrabold)",
  },
  lineHeight: {
    none: "var(--leading-none)",
    tight: "var(--leading-tight)",
    snug: "var(--leading-snug)",
    normal: "var(--leading-normal)",
    relaxed: "var(--leading-relaxed)",
    loose: "var(--leading-loose)",
  },
  letterSpacing: {
    hero: "var(--tracking-hero)",
    display: "var(--tracking-display)",
    heading: "var(--tracking-heading)",
    tight: "var(--tracking-tight)",
    normal: "var(--tracking-normal)",
    wide: "var(--tracking-wide)",
    wider: "var(--tracking-wider)",
    widest: "var(--tracking-widest)",
  },
} as const;

export const font = typography.fontFamily;

export type TypographyTokens = typeof typography;
