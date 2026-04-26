import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { GOODS_STATUS_LABELS } from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { EntityId, GoodsItem } from "@/types/domain";

type Props = {
  items: GoodsItem[];
  onPressAdd: () => void;
  onPressEdit: (goodsId: EntityId) => void;
  onPressDelete: (goodsId: EntityId) => void;
};

const getPriceLabel = (item: GoodsItem): string => {
  if (item.status === "planned") {
    return item.plannedPrice ? formatCurrency(item.plannedPrice) : "未設定";
  }
  if (item.status === "purchased") {
    const price = item.actualPrice ?? item.plannedPrice;
    return price ? formatCurrency(price) : "未設定";
  }
  return "-";
};

export const EventGoodsList = ({ items, onPressAdd, onPressEdit, onPressDelete }: Props) => (
  <SectionBlock
    title={`グッズ一覧（${items.length}件）`}
    subtitle={items.length > 0 ? "状態順（購入済み → 予定 → キャンセル）" : undefined}
    rightSlot={<AppButton title="追加" onPress={onPressAdd} variant="tertiary" compact />}
    tone="plain"
  >
    {items.length === 0 ? (
      <EmptyState
        title="まだグッズはありません"
        description="最初のグッズを追加して記録を始めましょう。"
        variant="inline"
      />
    ) : (
      <View style={styles.list}>
        {items.map((item, index) => (
          <View key={item.id} style={[styles.row, index === items.length - 1 && styles.lastRow]}>
            <View style={styles.main}>
              <Text style={styles.title} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {GOODS_STATUS_LABELS[item.status]} ・ {getPriceLabel(item)}
                {item.note ? ` ・ ${item.note}` : ""}
              </Text>
            </View>
            <View style={styles.actions}>
              <Pressable
                hitSlop={6}
                onPress={() => onPressEdit(item.id)}
                style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
              >
                <Text style={styles.editLabel}>編集</Text>
              </Pressable>
              <Pressable
                hitSlop={6}
                onPress={() => onPressDelete(item.id)}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.deleteButton,
                  pressed && styles.actionPressed
                ]}
              >
                <Text style={styles.deleteLabel}>削除</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>
    )}
  </SectionBlock>
);

const styles = StyleSheet.create({
  list: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border
  },
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border,
    paddingVertical: uiSpacing.md,
    paddingHorizontal: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  lastRow: {
    borderBottomWidth: 0
  },
  main: {
    flex: 1,
    gap: 3,
    minWidth: 0
  },
  title: {
    ...uiTextStyles.bodyStrong
  },
  meta: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  actions: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: uiSpacing.xs
  },
  actionButton: {
    minHeight: 26,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9
  },
  deleteButton: {
    backgroundColor: uiColors.dangerSoft,
    borderColor: uiColors.dangerSoft
  },
  actionPressed: {
    opacity: 0.72
  },
  editLabel: {
    ...uiTextStyles.note,
    fontWeight: "500",
    color: uiColors.textSubtle
  },
  deleteLabel: {
    ...uiTextStyles.note,
    fontWeight: "500",
    color: uiColors.dangerText
  }
});
