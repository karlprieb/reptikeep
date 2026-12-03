import {
  OutlinedTextField,
  Text,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { useTranslation } from "react-i18next";

import {
  DateTimeField,
  Section,
  SwitchRow,
  FormScaffold,
} from "@/components/form-sheet";
import { fieldColors } from "@/constants/form-sheet-android";
import { useActionIconSize } from "@/utils/form-sheet-shared";
import { useTheme } from "@/hooks/use-theme";
import { type CareRoutine } from "@/state/care-schedule";
import { useHabitatForm } from "@/hooks/use-habitat-form";
import { type HabitatActivity } from "@/state/habitat";

type AddHabitatSheetProps = {
  animalId: string;
  animalName: string;
  activity?: HabitatActivity;
  routine?: CareRoutine;
};

export function AddHabitatSheet({
  animalId,
  animalName,
  activity,
  routine,
}: AddHabitatSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { draft, updateDraft, editing, upkeepFooter, save } = useHabitatForm(
    animalId,
    activity,
    routine,
  );
  const notesText = useNativeState(draft.notes);

  const iconSize = useActionIconSize();

  return (
    <FormScaffold
      topBar={{
        namespace: "habitatForm",
        animalName,
        editing,
        saveDisabled: false,
        onSave: save,
      }}
    >
      <Section
        title={t("habitatForm.timing")}
        footer={t("habitatForm.timingHint", { animalName })}
      >
        <DateTimeField
          label={t("habitatForm.when")}
          date={draft.occurredAt}
          onSelect={(value) => updateDraft({ occurredAt: value })}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={t("newReptile.save")}
          dismissLabel={t("newReptile.cancel")}
          maxDate={new Date()}
        />
      </Section>

      <Section title={t("habitatForm.upkeep")} footer={upkeepFooter}>
        <SwitchRow
          label={t("habitatForm.water")}
          checked={draft.water}
          onCheckedChange={(water) => updateDraft({ water })}
          theme={theme}
          hint={t("a11y.habitatForm.water")}
        />
        <SwitchRow
          label={t("habitatForm.cleaning")}
          checked={draft.cleaning}
          onCheckedChange={(cleaning) => updateDraft({ cleaning })}
          theme={theme}
          hint={t("a11y.habitatForm.cleaning")}
        />
      </Section>

      <Section title={t("habitatForm.notes")}>
        <OutlinedTextField
          value={notesText}
          onValueChange={(notes) => updateDraft({ notes })}
          colors={fieldColors(theme)}
          keyboardOptions={{ capitalization: "sentences" }}
          singleLine={false}
          minLines={3}
          maxLines={4}
          modifiers={[fillMaxWidth()]}
        >
          <OutlinedTextField.Label>
            <Text>{t("habitatForm.notesPlaceholder")}</Text>
          </OutlinedTextField.Label>
        </OutlinedTextField>
      </Section>
    </FormScaffold>
  );
}
