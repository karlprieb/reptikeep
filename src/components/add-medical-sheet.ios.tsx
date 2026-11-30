import { Host } from "@expo/ui";
import {
  Button,
  DatePicker,
  Form,
  Picker,
  Section,
  Text,
  TextField,
  useNativeState,
} from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  datePickerStyle,
  foregroundStyle,
  lineLimit,
  pickerStyle,
  tag,
  textInputAutocapitalization,
} from "@expo/ui/swift-ui/modifiers";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import {
  FormSectionFooter,
  FormSectionHeader,
  FormSheetChrome,
  useFormModifiers,
} from "@/components/form-sheet";
import { formSheetStyles as styles } from "@/constants/form-sheet-ios";
import { REGURGITATION_WINDOW_DAYS } from "@/utils/regurgitation";
import { type MedicalActivity, type MedicalKind } from "@/state/medical";
import { useMedicalForm } from "@/hooks/use-medical-form";
import { useTheme } from "@/hooks/use-theme";

type AddMedicalSheetProps = {
  animalId: string;
  animalName: string;
  activity?: MedicalActivity;
  kind?: MedicalKind;
  feedingId?: string;
};

export function AddMedicalSheet({
  animalId,
  animalName,
  activity,
  kind = "general",
  feedingId,
}: AddMedicalSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const modifiers = useFormModifiers();
  const {
    draft,
    updateDraft,
    editing,
    feeding,
    documents,
    error,
    canSave,
    handlePickFiles,
    handleSave,
  } = useMedicalForm({ animalId, activity, kind, feedingId });
  const summaryText = useNativeState(draft.summary);
  const notesText = useNativeState(draft.notes);

  return (
    <>
      <FormSheetChrome
        namespace="medicalForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={!canSave}
        onSave={handleSave}
      />
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <Host
          style={styles.host}
          useViewportSizeMeasurement
          seedColor={theme.primary}
        >
          <Form modifiers={modifiers.form}>
            <Section
              header={
                <FormSectionHeader>{t("medicalForm.timing")}</FormSectionHeader>
              }
              footer={
                <FormSectionFooter>
                  {t("medicalForm.timingHint", { animalName })}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <DatePicker
                title={t("medicalForm.when")}
                selection={draft.occurredAt}
                range={{ end: new Date() }}
                displayedComponents={["date", "hourAndMinute"]}
                onDateChange={(occurredAt) => updateDraft({ occurredAt })}
                modifiers={[datePickerStyle("compact")]}
              />
            </Section>
            {kind === "regurgitation" ? (
              <Section
                header={
                  <FormSectionHeader>
                    {t("medicalForm.feeding")}
                  </FormSectionHeader>
                }
                footer={
                  <FormSectionFooter>
                    {t("medicalForm.feedingHint", {
                      days: REGURGITATION_WINDOW_DAYS,
                    })}
                  </FormSectionFooter>
                }
                modifiers={modifiers.row}
              >
                <Picker
                  label={t("medicalForm.feedingLabel")}
                  selection={feeding.selected}
                  onSelectionChange={(value) =>
                    feeding.setSelected(value as string)
                  }
                  modifiers={[
                    pickerStyle("menu"),
                    accessibilityLabel(t("medicalForm.feedingLabel")),
                  ]}
                >
                  {feeding.choices.map((choice) => (
                    <Text key={choice.value} modifiers={[tag(choice.value)]}>
                      {choice.label}
                    </Text>
                  ))}
                </Picker>
              </Section>
            ) : null}
            <Section
              header={
                <FormSectionHeader>
                  {t("medicalForm.summary")}
                </FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={summaryText}
                placeholder={t("medicalForm.summaryPlaceholder")}
                onTextChange={(summary) => updateDraft({ summary })}
                modifiers={[
                  accessibilityLabel(t("medicalForm.summary")),
                  textInputAutocapitalization("sentences"),
                ]}
              />
            </Section>
            <Section
              header={
                <FormSectionHeader>{t("medicalForm.notes")}</FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={notesText}
                placeholder={t("medicalForm.notesPlaceholder")}
                axis="vertical"
                onTextChange={(notes) => updateDraft({ notes })}
                modifiers={[
                  accessibilityLabel(t("medicalForm.notes")),
                  lineLimit(4, { reservesSpace: true }),
                  textInputAutocapitalization("sentences"),
                ]}
              />
            </Section>
            <Section
              header={
                <FormSectionHeader>
                  {t("medicalForm.documents")}
                </FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              {documents.map((document) => (
                <Button
                  key={document.key}
                  onPress={document.onRemove}
                  modifiers={[accessibilityLabel(document.removeLabel)]}
                >
                  <Text>{document.title}</Text>
                  <Text modifiers={[foregroundStyle(theme.danger)]}>
                    {t("medicalForm.removeDocument")}
                  </Text>
                </Button>
              ))}
              {error ? (
                <Text modifiers={[foregroundStyle(theme.danger)]}>{error}</Text>
              ) : null}
              <Button
                onPress={handlePickFiles}
                modifiers={[accessibilityLabel(t("medicalForm.addDocument"))]}
              >
                <Text>{t("medicalForm.addDocument")}</Text>
              </Button>
            </Section>
          </Form>
        </Host>
      </View>
    </>
  );
}
