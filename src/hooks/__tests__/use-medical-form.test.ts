import { act, renderHook } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";

import { useMedicalForm } from "@/hooks/use-medical-form";
import { documents$ } from "@/state/document";
import * as medical from "@/state/medical";
import { medicalStore } from "@/state/medical";
import * as storage from "@/utils/animal-document-storage";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("@/utils/animal-document-storage", () => ({
  DocumentTooLargeError: class DocumentTooLargeError extends Error {
    size: number;

    constructor(mockSize: number) {
      super("Document exceeds the maximum size");
      this.size = mockSize;
    }
  },
  UnsupportedDocumentError: class UnsupportedDocumentError extends Error {},
  MAX_DOCUMENT_BYTES: 10 * 1024 * 1024,
  inspectDocumentSource: jest.fn(),
  importAnimalDocument: jest.fn(),
  deleteManagedAnimalDocument: jest.fn(),
  clearManagedAnimalDocuments: jest.fn(),
}));

const ANIMAL_ID = "animal-1";

beforeEach(() => {
  medicalStore.clear();
  documents$.set({});
  jest.clearAllMocks();
});

function pick(...names: string[]) {
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
    canceled: false,
    assets: names.map((name) => ({ uri: `file:///${name}`, name })),
  } as never);
}

describe("useMedicalForm", () => {
  it("saves once while a save is in flight", async () => {
    let resolve: () => void = () => {};
    const save = jest.spyOn(medical, "saveMedicalActivity").mockReturnValue(
      new Promise<void>((done) => {
        resolve = done;
      }),
    );
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    await act(() => result.current.updateDraft({ summary: "Exam" }));

    let first: Promise<void> = Promise.resolve();
    await act(() => {
      first = result.current.handleSave();
      void result.current.handleSave();
    });
    expect(result.current.canSave).toBe(false);
    await act(async () => {
      resolve();
      await first;
    });

    expect(save).toHaveBeenCalledTimes(1);
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(result.current.canSave).toBe(true);
  });

  it("reports a failed save and allows a retry", async () => {
    jest
      .spyOn(medical, "saveMedicalActivity")
      .mockRejectedValueOnce(new Error("copy failed"));
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    await act(() => result.current.updateDraft({ summary: "Exam" }));
    await act(() => result.current.handleSave());

    expect(result.current.error).toBe(
      "We couldn't save this health record. Try again.",
    );
    expect(router.back).not.toHaveBeenCalled();
    expect(result.current.canSave).toBe(true);
  });

  it("describes picker errors", async () => {
    pick("large.pdf");
    jest.mocked(storage.inspectDocumentSource).mockImplementation(() => {
      throw new storage.DocumentTooLargeError(11 * 1024 * 1024);
    });
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    await act(() => result.current.handlePickFiles());
    expect(result.current.error).toMatch(/11 MB/);

    jest.mocked(storage.inspectDocumentSource).mockImplementation(() => {
      throw new storage.UnsupportedDocumentError("unsupported");
    });
    await act(() => result.current.handlePickFiles());
    expect(result.current.error).toMatch(/isn't supported/);

    jest.mocked(storage.inspectDocumentSource).mockImplementation(() => {
      throw new Error("Document file is unreadable");
    });
    await act(() => result.current.handlePickFiles());
    expect(result.current.error).toBe(
      "That file couldn't be read. Try choosing it again.",
    );
  });

  it("reports a picker that fails to open", async () => {
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockRejectedValueOnce(new Error("activity gone"));
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    await act(() => result.current.handlePickFiles());

    expect(result.current.error).toBe(
      "Your files couldn't be opened. Try again.",
    );
    expect(result.current.documents).toEqual([]);
  });

  it("adds picked files without their extension and removes them by row", async () => {
    pick("scan.v2.pdf", "photo.jpg");
    jest
      .mocked(storage.inspectDocumentSource)
      .mockReturnValue({ extension: "pdf", size: 8 });
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    await act(() => result.current.handlePickFiles());

    expect(result.current.documents.map((row) => row.title)).toEqual([
      "scan.v2",
      "photo",
    ]);
    expect(result.current.documents[0].removeLabel).toBe(
      "scan.v2, Remove document",
    );
    await act(() => result.current.documents[0].onRemove());
    expect(result.current.documents.map((row) => row.title)).toEqual(["photo"]);
  });

  it("keeps the valid files of a pick and reports the rejected one", async () => {
    pick("scan.pdf", "huge.pdf", "photo.jpg");
    jest.mocked(storage.inspectDocumentSource).mockImplementation((uri) => {
      if (uri.endsWith("huge.pdf"))
        throw new storage.DocumentTooLargeError(11 * 1024 * 1024);
      return { extension: "pdf", size: 8 };
    });
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    await act(() => result.current.handlePickFiles());

    expect(result.current.documents.map((row) => row.title)).toEqual([
      "scan",
      "photo",
    ]);
    expect(result.current.error).toMatch(/11 MB/);
  });

  it("does not add the same file twice when each pick gets a fresh cache path", async () => {
    const pickCopy = (copy: number) =>
      jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
        canceled: false,
        assets: [{ uri: `file:///cache/${copy}/scan.pdf`, name: "scan.pdf" }],
      } as never);
    jest
      .mocked(storage.inspectDocumentSource)
      .mockReturnValue({ extension: "pdf", size: 8 });
    const { result } = await renderHook(() =>
      useMedicalForm({ animalId: ANIMAL_ID }),
    );
    pickCopy(1);
    await act(() => result.current.handlePickFiles());
    pickCopy(2);
    await act(() => result.current.handlePickFiles());

    expect(result.current.documents.map((row) => row.title)).toEqual(["scan"]);
  });
});
