import { renderHook } from "@testing-library/react-native";

import { useActivityTypeFilter } from "@/hooks/use-activity-type-filter";
import "@/i18n";

describe("useActivityTypeFilter", () => {
  it("leads with All and toggles a selected type back off", async () => {
    const onSelect = jest.fn();
    const { result } = await renderHook(() =>
      useActivityTypeFilter({
        types: ["feed", "shed"],
        selected: "shed",
        onSelect,
      }),
    );
    const [all, feed, shed] = result.current;

    expect(result.current.map((chip) => chip.key)).toEqual([
      "all",
      "feed",
      "shed",
    ]);
    expect(all.selected).toBe(false);
    expect(shed.selected).toBe(true);
    expect(shed.label).toBe("Shed");

    shed.onPress();
    expect(onSelect).toHaveBeenLastCalledWith(null);
    feed.onPress();
    expect(onSelect).toHaveBeenLastCalledWith("feed");
    all.onPress();
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });
});
