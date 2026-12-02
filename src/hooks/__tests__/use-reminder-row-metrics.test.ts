import { renderHook } from "@testing-library/react-native";
import { useWindowDimensions } from "react-native";

import { StackAboveFontScale } from "@/constants/theme";
import { useReminderRowMetrics } from "@/hooks/use-reminder-row-metrics";
import { BADGE_MAX_SCALE, BADGE_SIZE, scaledBadge } from "@/utils/panel-row";

jest.mock("react-native/Libraries/Utilities/useWindowDimensions");

const mockedUseWindowDimensions = jest.mocked(useWindowDimensions);

function setFontScale(fontScale: number) {
  mockedUseWindowDimensions.mockReturnValue({
    width: 402,
    height: 874,
    scale: 3,
    fontScale,
  });
}

async function metrics(checkboxHit: number, scaleCheckbox: boolean) {
  const { result } = await renderHook(() =>
    useReminderRowMetrics(checkboxHit, 0.5, scaleCheckbox),
  );
  return result.current;
}

describe("useReminderRowMetrics", () => {
  it.each([1, 2])(
    "scales the checkbox only when asked at fontScale %d",
    async (fontScale) => {
      setFontScale(fontScale);

      expect((await metrics(44, true)).checkboxSize).toBe(
        scaledBadge(44, fontScale, BADGE_MAX_SCALE),
      );
      expect((await metrics(48, false)).checkboxSize).toBe(48);
    },
  );

  it.each([1, 2])("sizes the badge at fontScale %d", async (fontScale) => {
    setFontScale(fontScale);

    const { badgeSize, badgeSymbolSize } = await metrics(48, false);

    expect(badgeSize).toBe(scaledBadge(BADGE_SIZE, fontScale, BADGE_MAX_SCALE));
    expect(badgeSymbolSize).toBe(Math.round(badgeSize * 0.5));
  });

  it("stacks from the StackAboveFontScale threshold", async () => {
    setFontScale(StackAboveFontScale - 0.01);
    expect((await metrics(48, false)).stacked).toBe(false);

    setFontScale(StackAboveFontScale);
    expect((await metrics(48, false)).stacked).toBe(true);
  });

  it.each([1, 2])(
    "sizes the row by the larger of badge and checkbox at fontScale %d",
    async (fontScale) => {
      setFontScale(fontScale);

      const badgeOnly = (await metrics(1, false)).rowHeight;

      const { badgeSize } = await metrics(1, false);

      expect((await metrics(badgeSize, false)).rowHeight).toBe(badgeOnly);
      expect((await metrics(400, false)).rowHeight).toBeGreaterThan(badgeOnly);
    },
  );
});
