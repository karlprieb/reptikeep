import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";
import { Alert } from "react-native";

import { useActivityRow } from "@/hooks/use-activity-row";
import { shedStore, type ShedActivity } from "@/state/shed";
import type { AnimalActivity } from "@/utils/animal-activity";
import "@/i18n";

const SHED: ShedActivity = {
  id: "shed-1",
  animalId: "animal-1",
  createdAt: "2026-07-21T10:00:00.000Z",
  occurredAt: "2026-07-21T10:00:00.000Z",
  issues: false,
};

const ENTRY: AnimalActivity = {
  id: SHED.id,
  type: "shed",
  occurredAt: SHED.occurredAt,
  record: SHED,
};

beforeEach(async () => {
  await act(() => {
    shedStore.clear();
    shedStore.$.set({ [SHED.id]: SHED });
  });
});

describe("useActivityRow", () => {
  it("returns ready-to-render copy", async () => {
    const { result } = await renderHook(() =>
      useActivityRow(ENTRY, undefined, "g"),
    );

    expect(result.current.typeName).toBe("Shed");
    expect(result.current.a11yLabel).toBe("Shed, Jul 21, 2026");
  });

  it("routes to the detail sheet and the edit form", async () => {
    const { result } = await renderHook(() =>
      useActivityRow(ENTRY, undefined, "g"),
    );

    result.current.openDetail();
    expect(router.push).toHaveBeenCalledWith(
      "/animal/animal-1/activity?type=shed&activityId=shed-1",
    );

    result.current.openEdit();
    expect(router.push).toHaveBeenCalledWith(
      "/animal/animal-1/shed?activityId=shed-1",
    );
  });

  it("removes the record only after the delete is confirmed", async () => {
    const alert = jest.spyOn(Alert, "alert");
    const { result } = await renderHook(() =>
      useActivityRow(ENTRY, undefined, "g"),
    );

    result.current.confirmDelete();
    expect(shedStore.$[SHED.id].peek()).toBeDefined();

    const buttons = alert.mock.calls[0][2] ?? [];
    await act(() => {
      buttons.find((button) => button.style === "destructive")?.onPress?.();
    });
    expect(shedStore.$[SHED.id].peek()).toBeUndefined();
    alert.mockRestore();
  });
});
