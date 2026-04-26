import { StyleSheet, View } from "react-native";

import { AppDateInput } from "@/components/ui/AppDateInput";
import { uiSpacing } from "@/lib/theme/tokens";

type Props = {
  month: string;
  onChangeMonth: (value: string) => void;
};

export const ReportMonthHeader = ({ month, onChangeMonth }: Props) => (
  <View style={styles.container}>
    <AppDateInput label="ふり返る月（YYYY-MM）" value={month} onChangeValue={onChangeMonth} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: uiSpacing.xs
  }
});

