import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { removeActivity } from "@/state/activity-stores";
import { documents$, documentsForActivity } from "@/state/document";
import { feedingStore } from "@/state/feeding";
import { useAnimalDefaults } from "@/state/logging-defaults";
import { medicalStore } from "@/state/medical";
import { weightStore } from "@/state/weight";
import { buildActivityDetail } from "@/utils/activity-detail";
import type { AnimalActivity } from "@/utils/animal-activity";
import { takenFeedings } from "@/utils/regurgitation";
import { confirmDeleteActivity } from "@/utils/confirm-delete-activity";
import { documentPreviewHref } from "@/utils/document-display";
import { formatAbsoluteDate, formatAbsoluteTime } from "@/utils/format-date";
import { joinA11y } from "@/utils/a11y";
import { relativeLine } from "@/utils/relative-date";

export function useActivityDetail(entry: AnimalActivity, animalName: string) {
  const { t } = useTranslation();
  const feedings = useValue(feedingStore.$);
  const weights = useValue(weightStore.$);
  const medical = useValue(medicalStore.$);
  const documents = useValue(documents$);

  const typeName = t(`activity.type.${entry.type}`);
  const animalId = entry.record.animalId;
  const { weightUnit } = useAnimalDefaults(animalId);

  const detail = buildActivityDetail(entry, t, {
    feedings,
    medical,
    weights,
    weightUnit,
  });
  const notes = entry.type === "poop" ? entry.record.note : entry.record.notes;
  const linkedDocuments =
    entry.type === "medical"
      ? documentsForActivity("medical", entry.id, documents)
      : [];
  const occurredDate = formatAbsoluteDate(entry.occurredAt);
  const recordedDate = formatAbsoluteDate(entry.record.createdAt);
  const occurredTime = formatAbsoluteTime(entry.occurredAt);
  const backdated = recordedDate !== occurredDate;

  const openEdit = () =>
    router.replace(`/animal/${animalId}/${entry.type}?activityId=${entry.id}`);

  const logRegurgitation =
    entry.type === "feed" &&
    !entry.record.refused &&
    !takenFeedings(medical).has(entry.id)
      ? () =>
          router.replace({
            pathname: "/animal/[id]/medical",
            params: {
              id: animalId,
              kind: "regurgitation",
              feedingId: entry.id,
            },
          })
      : undefined;

  const confirmDelete = () =>
    confirmDeleteActivity(
      t,
      typeName,
      () => {
        removeActivity(entry.type, entry.id);
        router.back();
      },
      entry.type === "medical",
    );

  return {
    animalId,
    typeName,
    detail,
    notes,
    linkedDocuments,
    occurredDate,
    occurredTime,
    subtitle: [occurredTime, relativeLine(entry.occurredAt, "ago", t)]
      .filter(Boolean)
      .join(" · "),
    footer: backdated
      ? t("activityDetail.recordedOn", { date: recordedDate })
      : t("activityDetail.loggedFor", { animalName }),
    headerA11yLabel: joinA11y([typeName, occurredDate, occurredTime]),
    openDocument: (documentId: string) =>
      router.push(documentPreviewHref(animalId, documentId)),
    openEdit,
    logRegurgitation,
    confirmDelete,
  };
}
