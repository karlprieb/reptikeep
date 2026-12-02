import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";

import { useAnimalRoute } from "@/components/animal-route";
import {
  DOCUMENT_KINDS,
  documents$,
  documentsForAnimal,
  removeDocument,
  type AnimalDocument,
} from "@/state/document";
import { documentPreviewHref } from "@/utils/document-display";

export function useAnimalDocuments() {
  const { t } = useTranslation();
  const { id, animal } = useAnimalRoute();
  const documents = useValue(documents$);

  const animalDocuments = documentsForAnimal(id, documents);
  const sections = DOCUMENT_KINDS.map((kind) => ({
    kind,
    title: t(`documents.kind.${kind}`),
    items: animalDocuments.filter((document) => document.kind === kind),
  })).filter((section) => section.items.length > 0);

  return {
    id,
    animal,
    sections,
    isEmpty: animalDocuments.length === 0,
    openAdd: () => router.push(`/animal/${id}/document`),
    openPreview: (document: AnimalDocument) =>
      router.push(documentPreviewHref(document.animalId, document.id)),
    openEdit: (document: AnimalDocument) =>
      router.push(
        `/animal/${document.animalId}/document?documentId=${document.id}`,
      ),
    confirmDelete: (document: AnimalDocument) =>
      Alert.alert(
        t("documents.deleteTitle", { title: document.title }),
        t("documents.deleteMessage"),
        [
          { text: t("documents.cancel"), style: "cancel" },
          {
            text: t("documents.deleteConfirm"),
            style: "destructive",
            onPress: () => removeDocument(document.id),
          },
        ],
      ),
  };
}
