import { colors } from "./categories/colors.js";
import { font, typography } from "./categories/typography.js";
import { spacing } from "./categories/spacing.js";
import {
  borders,
  breakpoints,
  containers,
  opacity,
  radii,
  shadows,
  transitions,
  zIndex,
} from "./categories/layout.js";
import { themes } from "./categories/themes.js";

export {
  colors,
  typography,
  font,
  spacing,
  borders,
  radii,
  shadows,
  breakpoints,
  containers,
  zIndex,
  transitions,
  opacity,
  themes,
};

export type { ColorTokens } from "./categories/colors.js";
export type { TypographyTokens } from "./categories/typography.js";
export type { SpacingTokens } from "./categories/spacing.js";
export type {
  BorderTokens,
  RadiusTokens,
  ShadowTokens,
  BreakpointTokens,
  ContainerTokens,
  ZIndexTokens,
  TransitionTokens,
  OpacityTokens,
} from "./categories/layout.js";
export type { ThemeTokenValues } from "./categories/themes.js";

export const tokens = {
  color: colors,
  font,
  typography,
  space: spacing,
  border: borders,
  radius: radii,
  shadow: shadows,
  breakpoints,
  containers,
  zIndex,
  transition: transitions,
  opacity,
  themes,
} as const;

export type DesignTokens = typeof tokens;
