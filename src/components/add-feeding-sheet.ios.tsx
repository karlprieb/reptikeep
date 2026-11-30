import { Host } from "@expo/ui";
import {
  Button,
  DatePicker,
  Form,
  Picker,
  Section,
  Text,
  TextField,
  Toggle,
  useNativeState,
} from "@expo/ui/swift-ui";
import {
  accessibilityHint,
  accessibilityLabel,
  datePickerStyle,
  keyboardType,
  lineLimit,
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
import { useFeedingForm } from "@/hooks/use-feeding-form";
import { useTheme } from "@/hooks/use-theme";
import { type FeedingActivity } from "@/state/feeding";
import {
  FEEDING_MEASURES,
  type FeedingMeasure,
} from "@/state/logging-defaults";
import { WEIGHT_UNITS, type WeightUnit } from "@/utils/weight-unit";

type AddFeedingSheetProps = {
  animalId: string;
  animalName: string;
  activity?: FeedingActivity;
};

export function AddFeedingSheet({
  animalId,
  animalName,
  activity,
}: AddFeedingSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const modifiers = useFormModifiers();
  const foodType = useNativeState(activity?.foodType ?? "");
  const foodTypeSelection = useNativeState({
    start: (activity?.foodType ?? "").length,
    end: (activity?.foodType ?? "").length,
  });
  const {
    draft,
    updateDraft,
    editing,
    foodSuggestions,
    invalidWeight,
    mealFooter,
    changeWeightUnit,
    save,
  } = useFeedingForm({
    animalId,
    activity,
    foodTypeField: { text: foodType, selection: foodTypeSelection },
  });
  const fields = {
    foodType,
    amount: useNativeState(draft.amount),
    weight: useNativeState(draft.weight),
    notes: useNativeState(draft.notes),
  };

  return (
    <>
      <FormSheetChrome
        namespace="feedingForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={invalidWeight}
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
                <FormSectionHeader>{t("feedingForm.timing")}</FormSectionHeader>
              }
              footer={
                <FormSectionFooter>
                  {t("feedingForm.timingHint", { animalName })}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <DatePicker
                title={t("feedingForm.when")}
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
                  {t("feedingForm.mealDetails")}
                </FormSectionHeader>
              }
              footer={
                <FormSectionFooter color={mealFooter.color}>
                  {mealFooter.text}
                </FormSectionFooter>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={fields.foodType}
                selection={foodTypeSelection}
                placeholder={t("feedingForm.foodType")}
                onTextChange={(value) => updateDraft({ foodType: value })}
                onFocusChange={foodSuggestions.handleFocusChange}
                modifiers={[
                  accessibilityLabel(t("feedingForm.foodType")),
                  textInputAutocapitalization("sentences"),
                ]}
              />
              {foodSuggestions.visible
                ? foodSuggestions.suggestions.map((option) => (
                    <Button
                      key={option}
                      label={option}
                      onPress={() => foodSuggestions.select(option)}
                      modifiers={[
                        accessibilityHint(
                          t("a11y.feedingForm.foodTypeSuggestion.hint"),
                        ),
                      ]}
                    />
                  ))
                : null}
              <Picker
                label={t("feedingForm.measureBy")}
                selection={draft.measure}
                onSelectionChange={(value) =>
                  updateDraft({ measure: value as FeedingMeasure })
                }
                modifiers={[
                  accessibilityLabel(t("feedingForm.measureBy")),
                  pickerStyle("segmented"),
                ]}
              >
                {FEEDING_MEASURES.map((measure) => (
                  <Text key={measure} modifiers={[tag(measure)]}>
                    {t(`feedingForm.measure.${measure}`)}
                  </Text>
                ))}
              </Picker>
              {draft.measure === "amount" ? (
                <TextField
                  text={fields.amount}
                  placeholder={t("feedingForm.amount")}
                  onTextChange={(value) => updateDraft({ amount: value })}
                  modifiers={[accessibilityLabel(t("feedingForm.amount"))]}
                />
              ) : (
                <>
                  <TextField
                    text={fields.weight}
                    placeholder={t("feedingForm.feederWeight")}
                    onTextChange={(value) => updateDraft({ weight: value })}
                    modifiers={[
                      accessibilityLabel(t("feedingForm.feederWeight")),
                      keyboardType("decimal-pad"),
                    ]}
                  />
                  <Picker
                    label={t("feedingForm.weightUnit")}
                    selection={draft.weightUnit}
                    onSelectionChange={(value) =>
                      fields.weight.set(changeWeightUnit(value as WeightUnit))
                    }
                    modifiers={[pickerStyle("menu")]}
                  >
                    {WEIGHT_UNITS.map((unit) => (
                      <Text key={unit} modifiers={[tag(unit)]}>
                        {t(`feedingForm.units.${unit}`)}
                      </Text>
                    ))}
                  </Picker>
                </>
              )}
            </Section>

            <Section
              header={
                <FormSectionHeader>
                  {t("feedingForm.outcome")}
                </FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <Toggle
                label={t("feedingForm.frozen")}
                isOn={draft.frozen}
                onIsOnChange={(value) => updateDraft({ frozen: value })}
              />
              <Toggle
                label={t("feedingForm.refused")}
                isOn={draft.refused}
                onIsOnChange={(value) => updateDraft({ refused: value })}
              />
            </Section>

            <Section
              header={
                <FormSectionHeader>{t("feedingForm.notes")}</FormSectionHeader>
              }
              modifiers={modifiers.row}
            >
              <TextField
                text={fields.notes}
                placeholder={t("feedingForm.notesPlaceholder")}
                axis="vertical"
                onTextChange={(value) => updateDraft({ notes: value })}
                modifiers={[
                  accessibilityLabel(t("feedingForm.notes")),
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
