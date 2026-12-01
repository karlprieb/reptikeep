import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { initialHabitatDraft, useHabitatForm } from "@/hooks/use-habitat-form";
import { useDefecationForm } from "@/hooks/use-defecation-form";
import { useFeedingForm } from "@/hooks/use-feeding-form";
import { useShedForm } from "@/hooks/use-shed-form";
import { useWeightForm } from "@/hooks/use-weight-form";
import { defecationStore } from "@/state/defecation";
import { feedingStore } from "@/state/feeding";
import { habitatStore, type HabitatActivity } from "@/state/habitat";
import { defaults$ } from "@/state/logging-defaults";
import { shedStore, type ShedActivity } from "@/state/shed";
import { createWeightActivity, weightStore } from "@/state/weight";

const ANIMAL_ID = "animal-1";
const field = () => ({
  text: { set: jest.fn() },
  selection: { set: jest.fn() },
});
const only = <T>(store: { $: { peek: () => Record<string, T> } }) =>
  Object.values(store.$.peek());

beforeEach(async () => {
  jest.clearAllMocks();
  await act(() => {
    feedingStore.clear();
    weightStore.clear();
    shedStore.clear();
    habitatStore.clear();
    defecationStore.clear();
    defaults$.weightUnit.set("g");
    defaults$.mealMeasure.set("weight");
  });
});

describe("initialHabitatDraft", () => {
  it("keeps the water and cleaning routines independent", () => {
    expect(initialHabitatDraft(undefined, "cleaning")).toMatchObject({
      water: false,
      cleaning: true,
    });
    expect(initialHabitatDraft(undefined, "water")).toMatchObject({
      water: true,
      cleaning: false,
    });
    expect(initialHabitatDraft()).toMatchObject({
      water: true,
      cleaning: false,
    });
  });

  it("prefers the edited record over the routine", () => {
    const activity = {
      occurredAt: "2026-01-01T00:00:00.000Z",
      water: false,
      cleaning: true,
    } as HabitatActivity;
    expect(initialHabitatDraft(activity, "water")).toMatchObject({
      water: false,
      cleaning: true,
    });
  });
});

describe("useHabitatForm", () => {
  it("explains a record that satisfies no routine", async () => {
    const { result } = await renderHook(() =>
      useHabitatForm(ANIMAL_ID, undefined, "water"),
    );
    await act(() => result.current.updateDraft({ water: false }));
    expect(result.current.upkeepFooter).toMatch(/./);
    const withTask = (
      await renderHook(() => useHabitatForm(ANIMAL_ID, undefined, "water"))
    ).result.current.upkeepFooter;
    expect(result.current.upkeepFooter).not.toBe(withTask);
  });
});

describe("useFeedingForm", () => {
  it("flags an unparseable weight and refuses to save", async () => {
    const { result } = await renderHook(() =>
      useFeedingForm({ animalId: ANIMAL_ID, foodTypeField: field() }),
    );
    await act(() => result.current.updateDraft({ weight: "abc" }));

    expect(result.current.invalidWeight).toBe(true);
    expect(result.current.mealFooter.color).toBeDefined();
    await act(() => result.current.save());
    expect(only(feedingStore)).toHaveLength(0);
  });

  it("converts the weight field when the unit changes", async () => {
    const { result } = await renderHook(() =>
      useFeedingForm({ animalId: ANIMAL_ID, foodTypeField: field() }),
    );
    await act(() => result.current.updateDraft({ weight: "1500" }));
    let next = "";
    await act(() => {
      next = result.current.changeWeightUnit("kg");
    });

    expect(next).toBe("1.5");
    expect(result.current.draft).toMatchObject({
      weight: "1.5",
      weightUnit: "kg",
    });
  });

  it("saves the meal in grams and closes the sheet", async () => {
    const { result } = await renderHook(() =>
      useFeedingForm({ animalId: ANIMAL_ID, foodTypeField: field() }),
    );
    await act(() =>
      result.current.updateDraft({ weight: "0.05", weightUnit: "kg" }),
    );
    await act(() => result.current.save());

    expect(only(feedingStore)[0]).toMatchObject({
      animalId: ANIMAL_ID,
      weight: 50,
      amount: undefined,
    });
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe("useWeightForm", () => {
  it("returns the converted field when the unit changes", async () => {
    const { result } = await renderHook(() => useWeightForm(ANIMAL_ID, "Juno"));
    await act(() => result.current.updateDraft({ weight: "2000" }));
    let next = "";
    await act(() => {
      next = result.current.setUnit("kg");
    });

    expect(next).toBe("2");
    expect(result.current.draft.unit).toBe("kg");
  });

  it("colours the footer for invalid and implausible weights", async () => {
    await act(() =>
      weightStore.add(
        createWeightActivity({
          animalId: ANIMAL_ID,
          occurredAt: "2020-01-01T00:00:00.000Z",
          weight: 100,
        }),
      ),
    );
    const { result } = await renderHook(() => useWeightForm(ANIMAL_ID, "Juno"));
    const hint = result.current.footer;
    expect(hint.color).toBeUndefined();
    expect(result.current.previousText).toMatch(/100/);

    await act(() => result.current.updateDraft({ weight: "0" }));
    expect(result.current.canSave).toBe(false);
    expect(result.current.footer.color).toBeDefined();

    await act(() => result.current.updateDraft({ weight: "1000" }));
    expect(result.current.changeText).toBeDefined();
    expect(result.current.footer.text).not.toBe(hint.text);
    expect(result.current.footer.color).toBe(result.current.changeColor);
  });
});

describe("simple activity forms", () => {
  it("saves a shed as an edit of the existing record", async () => {
    const existing = {
      id: "shed-1",
      createdAt: "2026-01-01T00:00:00.000Z",
      animalId: ANIMAL_ID,
      occurredAt: "2026-01-01T00:00:00.000Z",
      issues: false,
    } as ShedActivity;
    const { result } = await renderHook(() => useShedForm(ANIMAL_ID, existing));
    await act(() => result.current.updateDraft({ issues: true, notes: "  " }));
    await act(() => result.current.save());

    expect(only(shedStore)).toEqual([
      expect.objectContaining({
        id: "shed-1",
        createdAt: existing.createdAt,
        issues: true,
        notes: undefined,
      }),
    ]);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it("saves a defecation with the default poop type", async () => {
    const { result } = await renderHook(() => useDefecationForm(ANIMAL_ID));
    await act(() => result.current.save());

    expect(only(defecationStore)[0]).toMatchObject({
      animalId: ANIMAL_ID,
      type: "both",
      issues: false,
    });
    expect(result.current.editing).toBe(false);
  });
});
