import { StyleSheet, View } from "react-native";

import { ActivityPanel } from "@/components/activity-timeline";
import { VISIBLE_LIMIT } from "@/components/activity-timeline.types";
import { ActivityTypeFilter } from "@/components/activity-type-filter";
import { ThemedText } from "@/components/themed-text";
import { WeightTrendChart } from "@/components/weight-trend-chart";
import { Spacing } from "@/constants/theme";
import type { useAnimalDetail } from "@/hooks/use-animal-detail";
import type { Animal } from "@/state/animal";

type AnimalDetailModel = ReturnType<typeof useAnimalDetail>;

export function PlainIdentity({
  animal,
  sex,
  identityLabel,
}: { animal: Animal } & Pick<AnimalDetailModel, "sex" | "identityLabel">) {
  return (
    <View style={styles.identityPlain} accessibilityLabel={identityLabel}>
      <ThemedText type="display">{animal.name}</ThemedText>
      {animal.commonName ? (
        <ThemedText type="bodyL" themeColor="textSecondary">
          {animal.commonName}
        </ThemedText>
      ) : null}
      {animal.scientificName ? (
        <ThemedText
          type="bodyS"
          themeColor="textSecondary"
          style={styles.scientificName}
        >
          {animal.scientificName}
        </ThemedText>
      ) : null}
      {sex ? (
        <ThemedText type="bodyS" themeColor="textMuted">
          {sex}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function WeightTrendSection({
  trend,
  trendTitle,
  trendSummaryLabel,
  weightTrend,
}: Pick<
  AnimalDetailModel,
  "trend" | "trendTitle" | "trendSummaryLabel" | "weightTrend"
>) {
  if (!trend) return null;

  return (
    <View style={styles.weightTrend}>
      <WeightTrendChart
        title={trendTitle}
        points={weightTrend.points}
        span={trend.span}
        change={trend.change}
        direction={trend.direction}
        window={trend.window}
        summaryLabel={trendSummaryLabel}
      />
    </View>
  );
}

export function TimelineSection({
  animal,
  onAddActivity,
  timelineTitle,
  types,
  activeType,
  setTypeFilter,
  shown,
  panelReserve,
  holdPanelHeight,
  seeAllHistory,
}: { animal: Animal; onAddActivity: () => void } & Pick<
  AnimalDetailModel,
  | "timelineTitle"
  | "types"
  | "activeType"
  | "setTypeFilter"
  | "shown"
  | "panelReserve"
  | "holdPanelHeight"
  | "seeAllHistory"
>) {
  return (
    <View style={styles.timeline}>
      <ThemedText type="heading">{timelineTitle}</ThemedText>

      {types.length > 1 ? (
        <ActivityTypeFilter
          types={types}
          selected={activeType}
          onSelect={setTypeFilter}
        />
      ) : null}

      <View style={{ minHeight: panelReserve }}>
        <View onLayout={holdPanelHeight}>
          <ActivityPanel
            entries={shown}
            animalId={animal.id}
            animalName={animal.name}
            onAddActivity={onAddActivity}
            limit={VISIBLE_LIMIT}
            onSeeAll={seeAllHistory}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  identityPlain: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xs,
    gap: Spacing["2xs"],
  },
  scientificName: {
    fontStyle: "italic",
  },
  weightTrend: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  timeline: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    gap: Spacing.sm,
  },
});
