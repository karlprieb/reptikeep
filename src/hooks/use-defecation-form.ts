import {
  createDefecationActivity,
  defecationStore,
  type DefecationActivity,
  type DefecationType,
} from "@/state/defecation";
import { animalDefaults } from "@/state/logging-defaults";
import {
  commitActivity,
  optionalText,
  useDraft,
} from "@/utils/form-sheet-shared";

type DefecationDraft = {
  occurredAt: Date;
  type: DefecationType;
  issues: boolean;
  note: string;
};

export function useDefecationForm(
  animalId: string,
  activity?: DefecationActivity,
) {
  const [draft, updateDraft] = useDraft<DefecationDraft>(() => ({
    occurredAt: activity ? new Date(activity.occurredAt) : new Date(),
    type: activity?.type ?? animalDefaults(animalId).poopType,
    issues: activity?.issues ?? false,
    note: activity?.note ?? "",
  }));

  const save = () =>
    commitActivity(
      defecationStore,
      createDefecationActivity({
        animalId,
        occurredAt: draft.occurredAt.toISOString(),
        type: draft.type,
        issues: draft.issues,
        note: optionalText(draft.note),
      }),
      activity,
    );

  return { draft, updateDraft, editing: Boolean(activity), save };
}
