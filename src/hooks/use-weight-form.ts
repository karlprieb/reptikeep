import { useValue } from "@legendapp/state/react";
import { useTranslation } from "react-i18next";

import { useTheme } from "@/hooks/use-theme";
import { animalDefaults } from "@/state/logging-defaults";
import {
  createWeightActivity,
  weightStore,
  type WeightActivity,
} from "@/state/weight";
import { formatAbsoluteDate } from "@/utils/format-date";
import {
  formatSignedPercent,
  formatWeight,
  formatWeightDelta,
} from "@/utils/format-number";
import {
  commitActivity,
  optionalText,
  useDraft,
} from "@/utils/form-sheet-shared";
import { previousRecord, weightChange } from "@/utils/weight-change";
import {
  convertWeightFieldOnUnitChange,
  gramsToField,
  type WeightUnit,
  weightFieldToGrams,
} from "@/utils/weight-unit";

export const MIN_WEIGHT_GRAMS = 1;

type WeightDraft = {
  occurredAt: Date;
  weight: string;
  unit: WeightUnit;
  notes: string;
};

export function useWeightForm(
  animalId: string,
  animalName: string,
  activity?: WeightActivity,
) {
  const theme = useTheme();
  const { t } = useTranslation();
  const weights = useValue(weightStore.$);
  const [draft, updateDraft] = useDraft<WeightDraft>(() => {
    const { weightUnit } = animalDefaults(animalId);
    return {
      occurredAt: activity ? new Date(activity.occurredAt) : new Date(),
      weight: gramsToField(activity?.weight, weightUnit),
      unit: weightUnit,
      notes: activity?.notes ?? "",
    };
  });

  const grams = weightFieldToGrams(draft.weight, draft.unit, activity?.weight);
  const canSave = grams !== undefined && grams >= MIN_WEIGHT_GRAMS;
  const invalid = draft.weight.trim().length > 0 && !canSave;

  const previous = previousRecord(
    animalId,
    weights,
    draft.occurredAt.toISOString(),
    activity?.id,
  );
  const change =
    previous && canSave ? weightChange(previous.weight, grams) : undefined;

  const previousText = previous
    ? `${formatWeight(previous.weight, draft.unit)} · ${formatAbsoluteDate(previous.occurredAt)}`
    : undefined;
  const changeText = change
    ? `${formatWeightDelta(change.deltaGrams, draft.unit)} (${formatSignedPercent(change.percent)})`
    : undefined;
  const changeColor = change?.implausible ? theme.warning : theme.text;

  const footer: { text: string; color?: string } = invalid
    ? { text: t("weightForm.invalidWeight"), color: theme.danger }
    : change?.implausible
      ? { text: t("weightForm.implausible"), color: theme.warning }
      : {
          text: t(previous ? "weightForm.hint" : "weightForm.firstHint", {
            animalName,
          }),
        };

  const weightPlaceholder = t("weightForm.weightPlaceholder", {
    unit: t(`weightForm.unitShort.${draft.unit}`),
  });

  const setUnit = (unit: WeightUnit): string => {
    const weight = convertWeightFieldOnUnitChange(
      draft.weight,
      draft.unit,
      unit,
      activity?.weight,
    );
    updateDraft({ weight, unit });
    return weight;
  };

  const save = () => {
    if (!canSave) return;
    commitActivity(
      weightStore,
      createWeightActivity({
        animalId,
        occurredAt: draft.occurredAt.toISOString(),
        weight: grams,
        notes: optionalText(draft.notes),
      }),
      activity,
    );
  };

  return {
    draft,
    updateDraft,
    editing: Boolean(activity),
    canSave,
    invalid,
    previousText,
    changeText,
    changeColor,
    footer,
    weightPlaceholder,
    setUnit,
    save,
  };
}
