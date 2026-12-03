import { act, renderHook } from "@testing-library/react-native";

import { useReptileForm } from "@/hooks/use-reptile-form";
import { careSchedules$ } from "@/state/care-schedule";
import { defaults$ } from "@/state/logging-defaults";

jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: jest.fn(),
}));

beforeEach(() => {
  careSchedules$.water.set(undefined);
  careSchedules$.cleaning.set(undefined);
  defaults$.frozen.set(false);
});

describe("useReptileForm", () => {
  it("reports a required name only after the keeper has touched the field", async () => {
    const { result } = await renderHook(() => useReptileForm());

    expect(result.current.nameDirty).toBe(false);
    expect(result.current.nameError).toBeUndefined();

    await act(() => result.current.handleNameChange("Willow"));
    expect(result.current.nameError).toBeUndefined();

    await act(() => result.current.handleNameChange("  "));
    expect(result.current.nameError).toBe("Give this reptile a name to save");
    expect(result.current.canSave).toBe(false);
  });

  it("returns ready-to-render species suggestions for each field", async () => {
    const { result } = await renderHook(() => useReptileForm());

    await act(() => result.current.handleCommonNameChange("ba"));
    expect(result.current.suggestions.common[0]).toMatchObject({
      primary: "Ball Python",
      secondary: "Python regius",
    });

    await act(() => result.current.handleScientificNameChange("Python reg"));
    expect(result.current.suggestions.scientific[0]).toMatchObject({
      primary: "Python regius",
      secondary: "Ball Python",
    });

    let picked:
      ReturnType<typeof result.current.handleSelectSpecies> | undefined;
    await act(() => {
      picked = result.current.handleSelectSpecies(
        result.current.suggestions.scientific[0].species,
      );
    });
    expect(picked).toEqual({
      commonName: "Ball Python",
      scientificName: "Python regius",
    });
    expect(result.current.commonName).toBe("Ball Python");
    expect(result.current.suggestions.common).toEqual([]);
  });

  it("builds routine sections with their footer, inherited label and prefixed reminder label", async () => {
    const { result } = await renderHook(() => useReptileForm());
    const water = () => result.current.routines.water;

    expect(water().inheritedLabel).toBe("Follow global · Off");
    expect(water().reminderA11yLabel).toBe(`${water().title}: Remind me`);
    expect(result.current.feedingReminderA11yLabel).toBe(
      "Feeding schedule: Remind me",
    );
    expect(water().footer).toMatch(/Applies to this reptile only/);

    await act(() => water().onSelectionChange("custom"));
    await act(() => water().onDaysChange("0"));
    expect(water().valid).toBe(false);
    expect(water().footer).toBe(
      "Enter a whole number of days greater than zero.",
    );
    expect(result.current.routines.cleaning.valid).toBe(true);
  });

  it("puts the invalid-days message in the feeding footer", async () => {
    const { result } = await renderHook(() => useReptileForm());

    await act(() => result.current.setUsesFeedingSchedule(true));
    await act(() => result.current.setFeedingSelection("custom"));
    await act(() => result.current.setFeedingDays("x"));

    expect(result.current.feedingFooter).toBe(
      "Enter a whole number of days greater than zero.",
    );
  });

  it("offers a follow-global row for defaults and stores an explicit override", async () => {
    const { result } = await renderHook(() => useReptileForm());
    const frozen = () => result.current.defaultFields.frozen;

    expect(frozen().rows.map((row) => row.label)).toEqual([
      "Follow global · Fresh",
      "Frozen",
      "Fresh",
    ]);
    expect(frozen().rows[0].selected).toBe(true);
    expect(frozen().summary).toBe("Follow global · Fresh");

    await act(() => frozen().onChange("true"));
    expect(frozen().value).toBe("true");
    expect(frozen().summary).toBe("Frozen");

    await act(() => frozen().onChange(undefined));
    expect(frozen().value).toBeUndefined();
  });

  it("uses edit copy for an existing animal", async () => {
    const { result } = await renderHook(() =>
      useReptileForm({
        id: "a1",
        name: "Willow",
        sex: "female",
        createdAt: "2024-01-01T00:00:00.000Z",
      } as Parameters<typeof useReptileForm>[0]),
    );

    expect(result.current.namespace).toBe("editReptile");
    expect(result.current.title).toBe("Edit reptile");
    expect(result.current.defaultsFooter).toMatch(/Willow/);
  });
});
