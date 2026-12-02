import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Alert } from "react-native";

import { useAnimalDocuments } from "@/hooks/use-animal-documents";
import { useRouteDocument } from "@/hooks/use-route-document";
import { animals$, type Animal } from "@/state/animal";
import * as documentState from "@/state/document";
import type { AnimalDocument } from "@/state/document";

const WILLOW: Animal = {
  id: "willow",
  createdAt: "2026-01-02T00:00:00.000Z",
  name: "Willow",
  sex: "female",
};

function makeDocument(overrides: Partial<AnimalDocument>): AnimalDocument {
  return {
    id: "doc-1",
    animalId: WILLOW.id,
    createdAt: "2026-03-01T00:00:00.000Z",
    title: "Invoice",
    kind: "invoice",
    file: "doc-1.pdf",
    extension: "pdf",
    size: 1024,
    ...overrides,
  };
}

const INVOICE = makeDocument({ id: "invoice" });
const PERMIT = makeDocument({ id: "permit", title: "CITES", kind: "permit" });
const OTHER = makeDocument({ id: "other", animalId: "boa", kind: "origin" });

beforeEach(async () => {
  await act(() => {
    animals$.set({ [WILLOW.id]: WILLOW });
    documentState.documents$.set({
      [INVOICE.id]: INVOICE,
      [PERMIT.id]: PERMIT,
      [OTHER.id]: OTHER,
    });
  });
});

afterEach(() => jest.restoreAllMocks());

describe("useAnimalDocuments", () => {
  it("groups this animal's documents by kind in kind order", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: WILLOW.id });
    const { result } = await renderHook(() => useAnimalDocuments());

    expect(result.current.isEmpty).toBe(false);
    expect(
      result.current.sections.map((section) => [
        section.title,
        section.items.map((item) => item.id),
      ]),
    ).toEqual([
      ["Invoice or receipt", ["invoice"]],
      ["Permit or licence", ["permit"]],
    ]);

    result.current.openPreview(PERMIT);
    expect(router.push).toHaveBeenCalledWith(
      "/animal/willow/document-preview?documentId=permit",
    );
  });

  it("removes a document only after the delete is confirmed", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: WILLOW.id });
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const remove = jest
      .spyOn(documentState, "removeDocument")
      .mockImplementation(() => {});
    const { result } = await renderHook(() => useAnimalDocuments());

    result.current.confirmDelete(INVOICE);
    expect(remove).not.toHaveBeenCalled();

    const buttons = alert.mock.calls[0][2] ?? [];
    buttons.find((button) => button.style === "cancel")?.onPress?.();
    expect(remove).not.toHaveBeenCalled();

    buttons.find((button) => button.style === "destructive")?.onPress?.();
    expect(remove).toHaveBeenCalledWith("invoice");
  });
});

describe("useRouteDocument", () => {
  it("returns a document that belongs to the route animal", async () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: WILLOW.id, documentId: INVOICE.id });
    const { result } = await renderHook(() => useRouteDocument());

    expect(result.current.document).toEqual(INVOICE);
    expect(result.current.missing).toBe(false);
  });

  it("treats another animal's document as missing", async () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: WILLOW.id, documentId: OTHER.id });
    const { result } = await renderHook(() => useRouteDocument());

    expect(result.current.document).toBeUndefined();
    expect(result.current.missing).toBe(true);
  });

  it("is not missing when no document is requested", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: WILLOW.id });
    const { result } = await renderHook(() => useRouteDocument());

    expect(result.current.missing).toBe(false);
  });
});
