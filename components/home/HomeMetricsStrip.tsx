import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type MetricItem = {
  label: string;
  value: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

type Props = {
  items: MetricItem[];
};

export const HomeMetricsStrip = ({ items }: Props) => (
  <View style={styles.section}>
    <Text style={styles.title}>今月の記録</Text>
    <View style={styles.strip}>
      {items.map((item, index) => (
        <View key={item.label} style={[styles.metricItem, index > 0 && styles.metricDivider]}>
          <View style={styles.iconWrap}>
            <Ionicons name={item.icon} size={18} color={uiColors.accentDark} />
          </View>
          <Text
            style={styles.metricLabel}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
            maxFontSizeMultiplier={1.05}
          >
            {item.label}
          </Text>
          <Text
            style={styles.metricValue}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.72}
            maxFontSizeMultiplier={1.1}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  section: {
    gap: uiSpacing.xs
  },
  title: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  strip: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface
  },
  metricItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: uiSpacing.md,
    paddingHorizontal: uiSpacing.sm
  },
  metricDivider: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: uiColors.border
  },
  metricLabel: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  metricValue: {
    fontSize: 19,
    lineHeight: 25,
    color: uiColors.text,
    fontWeight: "600"
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: uiRadii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.accentSoft
  }
});
