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
  accessibilityHint,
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
  const modifiers = useFormModifiers();
  const { draft, updateDraft, editing, upkeepFooter, save } = useHabitatForm(
    animalId,
    activity,
    routine,
  );
  const notesText = useNativeState(activity?.notes ?? "");

  return (
    <>
      <FormSheetChrome
        namespace="habitatForm"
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
                <FormSectionHeader>{t("habitatForm.timing")}</FormSectionHeader>
              }
              footer={
                <FormSectionFooter>
                  {t("habitatForm.timingHint", { animalName })}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <DatePicker
                title={t("habitatForm.when")}
                selection={draft.occurredAt}
                range={{ end: new Date() }}
                displayedComponents={["date", "hourAndMinute"]}
                onDateChange={(value) => updateDraft({ occurredAt: value })}
                modifiers={[datePickerStyle("compact")]}
              />
            </Section>

            <Section
              header={
                <FormSectionHeader>{t("habitatForm.upkeep")}</FormSectionHeader>
              }
              footer={<FormSectionFooter>{upkeepFooter}</FormSectionFooter>}
              modifiers={modifiers.row}
            >
              <Toggle
                label={t("habitatForm.water")}
                isOn={draft.water}
                onIsOnChange={(water) => updateDraft({ water })}
                modifiers={[accessibilityHint(t("a11y.habitatForm.water"))]}
              />
              <Toggle
                label={t("habitatForm.cleaning")}
                isOn={draft.cleaning}
                onIsOnChange={(cleaning) => updateDraft({ cleaning })}
                modifiers={[accessibilityHint(t("a11y.habitatForm.cleaning"))]}
              />
            </Section>

            <Section
              header={
                <FormSectionHeader>{t("habitatForm.notes")}</FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={notesText}
                placeholder={t("habitatForm.notesPlaceholder")}
                axis="vertical"
                onTextChange={(notes) => updateDraft({ notes })}
                modifiers={[
                  accessibilityLabel(t("habitatForm.notes")),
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
