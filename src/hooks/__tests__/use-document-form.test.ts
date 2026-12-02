import { act, renderHook } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

import { useDocumentForm } from "@/hooks/use-document-form";
import type { AnimalDocument } from "@/state/document";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-image-picker", () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));

const PICK_ERROR = "Your files couldn't be opened. Try again.";

function renderForm() {
  return renderHook(() =>
    useDocumentForm({ animalId: "animal-1", onTitleDerived: jest.fn() }),
  );
}

describe("useDocumentForm pickers", () => {
  it("reports a file picker that fails to open", async () => {
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockRejectedValueOnce(new Error("activity gone"));
    const { result } = await renderForm();
    await act(() => result.current.handlePickFiles());

    expect(result.current.fileError).toBe(PICK_ERROR);
  });

  it("reports a photo permission request that fails", async () => {
    jest
      .mocked(ImagePicker.requestMediaLibraryPermissionsAsync)
      .mockRejectedValueOnce(new Error("no activity"));
    const { result } = await renderForm();
    await act(() => result.current.handlePickPhotos());

    expect(result.current.fileError).toBe(PICK_ERROR);
  });

  it("reports a camera that fails to launch", async () => {
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValueOnce({ granted: true } as never);
    jest
      .mocked(ImagePicker.launchCameraAsync)
      .mockRejectedValueOnce(new Error("camera busy"));
    const { result } = await renderForm();
    await act(() => result.current.handlePickCamera());

    expect(result.current.fileError).toBe(PICK_ERROR);
  });

  it("keeps an existing file saveable when the picker fails, and clears the message on the next try", async () => {
    const document: AnimalDocument = {
      id: "doc-1",
      animalId: "animal-1",
      createdAt: "2026-01-01T00:00:00.000Z",
      title: "Vet invoice",
      kind: "invoice",
      file: "doc-1.pdf",
      extension: "pdf",
      size: 1024,
    };
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockRejectedValueOnce(new Error("activity gone"))
      .mockResolvedValueOnce({ canceled: true, assets: null } as never);
    const { result } = await renderHook(() =>
      useDocumentForm({
        animalId: "animal-1",
        document,
        onTitleDerived: jest.fn(),
      }),
    );

    await act(() => result.current.handlePickFiles());
    expect(result.current.fileError).toBe(PICK_ERROR);
    expect(result.current.canSave).toBe(true);

    await act(() => result.current.handlePickFiles());
    expect(result.current.fileError).toBeUndefined();
    expect(result.current.canSave).toBe(true);
  });
});

describe("useDocumentForm kind", () => {
  it("lists every kind with the current one selected", async () => {
    const { result } = await renderForm();

    expect(result.current.kindLabel).toBe("Invoice or receipt");
    expect(result.current.kindOptions[0]).toEqual({
      value: "invoice",
      label: "Invoice or receipt",
      selected: true,
    });

    await act(() => result.current.setKind("permit"));
    expect(result.current.kindLabel).toBe("Permit or licence");
    expect(
      result.current.kindOptions.filter((option) => option.selected),
    ).toEqual([
      { value: "permit", label: "Permit or licence", selected: true },
    ]);
  });
});
