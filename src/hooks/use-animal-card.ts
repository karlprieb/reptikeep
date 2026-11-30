import { useTranslation } from "react-i18next";

import type { AnimalCardProps } from "@/components/animal-card.types";
import type { Theme } from "@/constants/theme";
import {
  animalMonogram,
  buildAnimalCardModel,
} from "@/utils/animal-card-model";
import { SEX_SYMBOLS } from "@/utils/animal-card-status";
import { useAnimalPhotoUri } from "@/utils/animal-photo-storage";

const ON_PHOTO_TEXT = "#FFFFFF";
const ON_PHOTO_TEXT_SECONDARY = "rgba(255, 255, 255, 0.82)";

export function useAnimalCard(
  {
    animal,
    lastFedAt,
    waterSchedule,
    lastWaterChangeAt,
    cleaningSchedule,
    lastCleanAt,
  }: Omit<AnimalCardProps, "width" | "height" | "theme" | "onPress">,
  theme: Theme,
) {
  const { t } = useTranslation();
  const photoUri = useAnimalPhotoUri(animal.photo ?? "");
  const isPlaceholder = !animal.photo;
  const subtitleColor = isPlaceholder
    ? theme.textSecondary
    : ON_PHOTO_TEXT_SECONDARY;

  const { feeding, overdueTasks, label } = buildAnimalCardModel(t, {
    animal,
    lastFedAt,
    waterSchedule,
    lastWaterChangeAt,
    cleaningSchedule,
    lastCleanAt,
  });

  return {
    photoUri,
    isPlaceholder,
    monogram: animalMonogram(animal.name),
    symbol: SEX_SYMBOLS[animal.sex],
    label,
    hint: t("a11y.animalCard.hint", { animalName: animal.name }),
    titleColor: isPlaceholder ? theme.text : ON_PHOTO_TEXT,
    subtitleColor,
    feeding,
    feedingColor: feeding.overdue ? theme.danger : subtitleColor,
    overdueTasks,
  };
}
