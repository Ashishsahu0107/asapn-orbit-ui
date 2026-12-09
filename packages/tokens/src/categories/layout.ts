export const borders = {
  widthThin: "var(--border-width-thin)",
  widthMedium: "var(--border-width-medium)",
  default: "var(--border-default)",
  strong: "var(--border-strong)",
  primary: "var(--border-primary)",
} as const;

export const radii = {
  xs: "var(--radius-xs)",
  sm: "var(--radius-sm)",
  md: "var(--radius-md)",
  lg: "var(--radius-lg)",
  xl: "var(--radius-xl)",
  card: "var(--radius-card)",
  "2xl": "var(--radius-2xl)",
  "3xl": "var(--radius-3xl)",
  full: "var(--radius-full)",
} as const;

export const shadows = {
  xs: "var(--shadow-xs)",
  sm: "var(--shadow-sm)",
  md: "var(--shadow-md)",
  lg: "var(--shadow-lg)",
  xl: "var(--shadow-xl)",
  primarySm: "var(--shadow-primary-sm)",
  primaryMd: "var(--shadow-primary-md)",
} as const;

export const breakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;

export const containers = {
  max: "var(--container-max)",
  gutter: "var(--container-gutter)",
  docsContentMax: "var(--docs-content-max)",
  headerHeight: "var(--header-height)",
  headerHeightMobile: "var(--header-height-mobile)",
  sidebarWidth: "var(--sidebar-width)",
} as const;

export const zIndex = {
  base: "var(--z-base)",
  elevated: "var(--z-elevated)",
  sticky: "var(--z-sticky)",
  overlay: "var(--z-overlay)",
} as const;

export const transitions = {
  durationFast: "var(--duration-fast)",
  durationNormal: "var(--duration-normal)",
  durationSlow: "var(--duration-slow)",
  easeDefault: "var(--ease-default)",
  fast: "var(--transition-fast)",
  normal: "var(--transition-normal)",
  theme: "var(--transition-theme)",
} as const;

export const opacity = {
  0: "0",
  25: "0.25",
  50: "0.5",
  75: "0.75",
  100: "1",
} as const;

export type BorderTokens = typeof borders;
export type RadiusTokens = typeof radii;
export type ShadowTokens = typeof shadows;
export type BreakpointTokens = typeof breakpoints;
export type ContainerTokens = typeof containers;
export type ZIndexTokens = typeof zIndex;
export type TransitionTokens = typeof transitions;
export type OpacityTokens = typeof opacity;
