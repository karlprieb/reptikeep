import { useTranslation } from "react-i18next";

import { useFoodTypeSuggestions } from "@/hooks/use-food-type-suggestions";
import { useTheme } from "@/hooks/use-theme";
import {
  createFeedingActivity,
  feedingStore,
  type FeedingActivity,
} from "@/state/feeding";
import { animalDefaults, type FeedingMeasure } from "@/state/logging-defaults";
import {
  commitActivity,
  optionalText,
  useDraft,
} from "@/utils/form-sheet-shared";
import {
  convertWeightFieldOnUnitChange,
  gramsToField,
  type WeightUnit,
  weightFieldToGrams,
} from "@/utils/weight-unit";

type FeedingDraft = {
  occurredAt: Date;
  foodType: string;
  measure: FeedingMeasure;
  amount: string;
  weight: string;
  weightUnit: WeightUnit;
  frozen: boolean;
  refused: boolean;
  notes: string;
};

function createInitialDraft(
  animalId: string,
  activity: FeedingActivity | undefined,
): FeedingDraft {
  const defaults = animalDefaults(animalId);
  return {
    occurredAt: activity ? new Date(activity.occurredAt) : new Date(),
    foodType: activity?.foodType ?? "",
    measure: activity
      ? activity.weight != null
        ? "weight"
        : "amount"
      : defaults.mealMeasure,
    amount: activity?.amount ?? "",
    weight: gramsToField(activity?.weight, defaults.weightUnit),
    weightUnit: defaults.weightUnit,
    frozen: activity?.frozen ?? defaults.frozen,
    refused: activity?.refused ?? false,
    notes: activity?.notes ?? "",
  };
}

type FoodTypeField = {
  text: { set: (value: string) => void };
  selection: { set: (value: { start: number; end: number }) => void };
};

export function useFeedingForm({
  animalId,
  activity,
  foodTypeField,
}: {
  animalId: string;
  activity?: FeedingActivity;
  foodTypeField: FoodTypeField;
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [draft, updateDraft] = useDraft(() =>
    createInitialDraft(animalId, activity),
  );
  const foodSuggestions = useFoodTypeSuggestions({
    animalId,
    text: foodTypeField.text,
    selection: foodTypeField.selection,
    query: draft.foodType,
    onSelect: (value) => updateDraft({ foodType: value }),
  });

  const parsedWeight = weightFieldToGrams(
    draft.weight,
    draft.weightUnit,
    activity?.weight,
  );
  const invalidWeight =
    draft.measure === "weight" &&
    draft.weight.trim().length > 0 &&
    parsedWeight === undefined;

  const mealFooter: { text: string; color?: string } = invalidWeight
    ? { text: t("feedingForm.invalidWeight"), color: theme.danger }
    : {
        text: t(
          draft.measure === "amount"
            ? "feedingForm.amountHint"
            : "feedingForm.weightHint",
        ),
      };

  const changeWeightUnit = (weightUnit: WeightUnit): string => {
    const weight = convertWeightFieldOnUnitChange(
      draft.weight,
      draft.weightUnit,
      weightUnit,
      activity?.weight,
    );
    updateDraft({ weight, weightUnit });
    return weight;
  };

  const save = () => {
    if (invalidWeight) return;
    commitActivity(
      feedingStore,
      createFeedingActivity({
        animalId,
        occurredAt: draft.occurredAt.toISOString(),
        foodType: optionalText(draft.foodType),
        amount:
          draft.measure === "amount" ? optionalText(draft.amount) : undefined,
        weight: draft.measure === "weight" ? parsedWeight : undefined,
        notes: optionalText(draft.notes),
        frozen: draft.frozen,
        refused: draft.refused,
      }),
      activity,
    );
  };

  return {
    draft,
    updateDraft,
    editing: Boolean(activity),
    foodSuggestions,
    invalidWeight,
    mealFooter,
    changeWeightUnit,
    save,
  };
}
