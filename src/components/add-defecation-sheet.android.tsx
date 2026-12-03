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
  SegmentedField,
  SwitchRow,
  FormScaffold,
} from "@/components/form-sheet";
import { fieldColors } from "@/constants/form-sheet-android";
import { useActionIconSize } from "@/utils/form-sheet-shared";
import { useTheme } from "@/hooks/use-theme";
import { useDefecationForm } from "@/hooks/use-defecation-form";
import { DEFECATION_TYPES, type DefecationActivity } from "@/state/defecation";

type AddDefecationSheetProps = {
  animalId: string;
  animalName: string;
  activity?: DefecationActivity;
};

export function AddDefecationSheet({
  animalId,
  animalName,
  activity,
}: AddDefecationSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { draft, updateDraft, editing, save } = useDefecationForm(
    animalId,
    activity,
  );
  const noteText = useNativeState(draft.note);

  const iconSize = useActionIconSize();

  return (
    <FormScaffold
      topBar={{
        namespace: "defecationForm",
        animalName,
        editing,
        saveDisabled: false,
        onSave: save,
      }}
    >
      <Section
        title={t("defecationForm.observation")}
        footer={t("defecationForm.typeHint")}
      >
        <SegmentedField
          value={draft.type}
          options={DEFECATION_TYPES}
          labelFor={(type) => t(`timeline.poop.${type}`)}
          onChange={(type) => updateDraft({ type })}
          theme={theme}
        />
        <SwitchRow
          label={t("defecationForm.issues")}
          checked={draft.issues}
          onCheckedChange={(issues) => updateDraft({ issues })}
          theme={theme}
        />
      </Section>

      <Section
        title={t("defecationForm.timing")}
        footer={t("defecationForm.timingHint", { animalName })}
      >
        <DateTimeField
          label={t("defecationForm.when")}
          date={draft.occurredAt}
          onSelect={(value) => updateDraft({ occurredAt: value })}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={t("newReptile.save")}
          dismissLabel={t("newReptile.cancel")}
          maxDate={new Date()}
        />
      </Section>

      <Section title={t("defecationForm.notes")}>
        <OutlinedTextField
          value={noteText}
          onValueChange={(note) => updateDraft({ note })}
          colors={fieldColors(theme)}
          keyboardOptions={{ capitalization: "sentences" }}
          singleLine={false}
          minLines={3}
          maxLines={4}
          modifiers={[fillMaxWidth()]}
        >
          <OutlinedTextField.Label>
            <Text>{t("defecationForm.notesPlaceholder")}</Text>
          </OutlinedTextField.Label>
        </OutlinedTextField>
      </Section>
    </FormScaffold>
  );
}
