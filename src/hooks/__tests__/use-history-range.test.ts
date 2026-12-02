import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { useHistoryRange } from "@/hooks/use-history-range";
import { animals$, type Animal } from "@/state/animal";

const WILLOW: Animal = {
  id: "willow",
  createdAt: "2026-01-02T00:00:00.000Z",
  name: "Willow",
  sex: "female",
};

beforeEach(() => {
  Object.assign(router, { dismissTo: jest.fn() });
  animals$.set({ [WILLOW.id]: WILLOW });
});

afterEach(() => {
  animals$.set({});
});

describe("useHistoryRange", () => {
  it("seeds the draft from the params and saves the edited range", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({
      id: "willow",
      from: "2026-03-01",
      to: "2026-03-31",
      earliest: "2026-01-15",
      type: "feed",
    });
    const { result } = await renderHook(() => useHistoryRange());

    expect(result.current.animal).toEqual(WILLOW);
    expect(result.current.earliestDate).toEqual(new Date(2026, 0, 15));
    expect(result.current.draft.from).toEqual(new Date(2026, 2, 1));

    await act(() =>
      result.current.updateDraft({ from: new Date(2026, 1, 10) }),
    );
    result.current.save();

    expect(router.dismissTo).toHaveBeenCalledWith(
      "/animal/willow/history?type=feed&preset=custom&from=2026-02-10&to=2026-03-31",
    );
  });

  it("falls back to earliest and today without params", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: "willow" });
    const { result } = await renderHook(() => useHistoryRange());

    expect(result.current.draft.from).toEqual(result.current.earliestDate);
    expect(result.current.draft.to).toEqual(result.current.today);
  });
});
