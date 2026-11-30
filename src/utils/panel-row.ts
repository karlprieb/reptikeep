import { Spacing, Typography, type TypographyAlias } from "@/constants/theme";

export const ACTIVITY_ROW_BLOCKS: [TypographyAlias, number][] = [
  ["body", 1],
  ["bodyS", 2],
];

export const STACKED_ACTIVITY_ROW_BLOCKS: [TypographyAlias, number][] = [
  ["body", 2],
  ["data", 1],
  ["bodyS", 2],
  ["bodyS", 2],
];

export const BADGE_SIZE = 28;
export const BADGE_MAX_SCALE = 2;

export function scaledBadge(
  diameter: number,
  fontScale: number,
  maxScale: number,
): number {
  return Math.round(diameter * Math.min(fontScale, maxScale));
}

export function panelRowHeight(
  blocks: [TypographyAlias, number][],
  fontScale: number,
  badgeSize: number,
): number {
  const scale = Math.max(fontScale, 1);
  const text =
    blocks.reduce(
      (total, [alias, lines]) =>
        total + Typography[alias].lineHeight * lines * scale,
      0,
    ) +
    Spacing["2xs"] * Math.max(0, blocks.length - 1);

  return Math.ceil(Math.max(badgeSize, text)) + Spacing.sm * 2;
}
