import { renderHook } from "@testing-library/react-native";

import { useTimelineLayout } from "@/hooks/use-timeline-layout";
import type { AnimalActivity } from "@/utils/animal-activity";
import "@/i18n";

const entries = Array.from(
  { length: 3 },
  (_, index) =>
    ({
      id: `shed-${index}`,
      type: "shed",
      occurredAt: `2026-07-2${index}T10:00:00.000Z`,
      record: { id: `shed-${index}`, animalId: "a1" },
    }) as AnimalActivity,
);

describe("useTimelineLayout", () => {
  it("shows everything and no see-all row without a limit", async () => {
    const { result } = await renderHook(() =>
      useTimelineLayout("a1", entries, undefined, () => {}),
    );

    expect(result.current.visible).toHaveLength(3);
    expect(result.current.seeAll).toBeNull();
  });

  it("caps rows at the limit and offers see-all with the full count", async () => {
    const onSeeAll = jest.fn();
    const { result } = await renderHook(() =>
      useTimelineLayout("a1", entries, 2, onSeeAll),
    );

    expect(result.current.visible).toHaveLength(2);
    expect(result.current.seeAll?.label).toBe("See all 3 records");
    result.current.seeAll?.onPress();
    expect(onSeeAll).toHaveBeenCalled();
  });

  it("omits see-all when there is no handler", async () => {
    const { result } = await renderHook(() =>
      useTimelineLayout("a1", entries, 2),
    );

    expect(result.current.seeAll).toBeNull();
  });
});
