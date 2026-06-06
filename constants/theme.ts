// ─── Global Design Tokens ────────────────────────────────────────────────────

export const DARK = {
  bg:       "#080D18",
  surface:  "#0F1829",
  surface2: "#162035",
  primary:  "#4F8EF7",
  primaryD: "#2563EB",
  accent:   "#7C3AED",
  accentD:  "#6D28D9",
  success:  "#22C55E",
  warning:  "#F59E0B",
  danger:   "#EF4444",
  textPrimary:   "#F1F5F9",
  textSecondary: "#94A3B8",
  textMuted:     "#475569",
  border:        "#1E293B",
  borderFocus:   "#4F8EF7",
  statusBar: "light-content" as const,
};

export const LIGHT = {
  bg:       "#F0F4FF",
  surface:  "#FFFFFF",
  surface2: "#E8EEF8",
  primary:  "#2563EB",
  primaryD: "#1D4ED8",
  accent:   "#7C3AED",
  accentD:  "#6D28D9",
  success:  "#16A34A",
  warning:  "#D97706",
  danger:   "#DC2626",
  textPrimary:   "#0F172A",
  textSecondary: "#475569",
  textMuted:     "#94A3B8",
  border:        "#CBD5E1",
  borderFocus:   "#2563EB",
  statusBar: "dark-content" as const,
};

// Default export keeps backward compat for any file still importing C
export const C = DARK;

export const RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
};

export const SHADOW = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  fab: {
    shadowColor: "#4F8EF7",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
};

// ─── Category config ─────────────────────────────────────────────────────────
export const CATEGORIES = [
  { label: "Programming", color: "#3B82F6", icon: "💻" },
  { label: "Design",      color: "#EC4899", icon: "🎨" },
  { label: "Music",       color: "#8B5CF6", icon: "🎵" },
  { label: "Language",    color: "#10B981", icon: "🌍" },
  { label: "Sports",      color: "#F59E0B", icon: "⚽" },
  { label: "Cooking",     color: "#EF4444", icon: "🍳" },
  { label: "Other",       color: "#6B7280", icon: "✨" },
];

export type ThemeColors = typeof DARK;
