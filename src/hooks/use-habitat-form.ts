import { useTranslation } from "react-i18next";

import { type CareRoutine } from "@/state/care-schedule";
import {
  createHabitatActivity,
  habitatStore,
  type HabitatActivity,
} from "@/state/habitat";
import {
  commitActivity,
  optionalText,
  useDraft,
} from "@/utils/form-sheet-shared";

export type HabitatDraft = {
  occurredAt: Date;
  water: boolean;
  cleaning: boolean;
  notes: string;
};

export function initialHabitatDraft(
  routine?: CareRoutine,
  activity?: HabitatActivity,
): HabitatDraft {
  return {
    occurredAt: activity ? new Date(activity.occurredAt) : new Date(),
    water: activity?.water ?? (routine ? routine === "water" : true),
    cleaning: activity?.cleaning ?? routine === "cleaning",
    notes: activity?.notes ?? "",
  };
}

export function useHabitatForm(
  animalId: string,
  activity?: HabitatActivity,
  routine?: CareRoutine,
) {
  const { t } = useTranslation();
  const [draft, updateDraft] = useDraft(() =>
    initialHabitatDraft(routine, activity),
  );

  const upkeepFooter =
    draft.water || draft.cleaning
      ? t("habitatForm.upkeepHint")
      : t("habitatForm.noTaskHint");

  const save = () =>
    commitActivity(
      habitatStore,
      createHabitatActivity({
        animalId,
        occurredAt: draft.occurredAt.toISOString(),
        water: draft.water,
        cleaning: draft.cleaning,
        notes: optionalText(draft.notes),
      }),
      activity,
    );

  return { draft, updateDraft, editing: Boolean(activity), upkeepFooter, save };
}
