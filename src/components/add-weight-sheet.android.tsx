import {
  Column,
  Host,
  OutlinedTextField,
  Text,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import {
  Animated,
  KeyboardAvoidingView,
  useWindowDimensions,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DateTimeField,
  FormSheetTopBar,
  LabeledRow,
  Section,
  SegmentedField,
} from "@/components/form-sheet";
import {
  formSheetAndroidStyles as styles,
  DATA_STYLE,
  fieldColors,
} from "@/constants/form-sheet-android";
import {
  ACTION_ICON_SIZE,
  TOP_BAR_HEIGHT,
  useScrollLift,
} from "@/utils/form-sheet-shared";
import { Spacing, StackAboveFontScale } from "@/constants/theme";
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
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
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
  const { lifted, onScroll } = useScrollLift();

  const iconSize = ACTION_ICON_SIZE * Math.min(fontScale, 2);
  const horizontalInset = Spacing.md * Math.min(fontScale, StackAboveFontScale);

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.bg }]}
      behavior="padding"
    >
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: insets.top + TOP_BAR_HEIGHT * Math.min(fontScale, 1.5),
          paddingBottom: insets.bottom + Spacing["2xl"],
          paddingHorizontal: horizontalInset,
        }}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={onScroll}
      >
        <Host
          style={styles.host}
          matchContents={{ horizontal: false, vertical: true }}
          seedColor={theme.primary}
        >
          <Column
            verticalArrangement={{ spacedBy: Spacing.xl }}
            horizontalAlignment="start"
            modifiers={[fillMaxWidth()]}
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
          </Column>
        </Host>
      </Animated.ScrollView>

      <FormSheetTopBar
        namespace="weightForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={!canSave}
        onCancel={() => router.back()}
        onSave={save}
        lifted={lifted}
        insetsTop={insets.top}
        iconSize={iconSize}
      />
    </KeyboardAvoidingView>
  );
}
