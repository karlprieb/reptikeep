import { createShedActivity, shedStore, type ShedActivity } from "@/state/shed";
import {
  commitActivity,
  optionalText,
  useDraft,
} from "@/utils/form-sheet-shared";

type ShedDraft = {
  occurredAt: Date;
  issues: boolean;
  notes: string;
};

export function useShedForm(animalId: string, activity?: ShedActivity) {
  const [draft, updateDraft] = useDraft<ShedDraft>(() => ({
    occurredAt: activity ? new Date(activity.occurredAt) : new Date(),
    issues: activity?.issues ?? false,
    notes: activity?.notes ?? "",
  }));

  const save = () =>
    commitActivity(
      shedStore,
      createShedActivity({
        animalId,
        occurredAt: draft.occurredAt.toISOString(),
        issues: draft.issues,
        notes: optionalText(draft.notes),
      }),
      activity,
    );

  return { draft, updateDraft, editing: Boolean(activity), save };
}
