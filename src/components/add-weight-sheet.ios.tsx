import { Host } from "@expo/ui";
import {
  DatePicker,
  Form,
  LabeledContent,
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
  keyboardType,
  lineLimit,
  minimumScaleFactor,
  pickerStyle,
  tag,
  textInputAutocapitalization,
} from "@expo/ui/swift-ui/modifiers";
import { View } from "react-native";
import { useTranslation } from "react-i18next";

import {
  FormSectionFooter,
  FormSectionHeader,
  FormSheetChrome,
  useFormModifiers,
} from "@/components/form-sheet";
import { formSheetStyles as styles } from "@/constants/form-sheet-ios";
import { typeFont } from "@/constants/type-font";
import { useTheme } from "@/hooks/use-theme";
import { useWeightForm } from "@/hooks/use-weight-form";
import { type WeightActivity } from "@/state/weight";
import { WEIGHT_UNITS, type WeightUnit } from "@/utils/weight-unit";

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
  const modifiers = useFormModifiers();
  const {
    draft,
    updateDraft,
    editing,
    canSave,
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

  return (
    <>
      <FormSheetChrome
        namespace="weightForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={!canSave}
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
                <FormSectionHeader>{t("weightForm.weighIn")}</FormSectionHeader>
              }
              footer={
                <FormSectionFooter color={footer.color}>
                  {footer.text}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={weightText}
                autoFocus
                placeholder={weightPlaceholder}
                onTextChange={(value) => updateDraft({ weight: value })}
                modifiers={[
                  accessibilityLabel(t("weightForm.weight")),
                  keyboardType("decimal-pad"),
                ]}
              />
              <Picker
                label={t("weightForm.unit")}
                selection={draft.unit}
                onSelectionChange={(value) =>
                  weightText.set(setUnit(value as WeightUnit))
                }
                modifiers={[
                  accessibilityLabel(t("weightForm.unit")),
                  pickerStyle("segmented"),
                ]}
              >
                {WEIGHT_UNITS.map((unit) => (
                  <Text key={unit} modifiers={[tag(unit)]}>
                    {t(`weightForm.unitShort.${unit}`)}
                  </Text>
                ))}
              </Picker>

              {previousText ? (
                <LabeledContent label={t("weightForm.previous")}>
                  <Text
                    modifiers={[
                      typeFont("data"),
                      foregroundStyle(theme.textSecondary),
                      lineLimit(1),
                      minimumScaleFactor(0.7),
                    ]}
                  >
                    {previousText}
                  </Text>
                </LabeledContent>
              ) : null}

              {changeText ? (
                <LabeledContent label={t("weightForm.change")}>
                  <Text
                    modifiers={[
                      typeFont("data"),
                      foregroundStyle(changeColor),
                      lineLimit(1),
                      minimumScaleFactor(0.7),
                    ]}
                  >
                    {changeText}
                  </Text>
                </LabeledContent>
              ) : null}
            </Section>

            <Section
              header={
                <FormSectionHeader>{t("weightForm.timing")}</FormSectionHeader>
              }
              footer={
                <FormSectionFooter>
                  {t("weightForm.timingHint", { animalName })}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <DatePicker
                title={t("weightForm.when")}
                selection={draft.occurredAt}
                range={{ end: new Date() }}
                displayedComponents={["date", "hourAndMinute"]}
                onDateChange={(value) => updateDraft({ occurredAt: value })}
                modifiers={[datePickerStyle("compact")]}
              />
            </Section>

            <Section
              header={
                <FormSectionHeader>{t("weightForm.notes")}</FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={notesText}
                placeholder={t("weightForm.notesPlaceholder")}
                axis="vertical"
                onTextChange={(value) => updateDraft({ notes: value })}
                modifiers={[
                  accessibilityLabel(t("weightForm.notes")),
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
