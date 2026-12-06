export type ThemeName = "light" | "dark";

export const THEME_CLASSES: Record<ThemeName, string> = {
  light: "asapn-theme-light",
  dark: "asapn-theme-dark",
};

export function getThemeClassName(theme: ThemeName): string {
  return THEME_CLASSES[theme];
}

export function applyTheme(theme: ThemeName, target?: HTMLElement): void {
  if (typeof document === "undefined") return;
  const el = target ?? document.documentElement;
  el.dataset.theme = theme;
  el.classList.remove(THEME_CLASSES.light, THEME_CLASSES.dark);
  el.classList.add(THEME_CLASSES[theme]);
}
