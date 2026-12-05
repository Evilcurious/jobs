export type ThemeId =
  | "devzard-dark" | "devzard-light" | "midnight" | "ocean" | "forest" | "sunset"
  | "nebula" | "dracula" | "solarized-light" | "solarized-dark" | "nord"
  | "tokyo" | "catppuccin" | "monokai" | "graphite" | "amoled";

export type ThemeDef = {
  id: ThemeId;
  name: string;
  kind: "dark" | "light";
  accent: string;
  description: string;
  preview: [string, string, string];
};

export const THEMES: ThemeDef[] = [
  { id: "devzard-dark", name: "Devzard Dark", kind: "dark", accent: "#00C7E8", description: "Default — navy + cyan", preview: ["#070B14", "#0F1A2A", "#00C7E8"] },
  { id: "devzard-light", name: "Devzard Light", kind: "light", accent: "#00C7E8", description: "Clean slate", preview: ["#F2F5F8", "#FFFFFF", "#00C7E8"] },
  { id: "midnight", name: "Midnight", kind: "dark", accent: "#7C3AED", description: "Deep violet", preview: ["#0A0A1A", "#171032", "#7C3AED"] },
  { id: "ocean", name: "Ocean", kind: "dark", accent: "#0EA5E9", description: "Sea blue", preview: ["#071925", "#0B2A3A", "#0EA5E9"] },
  { id: "forest", name: "Forest", kind: "dark", accent: "#10B981", description: "Emerald", preview: ["#071A12", "#0F2A1A", "#10B981"] },
  { id: "sunset", name: "Sunset", kind: "dark", accent: "#F59E0B", description: "Warm amber", preview: ["#1A1207", "#2A1E0F", "#F59E0B"] },
  { id: "nebula", name: "Nebula", kind: "dark", accent: "#EC4899", description: "Cosmic pink", preview: ["#1A0A14", "#2A1230", "#EC4899"] },
  { id: "dracula", name: "Dracula", kind: "dark", accent: "#BD93F9", description: "Classic", preview: ["#282A36", "#44475A", "#BD93F9"] },
  { id: "solarized-light", name: "Solarized Light", kind: "light", accent: "#268BD2", description: "Beige calm", preview: ["#FDF6E3", "#EEE8D5", "#268BD2"] },
  { id: "solarized-dark", name: "Solarized Dark", kind: "dark", accent: "#2AA198", description: "Teal dusk", preview: ["#002B36", "#073642", "#2AA198"] },
  { id: "nord", name: "Nord", kind: "dark", accent: "#88C0D0", description: "Arctic", preview: ["#2E3440", "#3B4252", "#88C0D0"] },
  { id: "tokyo", name: "Tokyo Night", kind: "dark", accent: "#7AA2F7", description: "Neon city", preview: ["#1A1B26", "#24283B", "#7AA2F7"] },
  { id: "catppuccin", name: "Catppuccin", kind: "dark", accent: "#F5C2E7", description: "Pastel mocha", preview: ["#1E1E2E", "#313244", "#F5C2E7"] },
  { id: "monokai", name: "Monokai", kind: "dark", accent: "#A6E22E", description: "Pro green", preview: ["#272822", "#3E3D32", "#A6E22E"] },
  { id: "graphite", name: "Graphite", kind: "dark", accent: "#9CA3AF", description: "Mono gray", preview: ["#121212", "#1E1E1E", "#9CA3AF"] },
  { id: "amoled", name: "AMOLED", kind: "dark", accent: "#00C7E8", description: "Pure black", preview: ["#000000", "#0A0A0A", "#00C7E8"] },
];

