import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { useReminderRow } from "@/hooks/use-reminder-row";
import { habitatStore } from "@/state/habitat";
import type { CareReminder } from "@/utils/care-reminders";

const reminder: CareReminder = {
  animalId: "a1",
  animalName: "Buddy",
  routine: "water",
  dueOn: "2026-01-05",
};
const state = { text: "Due today", color: "#000" };

describe("useReminderRow", () => {
  beforeEach(async () => {
    await act(() => habitatStore.clear());
  });

  it("builds ready-to-render labels", async () => {
    const { result } = await renderHook(() => useReminderRow(reminder, state));

    expect(result.current.routineLabel).toBe("Water change");
    expect(result.current.rowLabel).toBe(
      `Buddy, Water change, Due today, ${result.current.dueText}`,
    );
    expect(result.current.doneLabel).toBe("Water changed for Buddy");
    expect(result.current.alreadyDoneMessage).toBe(
      "Buddy's water has already been changed today.",
    );
  });

  it("logs once, then flags already done until dismissed", async () => {
    const { result } = await renderHook(() => useReminderRow(reminder, state));

    await act(() => result.current.markDone());
    expect(Object.values(habitatStore.$.peek())).toHaveLength(1);
    expect(result.current.alreadyDone).toBe(false);

    await act(() => result.current.markDone());
    expect(Object.values(habitatStore.$.peek())).toHaveLength(1);
    expect(result.current.alreadyDone).toBe(true);

    await act(() => result.current.dismissAlreadyDone());
    expect(result.current.alreadyDone).toBe(false);
  });

  it("navigates to the routine log and the edit screen", async () => {
    const { result } = await renderHook(() => useReminderRow(reminder, state));

    result.current.openDetail();
    result.current.openEdit();

    expect(router.push).toHaveBeenCalledWith(
      "/animal/a1/habitat?routine=water",
    );
    expect(router.push).toHaveBeenCalledWith("/animal/a1/edit");
  });
});
