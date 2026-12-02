import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";
import { Alert } from "react-native";

import { useAnimalScreenActions } from "@/hooks/use-animal-screen-actions";
import { animals$, removeAnimal, type Animal } from "@/state/animal";

jest.mock("@/state/animal", () => {
  const actual = jest.requireActual("@/state/animal");
  return { ...actual, removeAnimal: jest.fn(actual.removeAnimal) };
});

const WILLOW: Animal = {
  id: "willow",
  createdAt: "2026-01-02T00:00:00.000Z",
  name: "Willow",
  sex: "female",
};

type AlertButton = { text?: string; onPress?: () => void };

async function pressAlertButton(text: string) {
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2] as AlertButton[];
  await act(() => buttons.find((button) => button.text === text)?.onPress?.());
}

beforeEach(() => {
  animals$.set({ [WILLOW.id]: WILLOW });
  jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
  animals$.set({});
});

describe("useAnimalScreenActions", () => {
  it("removes the animal exactly once, after confirm and only on unmount", async () => {
    const remove = jest.mocked(removeAnimal);
    const { result, unmount } = await renderHook(() =>
      useAnimalScreenActions(WILLOW.id, WILLOW),
    );

    await act(() => result.current.confirmDelete());
    expect(remove).not.toHaveBeenCalled();

    await pressAlertButton("Delete");
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();
    expect(animals$.peek().willow).toBeDefined();

    await unmount();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith("willow");
    expect(animals$.peek().willow).toBeUndefined();
  });

  it("removes nothing when the keeper cancels", async () => {
    const remove = jest.mocked(removeAnimal);
    const { result, unmount } = await renderHook(() =>
      useAnimalScreenActions(WILLOW.id, WILLOW),
    );

    await act(() => result.current.confirmDelete());
    await pressAlertButton("Cancel");
    await unmount();

    expect(remove).not.toHaveBeenCalled();
    expect(animals$.peek().willow).toBeDefined();
  });

  it("removes nothing when the screen leaves without a delete", async () => {
    const remove = jest.mocked(removeAnimal);
    const { unmount } = await renderHook(() =>
      useAnimalScreenActions(WILLOW.id, WILLOW),
    );

    await unmount();

    expect(remove).not.toHaveBeenCalled();
  });

  it("routes to this animal's label, documents and edit screens", async () => {
    const { result } = await renderHook(() =>
      useAnimalScreenActions(WILLOW.id, WILLOW),
    );

    result.current.openLabel();
    result.current.openDocuments();
    result.current.openEdit();

    expect(jest.mocked(router.push).mock.calls).toEqual([
      ["/animal/willow/label"],
      ["/animal/willow/documents"],
      ["/animal/willow/edit"],
    ]);
  });
});
