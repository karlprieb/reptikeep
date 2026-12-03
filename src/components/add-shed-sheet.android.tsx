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
import { useShedForm } from "@/hooks/use-shed-form";
import { type ShedActivity } from "@/state/shed";

type AddShedSheetProps = {
  animalId: string;
  animalName: string;
  activity?: ShedActivity;
};

export function AddShedSheet({
  animalId,
  animalName,
  activity,
}: AddShedSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { draft, updateDraft, editing, save } = useShedForm(animalId, activity);
  const notesText = useNativeState(draft.notes);

  const iconSize = useActionIconSize();

  return (
    <FormScaffold
      topBar={{
        namespace: "shedForm",
        animalName,
        editing,
        saveDisabled: false,
        onSave: save,
      }}
    >
      <Section
        title={t("shedForm.timing")}
        footer={t("shedForm.timingHint", { animalName })}
      >
        <DateTimeField
          label={t("shedForm.when")}
          date={draft.occurredAt}
          onSelect={(value) => updateDraft({ occurredAt: value })}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={t("newReptile.save")}
          dismissLabel={t("newReptile.cancel")}
          maxDate={new Date()}
        />
      </Section>

      <Section
        title={t("shedForm.observation")}
        footer={t("shedForm.issuesHint")}
      >
        <SwitchRow
          label={t("shedForm.issues")}
          checked={draft.issues}
          onCheckedChange={(issues) => updateDraft({ issues })}
          theme={theme}
        />
      </Section>

      <Section title={t("shedForm.notes")}>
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
            <Text>{t("shedForm.notesPlaceholder")}</Text>
          </OutlinedTextField.Label>
        </OutlinedTextField>
      </Section>
    </FormScaffold>
  );
}
