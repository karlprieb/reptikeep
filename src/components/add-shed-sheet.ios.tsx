import { Host } from "@expo/ui";
import {
  DatePicker,
  Form,
  Section,
  TextField,
  Toggle,
  useNativeState,
} from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  datePickerStyle,
  lineLimit,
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
  const modifiers = useFormModifiers();
  const { draft, updateDraft, editing, save } = useShedForm(animalId, activity);
  const notesText = useNativeState(activity?.notes ?? "");

  return (
    <>
      <FormSheetChrome
        namespace="shedForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={false}
        onSave={save}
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
                <FormSectionHeader>{t("shedForm.timing")}</FormSectionHeader>
              }
              footer={
                <FormSectionFooter>
                  {t("shedForm.timingHint", { animalName })}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <DatePicker
                title={t("shedForm.when")}
                selection={draft.occurredAt}
                range={{ end: new Date() }}
                displayedComponents={["date", "hourAndMinute"]}
                onDateChange={(value) => updateDraft({ occurredAt: value })}
                modifiers={[datePickerStyle("compact")]}
              />
            </Section>

            <Section
              header={
                <FormSectionHeader>
                  {t("shedForm.observation")}
                </FormSectionHeader>
              }
              footer={
                <FormSectionFooter>
                  {t("shedForm.issuesHint")}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <Toggle
                label={t("shedForm.issues")}
                isOn={draft.issues}
                onIsOnChange={(issues) => updateDraft({ issues })}
              />
            </Section>

            <Section
              header={
                <FormSectionHeader>{t("shedForm.notes")}</FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={notesText}
                placeholder={t("shedForm.notesPlaceholder")}
                axis="vertical"
                onTextChange={(notes) => updateDraft({ notes })}
                modifiers={[
                  accessibilityLabel(t("shedForm.notes")),
                  lineLimit(4, { reservesSpace: true }),
                  textInputAutocapitalization("sentences"),
                ]}
              />
            </Section>
          </Form>
        </Host>
      </View>
    </>
  );
}
