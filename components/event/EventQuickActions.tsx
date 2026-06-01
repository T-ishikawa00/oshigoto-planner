import { StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { uiSpacing } from "@/lib/theme/tokens";

type Props = {
  onAddExpense: () => void;
  onAddGoods: () => void;
  onEditEvent: () => void;
  onUpdateTicket: () => void;
  onDeleteEvent: () => void;
};

export const EventQuickActions = ({
  onAddExpense,
  onAddGoods,
  onEditEvent,
  onUpdateTicket,
  onDeleteEvent
}: Props) => (
  <SectionBlock title="クイック操作" tone="plain">
    <View style={styles.grid}>
      <View style={styles.actionCell}>
        <AppButton title="支出を追加" onPress={onAddExpense} variant="primary" compact fullWidth />
      </View>
      <View style={styles.actionCell}>
        <AppButton title="グッズを追加" onPress={onAddGoods} variant="secondary" compact fullWidth />
      </View>
      <View style={styles.actionCell}>
        <AppButton title="イベント編集" onPress={onEditEvent} variant="secondary" compact fullWidth />
      </View>
      <View style={styles.actionCell}>
        <AppButton title="チケット更新" onPress={onUpdateTicket} variant="secondary" compact fullWidth />
      </View>
      <View style={styles.actionCell}>
        <AppButton title="イベント削除" onPress={onDeleteEvent} variant="danger" compact fullWidth />
      </View>
    </View>
  </SectionBlock>
);

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: uiSpacing.sm
  },
  actionCell: {
    flexBasis: "48%",
    flexGrow: 1
  }
});
