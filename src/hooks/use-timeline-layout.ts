import { useMemo } from "react";
import { useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";

import { StackAboveFontScale } from "@/constants/theme";
import { useAnimalDefaults } from "@/state/logging-defaults";
import {
  previousOfSameType,
  type AnimalActivity,
} from "@/utils/animal-activity";
import {
  ACTIVITY_ROW_BLOCKS,
  BADGE_MAX_SCALE,
  BADGE_SIZE,
  panelRowHeight,
  scaledBadge,
  STACKED_ACTIVITY_ROW_BLOCKS,
} from "@/utils/panel-row";

export function useTimelineLayout(
  animalId: string,
  entries: AnimalActivity[],
  limit?: number,
  onSeeAll?: () => void,
) {
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const { weightUnit } = useAnimalDefaults(animalId);
  const previous = useMemo(() => previousOfSameType(entries), [entries]);

  const badgeSize = scaledBadge(BADGE_SIZE, fontScale, BADGE_MAX_SCALE);
  const stacked = fontScale >= StackAboveFontScale;
  const rowHeight = panelRowHeight(
    stacked ? STACKED_ACTIVITY_ROW_BLOCKS : ACTIVITY_ROW_BLOCKS,
    fontScale,
    badgeSize,
  );
  const visible = limit === undefined ? entries : entries.slice(0, limit);
  const seeAll =
    onSeeAll && entries.length > visible.length
      ? {
          label: t("timeline.showAll", { count: entries.length }),
          hint: t("timeline.showAllHint"),
          onPress: onSeeAll,
        }
      : null;

  return {
    weightUnit,
    previous,
    badgeSize,
    stacked,
    rowHeight,
    visible,
    seeAll,
  };
}
