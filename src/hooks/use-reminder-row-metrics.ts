import { useWindowDimensions } from "react-native";

import { Spacing, StackAboveFontScale } from "@/constants/theme";
import {
  BADGE_MAX_SCALE,
  BADGE_SIZE,
  panelRowHeight,
  scaledBadge,
} from "@/utils/panel-row";

const ROW_BLOCKS: Parameters<typeof panelRowHeight>[0] = [
  ["body", 1],
  ["bodyS", 1],
];
const STACKED_ROW_BLOCKS: Parameters<typeof panelRowHeight>[0] = [
  ["body", 2],
  ["bodyS", 2],
  ["data", 1],
  ["bodyS", 2],
];

export function useReminderRowMetrics(
  checkboxHit: number,
  symbolRatio: number,
  scaleCheckbox: boolean,
) {
  const { fontScale } = useWindowDimensions();
  const badgeSize = scaledBadge(BADGE_SIZE, fontScale, BADGE_MAX_SCALE);
  const checkboxSize = scaleCheckbox
    ? scaledBadge(checkboxHit, fontScale, BADGE_MAX_SCALE)
    : checkboxHit;
  const stacked = fontScale >= StackAboveFontScale;

  return {
    badgeSize,
    badgeSymbolSize: Math.round(badgeSize * symbolRatio),
    checkboxSize,
    stacked,
    rowHeight: panelRowHeight(
      stacked ? STACKED_ROW_BLOCKS : ROW_BLOCKS,
      fontScale,
      Math.max(badgeSize, checkboxSize),
    ),
    textInset: Spacing.md + badgeSize + Spacing.sm,
  };
}
