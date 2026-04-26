import type { TextStyle, ViewStyle } from "react-native";

export const uiColors = {
  background: "#FFFDFE",
  backgroundSoft: "#FFF2F7",

  surface: "#FFFFFF",
  surfaceSoft: "#FFF7FA",
  surfaceTint: "#FFF2F7",
  surfaceAlt: "#FFFFFF",
  supportSurface: "#FFF7FA",

  border: "#F2E5EC",
  borderStrong: "#EBD4DF",

  text: "#241B24",
  textSubtle: "#7D6E79",
  textMuted: "#B7AAB2",
  textOnAccent: "#FFFFFF",

  accent: "#FF6FAE",
  accentDark: "#F25599",
  accentPressed: "#F25599",
  accentSoft: "#FFE4EF",
  accentSoft2: "#FFF2F7",
  secondaryAccent: "#FF6FAE",
  lavenderSoft: "#FFF2F7",

  success: "#9B7F92",
  successSoft: "#FFF2F7",
  warning: "#A78797",
  warningSoft: "#FFF2F7",
  danger: "#F45B86",
  dangerSoft: "#FFE9F1",
  dangerText: "#F45B86",

  overlay: "rgba(36, 27, 36, 0.22)"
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
  heroCard: 20,
  card: 16,
  supportCard: 16,
  button: 12,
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
