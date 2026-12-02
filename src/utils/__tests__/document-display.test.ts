import i18n from "@/i18n";
import type { AnimalDocument } from "@/state/document";
import {
  documentA11yLabel,
  documentMeta,
  documentEditHref,
  documentPreviewHref,
} from "@/utils/document-display";
import { formatAbsoluteDate } from "@/utils/format-date";
import { formatFileSize } from "@/utils/format-number";

function makeDocument(overrides: Partial<AnimalDocument> = {}): AnimalDocument {
  return {
    id: "doc-1",
    animalId: "animal-1",
    createdAt: "2026-03-01T00:00:00.000Z",
    title: "CITES permit",
    kind: "permit",
    file: "doc-1.pdf",
    extension: "pdf",
    size: 2048,
    ...overrides,
  };
}

describe("documentMeta", () => {
  it("joins the issued date and file size", () => {
    const issuedDate = "2026-02-14T00:00:00.000Z";
    expect(documentMeta(makeDocument({ issuedDate }))).toBe(
      `${formatAbsoluteDate(issuedDate)} · ${formatFileSize(2048)}`,
    );
  });

  it("shows only the file size without an issued date", () => {
    expect(documentMeta(makeDocument())).toBe(formatFileSize(2048));
  });
});

describe("documentA11yLabel", () => {
  it("reads the title, kind and meta", () => {
    expect(documentA11yLabel(i18n.t, makeDocument())).toBe(
      `CITES permit, Permit or licence, ${formatFileSize(2048)}`,
    );
  });
});

describe("documentPreviewHref", () => {
  it("routes to the preview for the document", () => {
    expect(documentPreviewHref("animal-1", "doc-1")).toBe(
      "/animal/animal-1/document-preview?documentId=doc-1",
    );
  });
});

describe("documentEditHref", () => {
  it("routes to the edit form for the document", () => {
    expect(documentEditHref("animal-1", "doc-1")).toBe(
      "/animal/animal-1/document?documentId=doc-1",
    );
  });
});
