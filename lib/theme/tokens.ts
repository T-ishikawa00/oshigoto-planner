import type { TextStyle, ViewStyle } from "react-native";

export const uiColors = {
  background: "#FFFDF9",
  backgroundSoft: "#FFF7F1",

  surface: "#FFFFFF",
  surfaceSubtle: "#FFF7F1",
  surfaceSoft: "#FFF7F1",
  surfaceTint: "#FFF1EA",
  surfaceAlt: "#FFFFFF",
  supportSurface: "#FFF7F1",

  border: "#EFE7E1",
  borderStrong: "#E6D8CF",

  text: "#2F2A28",
  textSubtle: "#6F6560",
  textMuted: "#9B918B",
  textOnAccent: "#FFFFFF",

  accent: "#F9733D",
  accentDark: "#D95B2B",
  accentPressed: "#E8612F",
  accentSoft: "#FFF1EA",
  accentSoft2: "#FFF7F1",
  secondaryAccent: "#F9733D",
  lavenderSoft: "#FFF7F1",

  success: "#557C5B",
  successSoft: "#EEF7F0",
  warning: "#9A6A2D",
  warningSoft: "#FFF6E6",
  danger: "#D94F4F",
  dangerSoft: "#FFF0F0",
  dangerText: "#C94141",

  overlay: "rgba(47, 42, 40, 0.22)"
} as const;

export const uiSpacing = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  screenHorizontal: 20,
  screenVertical: 18,
  sectionGap: 20,
  cardPadding: 18,
  heroPadding: 20
} as const;

export const uiRadii = {
  heroCard: 22,
  card: 18,
  cardLarge: 22,
  supportCard: 18,
  button: 14,
  input: 14,
  pill: 999
} as const;

export const uiTypeScale = {
  screenTitle: 24,
  sectionTitle: 16,
  cardTitle: 16,
  body: 15,
  helper: 13,
  note: 12,
  metricHero: 30,
  metric: 24
} as const;

export const uiTextStyles: Record<string, TextStyle> = {
  screenTitle: {
    fontSize: uiTypeScale.screenTitle,
    lineHeight: 30,
    fontWeight: "600",
    color: uiColors.text,
    letterSpacing: 0
  },
  sectionTitle: {
    fontSize: uiTypeScale.sectionTitle,
    lineHeight: 22,
    fontWeight: "600",
    color: uiColors.text
  },
  cardTitle: {
    fontSize: uiTypeScale.cardTitle,
    lineHeight: 21,
    fontWeight: "600",
    color: uiColors.text
  },
  body: {
    fontSize: uiTypeScale.body,
    lineHeight: 21,
    color: uiColors.text
  },
  bodyStrong: {
    fontSize: uiTypeScale.body,
    lineHeight: 21,
    fontWeight: "600",
    color: uiColors.text
  },
  helper: {
    fontSize: uiTypeScale.helper,
    lineHeight: 18,
    color: uiColors.textSubtle
  },
  note: {
    fontSize: uiTypeScale.note,
    lineHeight: 16,
    color: uiColors.textMuted
  },
  label: {
    fontSize: uiTypeScale.note,
    lineHeight: 16,
    fontWeight: "600",
    color: uiColors.textSubtle
  },
  metricHero: {
    fontSize: uiTypeScale.metricHero,
    lineHeight: 34,
    fontWeight: "600",
    color: uiColors.text
  },
  metric: {
    fontSize: uiTypeScale.metric,
    lineHeight: 28,
    fontWeight: "600",
    color: uiColors.text
  }
};

export const uiShadows: Record<string, ViewStyle> = {
  soft: {
    shadowColor: uiColors.text,
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1
  }
};
