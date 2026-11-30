import {
  Column,
  Host,
  Icon,
  IconButton,
  OutlinedTextField,
  Row,
  Text,
  TextButton,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, weight } from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import {
  KeyboardAvoidingView,
  Animated,
  useWindowDimensions,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DateTimeField,
  FormSheetTopBar,
  MenuField,
  Section,
} from "@/components/form-sheet";
import {
  formSheetAndroidStyles as styles,
  fieldColors,
  LABEL_LARGE,
} from "@/constants/form-sheet-android";
import {
  ACTION_ICON_SIZE,
  TOP_BAR_HEIGHT,
  useScrollLift,
} from "@/utils/form-sheet-shared";
import { Spacing, StackAboveFontScale } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { REGURGITATION_WINDOW_DAYS } from "@/utils/regurgitation";
import { type MedicalActivity, type MedicalKind } from "@/state/medical";
import { useMedicalForm } from "@/hooks/use-medical-form";
import { useTheme } from "@/hooks/use-theme";

import ATTACH_FILE_ICON from "@/assets/images/icons/attach-file.xml";
import DELETE_ICON from "@/assets/images/icons/delete.xml";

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
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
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
              title={t("medicalForm.timing")}
              footer={t("medicalForm.timingHint", { animalName })}
            >
              <DateTimeField
                label={t("medicalForm.when")}
                date={draft.occurredAt}
                onSelect={(occurredAt) => updateDraft({ occurredAt })}
                theme={theme}
                iconSize={iconSize}
                confirmLabel={t("newReptile.save")}
                dismissLabel={t("newReptile.cancel")}
                maxDate={new Date()}
              />
            </Section>

            {kind === "regurgitation" ? (
              <Section
                title={t("medicalForm.feeding")}
                footer={t("medicalForm.feedingHint", {
                  days: REGURGITATION_WINDOW_DAYS,
                })}
              >
                <MenuField
                  label={t("medicalForm.feedingLabel")}
                  value={feeding.selectedLabel ?? ""}
                  theme={theme}
                  iconSize={iconSize}
                  items={feeding.choices.map((choice) => ({
                    ...choice,
                    selected: choice.value === feeding.selected,
                  }))}
                  onSelect={feeding.setSelected}
                />
              </Section>
            ) : null}

            <Section title={t("medicalForm.summary")}>
              <OutlinedTextField
                value={summaryText}
                onValueChange={(summary) => updateDraft({ summary })}
                colors={fieldColors(theme)}
                keyboardOptions={{ capitalization: "sentences" }}
                singleLine
                modifiers={[fillMaxWidth()]}
              >
                <OutlinedTextField.Label>
                  <Text>{t("medicalForm.summaryPlaceholder")}</Text>
                </OutlinedTextField.Label>
              </OutlinedTextField>
            </Section>

            <Section title={t("medicalForm.notes")}>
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
                  <Text>{t("medicalForm.notesPlaceholder")}</Text>
                </OutlinedTextField.Label>
              </OutlinedTextField>
            </Section>

            <Section title={t("medicalForm.documents")}>
              {documents.map((document) => (
                <Row
                  key={document.key}
                  verticalAlignment="center"
                  horizontalArrangement="spaceBetween"
                  modifiers={[fillMaxWidth()]}
                >
                  <Text
                    style={composeTextStyle("body")}
                    color={theme.text}
                    modifiers={[weight(1)]}
                    maxLines={1}
                    overflow="ellipsis"
                  >
                    {document.title}
                  </Text>
                  <IconButton
                    onClick={document.onRemove}
                    colors={{ contentColor: theme.danger }}
                  >
                    <Icon
                      source={DELETE_ICON}
                      tint={theme.danger}
                      size={iconSize}
                      contentDescription={document.removeLabel}
                    />
                  </IconButton>
                </Row>
              ))}
              {error ? (
                <Text style={composeTextStyle("body")} color={theme.danger}>
                  {error}
                </Text>
              ) : null}
              <TextButton
                onClick={handlePickFiles}
                colors={{ contentColor: theme.accentInk }}
              >
                <Row
                  verticalAlignment="center"
                  horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
                >
                  <Icon
                    source={ATTACH_FILE_ICON}
                    tint={theme.accentInk}
                    size={iconSize}
                  />
                  <Text style={LABEL_LARGE}>
                    {t("medicalForm.addDocument")}
                  </Text>
                </Row>
              </TextButton>
            </Section>
          </Column>
        </Host>
      </Animated.ScrollView>

      <FormSheetTopBar
        namespace="medicalForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={!canSave}
        onCancel={() => router.back()}
        onSave={() => void handleSave()}
        lifted={lifted}
        insetsTop={insets.top}
        iconSize={iconSize}
      />
    </KeyboardAvoidingView>
  );
}