export const THEME_CSS: Record<ThemeId, Record<string, string>> = {
  "devzard-dark": { "--bg": "#070B14", "--surface": "#0F1A2A", "--surface-hover": "#16233A", "--border": "#1A2E44", "--fg": "#E8F2F7", "--muted": "#8AA0B5", "--faint": "#62748A", "--brand": "#00C7E8" },
  "devzard-light": { "--bg": "#F2F5F8", "--surface": "#FFFFFF", "--surface-hover": "#E0F6FC", "--border": "#D7E6EC", "--fg": "#070B14", "--muted": "#4B5A6B", "--faint": "#6B7A8F", "--brand": "#00C7E8" },
  "midnight": { "--bg": "#0A0A1A", "--surface": "#171032", "--surface-hover": "#231A48", "--border": "#2A1F4F", "--fg": "#EDE8FF", "--muted": "#9A8EC8", "--faint": "#70689A", "--brand": "#7C3AED" },
  "ocean": { "--bg": "#071925", "--surface": "#0B2A3A", "--surface-hover": "#123A4F", "--border": "#184A64", "--fg": "#D6EEF8", "--muted": "#7EB8D6", "--faint": "#5A8BA8", "--brand": "#0EA5E9" },
  "forest": { "--bg": "#071A12", "--surface": "#0F2A1A", "--surface-hover": "#193A24", "--border": "#234D31", "--fg": "#D9F0E1", "--muted": "#7EBE95", "--faint": "#5A9A73", "--brand": "#10B981" },
  "sunset": { "--bg": "#1A1207", "--surface": "#2A1E0F", "--surface-hover": "#3A2A12", "--border": "#4E3616", "--fg": "#F5E6CC", "--muted": "#C2A86A", "--faint": "#9A8A5A", "--brand": "#F59E0B" },
  "nebula": { "--bg": "#1A0A14", "--surface": "#2A1230", "--surface-hover": "#3A1A48", "--border": "#4A2058", "--fg": "#F5D6EE", "--muted": "#C88ABD", "--faint": "#9A6A8A", "--brand": "#EC4899" },
  "dracula": { "--bg": "#282A36", "--surface": "#44475A", "--surface-hover": "#52536A", "--border": "#6272A4", "--fg": "#F8F8F2", "--muted": "#B5B8C8", "--faint": "#8A8CA0", "--brand": "#BD93F9" },
  "solarized-light": { "--bg": "#FDF6E3", "--surface": "#EEE8D5", "--surface-hover": "#E6DAC2", "--border": "#D3C6A5", "--fg": "#586E75", "--muted": "#657B83", "--faint": "#839496", "--brand": "#268BD2" },
  "solarized-dark": { "--bg": "#002B36", "--surface": "#073642", "--surface-hover": "#0A4A5A", "--border": "#0E5A6A", "--fg": "#93A1A1", "--muted": "#839496", "--faint": "#657B83", "--brand": "#2AA198" },
  "nord": { "--bg": "#2E3440", "--surface": "#3B4252", "--surface-hover": "#434C5E", "--border": "#4C566A", "--fg": "#ECEFF4", "--muted": "#A9B0C0", "--faint": "#7A8294", "--brand": "#88C0D0" },
  "tokyo": { "--bg": "#1A1B26", "--surface": "#24283B", "--surface-hover": "#2A2E48", "--border": "#343A5A", "--fg": "#C0CAF5", "--muted": "#9AA0C0", "--faint": "#787CA0", "--brand": "#7AA2F7" },
  "catppuccin": { "--bg": "#1E1E2E", "--surface": "#313244", "--surface-hover": "#45475A", "--border": "#585B70", "--fg": "#CDD6F4", "--muted": "#A6ADC8", "--faint": "#7F849C", "--brand": "#F5C2E7" },
  "monokai": { "--bg": "#272822", "--surface": "#3E3D32", "--surface-hover": "#4A493E", "--border": "#5A594E", "--fg": "#F8F8F2", "--muted": "#A6A59C", "--faint": "#8A8982", "--brand": "#A6E22E" },
  "graphite": { "--bg": "#121212", "--surface": "#1E1E1E", "--surface-hover": "#2A2A2A", "--border": "#333333", "--fg": "#E5E5E5", "--muted": "#A3A3A3", "--faint": "#737373", "--brand": "#9CA3AF" },
  "amoled": { "--bg": "#000000", "--surface": "#0A0A0A", "--surface-hover": "#141414", "--border": "#1E1E1E", "--fg": "#FFFFFF", "--muted": "#A3A3A3", "--faint": "#737373", "--brand": "#00C7E8" },
};

export const LANGUAGES = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "pt", name: "Português", flag: "🇧🇷" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
  { code: "tr", name: "Türkçe", flag: "🇹🇷" },
  { code: "hi", name: "हिन्दी", flag: "🇮🇳" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "id", name: "Bahasa", flag: "🇮🇩" },
  { code: "vi", name: "Tiếng Việt", flag: "🇻🇳" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
] as const;

// Native CSS cursors only — GPU-friendly, no JS mousemove, no lag
export const CURSORS = [
  { id: "default", name: "Default", css: "default", icon: "↖" },
  { id: "pointer", name: "Pointer", css: "pointer", icon: "👆" },
  { id: "crosshair", name: "Crosshair", css: "crosshair", icon: "✛" },
  { id: "text", name: "Text", css: "text", icon: "I" },
  { id: "move", name: "Move", css: "move", icon: "✥" },
  { id: "grab", name: "Grab", css: "grab", icon: "✋" },
  { id: "grabbing", name: "Grabbing", css: "grabbing", icon: "🤏" },
  { id: "zoom-in", name: "Zoom In", css: "zoom-in", icon: "🔍" },
  { id: "zoom-out", name: "Zoom Out", css: "zoom-out", icon: "🔎" },
  { id: "cell", name: "Cell", css: "cell", icon: "▦" },
  { id: "copy", name: "Copy", css: "copy", icon: "⎘" },
  { id: "alias", name: "Alias", css: "alias", icon: "↗" },
  { id: "help", name: "Help", css: "help", icon: "❓" },
  { id: "wait", name: "Wait", css: "wait", icon: "⏳" },
  { id: "progress", name: "Progress", css: "progress", icon: "⏳" },
  { id: "not-allowed", name: "Blocked", css: "not-allowed", icon: "🚫" },
] as const;

export type LangCode = typeof LANGUAGES[number]["code"];
export type CursorId = typeof CURSORS[number]["id"];
