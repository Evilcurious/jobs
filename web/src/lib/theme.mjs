// Devzard theme — migrated from career-ops. Old key kept as fallback.
export const THEME_STORAGE_KEY = "devzard:theme";
export const LEGACY_THEME_KEY = "devzard:theme";

export const THEME_COLORS = Object.freeze({
  light: "#F8FAFC",
  dark: "#070B14",
});

/** @param {unknown} value */
export function isTheme(value) {
  return value === "light" || value === "dark";
}

/** @param {unknown} value @param {"light"|"dark"} fallback */
export function storedTheme(value, fallback = "dark") {
  return isTheme(value) ? value : fallback;
}