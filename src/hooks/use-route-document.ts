import { useValue } from "@legendapp/state/react";
import { useLocalSearchParams } from "expo-router";

import { useAnimalRoute } from "@/components/animal-route";
import { documents$ } from "@/state/document";

export function useRouteDocument() {
  const { animal } = useAnimalRoute();
  const { documentId } = useLocalSearchParams<{ documentId?: string }>();
  const candidate = useValue(() =>
    documentId ? documents$[documentId].get() : undefined,
  );
  const document =
    candidate && candidate.animalId === animal?.id ? candidate : undefined;

  return {
    animal,
    document,
    documentId,
    missing: Boolean(documentId) && !document,
  };
}
