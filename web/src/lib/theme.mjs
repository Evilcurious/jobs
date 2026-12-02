export const THEME_STORAGE_KEY = "devzard:theme";
export const LEGACY_THEME_KEY = "career-ops:theme";

export const THEME_COLORS = Object.freeze({
  light: "#F2F5F8",
  dark: "#080C18",
});

export function isTheme(value) {
  return value === "light" || value === "dark";
}

export function storedTheme(value, fallback = "dark") {
  return isTheme(value) ? value : fallback;
}
