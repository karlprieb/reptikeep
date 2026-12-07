import type { TFunction } from "i18next";

import type { Animal } from "@/state/animal";
import type { CareSchedule } from "@/state/care-schedule";
import { overdueRoutines, SEX_SYMBOLS } from "@/utils/animal-card-status";
import { feedingStatus, type FeedingStatus } from "@/utils/feeding-status";
import { joinA11y } from "@/utils/a11y";

export function animalMonogram(name: string): string {
  return name.trim().slice(0, 1).toLocaleUpperCase();
}

export function animalSexLabel(t: TFunction, sex: Animal["sex"]) {
  return sex === "unknown" ? null : t(`sex.${sex}`);
}

function feedingA11yLine(
  t: TFunction,
  feeding: FeedingStatus,
  lastFedAt?: string,
): string {
  return lastFedAt && !feeding.overdue
    ? `${t("detail.lastFed")} ${feeding.line}`
    : feeding.line;
}

export type OverdueTaskId = "feed" | "water" | "cleaning";

export type AnimalCardModelInput = {
  animal: Animal;
  lastFedAt?: string;
  waterSchedule?: CareSchedule;
  lastWaterChangeAt?: string;
  cleaningSchedule?: CareSchedule;
  lastCleanAt?: string;
};

export function buildAnimalCardModel(
  t: TFunction,
  {
    animal,
    lastFedAt,
    waterSchedule,
    lastWaterChangeAt,
    cleaningSchedule,
    lastCleanAt,
  }: AnimalCardModelInput,
) {
  const sex = animalSexLabel(t, animal.sex);
  const feeding = feedingStatus(
    t,
    lastFedAt,
    animal.feedingSchedule,
    animal.createdAt,
  );
  const { water, cleaning } = overdueRoutines({
    feedingSchedule: animal.feedingSchedule,
    lastFedAt: lastFedAt ?? animal.createdAt,
    waterSchedule,
    lastWaterChangeAt,
    cleaningSchedule,
    lastCleanAt,
  });

  const overdueTasks: { id: OverdueTaskId; label: string }[] = [];
  if (feeding.overdue) overdueTasks.push({ id: "feed", label: feeding.line });
  if (water) overdueTasks.push({ id: "water", label: t("water.overdue") });
  if (cleaning) {
    overdueTasks.push({ id: "cleaning", label: t("cleaning.overdue") });
  }

  const status =
    overdueTasks.length > 0
      ? overdueTasks.map((task) => task.label)
      : [feedingA11yLine(t, feeding, lastFedAt)];
  const label = joinA11y([
    animal.name,
    animal.commonName,
    animal.scientificName,
    sex,
    ...status,
  ]);

  return { feeding, overdueTasks, label };
}

export function buildAnimalRowModel(
  t: TFunction,
  animal: Animal,
  lastFedAt?: string,
) {
  const feeding = feedingStatus(
    t,
    lastFedAt,
    animal.feedingSchedule,
    animal.createdAt,
  );

  return {
    feeding,
    symbol: SEX_SYMBOLS[animal.sex],
    monogram: animalMonogram(animal.name),
    label: joinA11y([
      animal.name,
      animal.commonName,
      animal.scientificName,
      animalSexLabel(t, animal.sex),
      feedingA11yLine(t, feeding, lastFedAt),
    ]),
    hint: t("a11y.animalCard.hint", { animalName: animal.name }),
    href: `/animal/${animal.id}` as const,
  };
}
