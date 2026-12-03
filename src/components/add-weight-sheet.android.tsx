import {
  OutlinedTextField,
  Text,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { useTranslation } from "react-i18next";

import {
  DateTimeField,
  LabeledRow,
  Section,
  SegmentedField,
  FormScaffold,
} from "@/components/form-sheet";
import { DATA_STYLE, fieldColors } from "@/constants/form-sheet-android";
import { useActionIconSize } from "@/utils/form-sheet-shared";
import { useTheme } from "@/hooks/use-theme";
import { useWeightForm } from "@/hooks/use-weight-form";
import { type WeightActivity } from "@/state/weight";
import { WEIGHT_UNITS } from "@/utils/weight-unit";

type AddWeightSheetProps = {
  animalId: string;
  animalName: string;
  activity?: WeightActivity;
};

export function AddWeightSheet({
  animalId,
  animalName,
  activity,
}: AddWeightSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const {
    draft,
    updateDraft,
    editing,
    canSave,
    invalid,
    previousText,
    changeText,
    changeColor,
    footer,
    weightPlaceholder,
    setUnit,
    save,
  } = useWeightForm(animalId, animalName, activity);
  const weightText = useNativeState(draft.weight);
  const notesText = useNativeState(draft.notes);

  const iconSize = useActionIconSize();

  return (
    <FormScaffold
      topBar={{
        namespace: "weightForm",
        animalName,
        editing,
        saveDisabled: !canSave,
        onSave: save,
      }}
    >
      <Section
        title={t("weightForm.weighIn")}
        footer={footer.text}
        footerColor={footer.color}
      >
        <OutlinedTextField
          value={weightText}
          onValueChange={(value) => updateDraft({ weight: value })}
          colors={fieldColors(theme)}
          keyboardOptions={{ keyboardType: "decimal" }}
          isError={invalid}
          autoFocus
          singleLine
          textStyle={DATA_STYLE}
          modifiers={[fillMaxWidth()]}
        >
          <OutlinedTextField.Label>
            <Text>{weightPlaceholder}</Text>
          </OutlinedTextField.Label>
        </OutlinedTextField>

        <SegmentedField
          value={draft.unit}
          options={WEIGHT_UNITS}
          labelFor={(unit) => t(`weightForm.unitShort.${unit}`)}
          onChange={(unit) => {
            weightText.set(setUnit(unit));
          }}
          theme={theme}
        />

        {previousText ? (
          <LabeledRow label={t("weightForm.previous")} theme={theme}>
            <Text style={DATA_STYLE} color={theme.textSecondary}>
              {previousText}
            </Text>
          </LabeledRow>
        ) : null}

        {changeText ? (
          <LabeledRow label={t("weightForm.change")} theme={theme}>
            <Text style={DATA_STYLE} color={changeColor}>
              {changeText}
            </Text>
          </LabeledRow>
        ) : null}
      </Section>

      <Section
        title={t("weightForm.timing")}
        footer={t("weightForm.timingHint", { animalName })}
      >
        <DateTimeField
          label={t("weightForm.when")}
          date={draft.occurredAt}
          onSelect={(value) => updateDraft({ occurredAt: value })}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={t("newReptile.save")}
          dismissLabel={t("newReptile.cancel")}
          maxDate={new Date()}
        />
      </Section>

      <Section title={t("weightForm.notes")}>
        <OutlinedTextField
          value={notesText}
          onValueChange={(value) => updateDraft({ notes: value })}
          colors={fieldColors(theme)}
          keyboardOptions={{ capitalization: "sentences" }}
          singleLine={false}
          minLines={3}
          maxLines={4}
          modifiers={[fillMaxWidth()]}
        >
          <OutlinedTextField.Label>
            <Text>{t("weightForm.notesPlaceholder")}</Text>
          </OutlinedTextField.Label>
        </OutlinedTextField>
      </Section>
    </FormScaffold>
  );
}
