import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";

import { removeAnimal, type Animal } from "@/state/animal";

export function useAnimalScreenActions(id: string, animal: Animal | undefined) {
  const { t } = useTranslation();
  const pendingDelete = useRef(false);

  // Removing while the screen is still mounted would flash the not-found state during the pop.
  useEffect(
    () => () => {
      if (pendingDelete.current && id) removeAnimal(id);
    },
    [id],
  );

  const confirmDelete = () =>
    Alert.alert(
      t("animal.deleteTitle", { animalName: animal?.name }),
      t("animal.deleteMessage", { animalName: animal?.name }),
      [
        { text: t("animal.cancel"), style: "cancel" },
        {
          text: t("animal.deleteConfirm"),
          style: "destructive",
          onPress: () => {
            pendingDelete.current = true;
            router.back();
          },
        },
      ],
    );

  return {
    confirmDelete,
    openLabel: () => router.push(`/animal/${id}/label`),
    openDocuments: () => router.push(`/animal/${id}/documents`),
    openEdit: () => router.push(`/animal/${id}/edit`),
  };
}
