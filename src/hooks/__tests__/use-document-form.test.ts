import { act, renderHook } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

import { useDocumentForm } from "@/hooks/use-document-form";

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
});
