import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { useTheme } from "@/hooks/use-theme";
import { removeActivity } from "@/state/activity-stores";
import type { AnimalActivity } from "@/utils/animal-activity";
import { confirmDeleteActivity } from "@/utils/confirm-delete-activity";
import { describeActivity, describeChange } from "@/utils/describe-activity";
import { formatAbsoluteDate } from "@/utils/format-date";
import { joinA11y } from "@/utils/a11y";
import type { WeightUnit } from "@/utils/weight-unit";

export function useActivityRow(
  entry: AnimalActivity,
  previous: AnimalActivity | undefined,
  unit: WeightUnit,
) {
  const { t } = useTranslation();
  const theme = useTheme();
  const typeName = t(`activity.type.${entry.type}`);
  const date = formatAbsoluteDate(entry.occurredAt);
  const { detail, flagged } = describeActivity(entry, t, unit);
  const change = describeChange(entry, previous, theme, t, unit);
  const animalId = entry.record.animalId;

  return {
    typeName,
    date,
    detail,
    flagged,
    change,
    a11yLabel: joinA11y([typeName, date, detail, change?.spoken]),
    a11yHint: t("timeline.openHint"),
    editLabel: t("common.edit"),
    deleteLabel: t("common.delete"),
    openDetail: () =>
      router.push(
        `/animal/${animalId}/activity?type=${entry.type}&activityId=${entry.id}`,
      ),
    openEdit: () =>
      router.push(`/animal/${animalId}/${entry.type}?activityId=${entry.id}`),
    confirmDelete: () =>
      confirmDeleteActivity(
        t,
        typeName,
        () => removeActivity(entry.type, entry.id),
        entry.type === "medical",
      ),
  };
}
