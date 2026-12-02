import type { TFunction } from "i18next";

import type { AnimalDocument } from "@/state/document";
import { formatAbsoluteDate } from "@/utils/format-date";
import { joinA11y } from "@/utils/a11y";
import { formatFileSize } from "@/utils/format-number";

export const FILE_WELL_HEIGHT = 140;

export function documentMeta(document: AnimalDocument): string {
  return [
    document.issuedDate ? formatAbsoluteDate(document.issuedDate) : null,
    formatFileSize(document.size),
  ]
    .filter((part): part is string => Boolean(part))
    .join(" · ");
}

export function documentA11yLabel(
  t: TFunction,
  document: AnimalDocument,
): string {
  return joinA11y([
    document.title,
    t(`documents.kind.${document.kind}`),
    documentMeta(document),
  ]);
}

export function documentPreviewHref(animalId: string, documentId: string) {
  return `/animal/${animalId}/document-preview?documentId=${documentId}` as const;
}

export function documentEditHref(animalId: string, documentId: string) {
  return `/animal/${animalId}/document?documentId=${documentId}` as const;
}
