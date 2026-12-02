import { act, renderHook } from "@testing-library/react-native";

import { readLabelDefaults, useLabelEditor } from "@/hooks/use-label-editor";
import { settings$ } from "@/state/settings";

jest.mock("expo-sharing", () => ({ shareAsync: jest.fn() }));
jest.mock("expo-print", () => ({ printToFileAsync: jest.fn() }));
jest.mock("expo-file-system", () => ({ File: jest.fn(), Paths: {} }));
jest.mock("expo-image-manipulator", () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: "jpeg" },
}));

describe("readLabelDefaults", () => {
  it("keeps valid saved choices", () => {
    expect(
      readLabelDefaults({
        size: "custom",
        target: "log",
        paper: "letter",
        customWidthMm: 90,
      }),
    ).toEqual({
      size: "custom",
      target: "log",
      paper: "letter",
      customWidthMm: 90,
    });
  });

  it("falls back per field when a saved value is unknown or missing", () => {
    expect(
      readLabelDefaults({
        size: "poster" as never,
        target: undefined,
        paper: "a4",
        customWidthMm: 999,
      }),
    ).toEqual({
      size: "card",
      target: "profile",
      paper: "a4",
      customWidthMm: 122,
    });
    expect(readLabelDefaults(undefined)).toEqual({
      size: "card",
      target: "profile",
      paper: "a4",
      customWidthMm: 122,
    });
  });
});

describe("useLabelEditor options", () => {
  beforeEach(() => settings$.labelDefaults.set(undefined as never));

  it("returns option rows with the current choice selected", async () => {
    const { result } = await renderHook(() =>
      useLabelEditor(undefined, jest.fn()),
    );

    const selected = (rows: { selected: boolean; value: string }[]) =>
      rows.filter((row) => row.selected).map((row) => row.value);
    expect(selected(result.current.sizeOptions)).toEqual(["card"]);
    expect(selected(result.current.targetOptions)).toEqual(["profile"]);
    expect(selected(result.current.paperOptions)).toEqual(["a4"]);
    expect(result.current.sizeOptions.at(-1)).toEqual({
      value: "custom",
      label: "Custom",
      selected: false,
    });

    await act(() => result.current.changePaper("letter"));
    expect(selected(result.current.paperOptions)).toEqual(["letter"]);
    expect(result.current.paperLabel).toBe(
      result.current.paperOptions.find((row) => row.selected)?.label,
    );
  });

  it("syncs the other custom dimension from valid text only", async () => {
    const { result } = await renderHook(() =>
      useLabelEditor(undefined, jest.fn()),
    );
    const other = { set: jest.fn() };

    await act(() => result.current.onCustomDimensionText("width", "x", other));
    expect(other.set).not.toHaveBeenCalled();

    await act(() =>
      result.current.onCustomDimensionText("width", "100", other),
    );
    expect(other.set).toHaveBeenCalledWith(
      String(result.current.customHeightMm),
    );
    expect(result.current.customWidthMm).toBe(100);
  });
});
