import { act, renderHook } from "@testing-library/react-native";

import { useReptileList } from "@/hooks/use-reptile-list";
import { animals$, type Animal } from "@/state/animal";
import { settings$ } from "@/state/settings";

function animal(id: string, name: string): Animal {
  return { id, name, createdAt: "2026-01-01T00:00:00.000Z" } as Animal;
}

beforeEach(() => {
  animals$.set({ b: animal("b", "Basil"), a: animal("a", "Aria") });
  settings$.reptileSort.set({ field: "name", direction: "asc" });
  settings$.reptileView.set("cards");
});

afterEach(() => animals$.set({}));

describe("useReptileList", () => {
  it("sorts animals and labels the menu rows", async () => {
    const { result } = await renderHook(() => useReptileList());

    expect(result.current.animals.map((a) => a.name)).toEqual([
      "Aria",
      "Basil",
    ]);
    expect(result.current.directionRows).toEqual([
      { value: "asc", label: "Ascending", selected: true },
      { value: "desc", label: "Descending", selected: false },
    ]);
    expect(result.current.fieldRows.find((row) => row.selected)?.value).toBe(
      "name",
    );
    expect(result.current.viewRows.map((row) => row.value)).toEqual([
      "cards",
      "grid",
      "list",
    ]);
  });

  it("updates sort direction, field and view", async () => {
    const { result } = await renderHook(() => useReptileList());

    await act(async () => result.current.setSortDirection("desc"));
    expect(result.current.animals.map((a) => a.name)).toEqual([
      "Basil",
      "Aria",
    ]);

    await act(async () => result.current.setSortField("commonName"));
    expect(settings$.reptileSort.peek()).toEqual({
      field: "commonName",
      direction: "desc",
    });

    await act(async () => result.current.setView("grid"));
    expect(result.current.view).toBe("grid");
    expect(result.current.viewRows.find((row) => row.selected)?.value).toBe(
      "grid",
    );
  });
});
