import {
  Button,
  DatePicker,
  Form,
  Host,
  Image,
  Picker,
  Section,
  Text,
  TextField,
  Toggle,
  VStack,
  useNativeState,
} from "@expo/ui/swift-ui";
import {
  accessibilityHint,
  accessibilityLabel,
  aspectRatio,
  buttonStyle,
  clipped,
  datePickerStyle,
  font,
  foregroundStyle,
  frame,
  listRowBackground,
  listRowInsets,
  pickerStyle,
  resizable,
  tag,
  textInputAutocapitalization,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { StyleSheet, View } from "react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import {
  DefaultPicker,
  FormSectionFooter,
  FormSectionHeader,
  FormSheetChrome,
  useFormModifiers,
} from "@/components/form-sheet";
import { ScheduleFields } from "@/components/schedule-fields";
import { ThemedText } from "@/components/themed-text";
import type {
  CareRoutineSectionProps,
  ReptileFormSheetProps,
  SpeciesSuggestion,
} from "@/components/reptile-form-sheet.types";
import {
  useReptileForm,
  type ReptileFormController,
} from "@/hooks/use-reptile-form";
import { Spacing } from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useTheme } from "@/hooks/use-theme";
import type { ReptileSpecies } from "@/constants/reptile-species";

function SpeciesSuggestionRows({
  suggestions,
  onSelect,
  hint,
  color,
}: {
  suggestions: SpeciesSuggestion[];
  onSelect: (species: ReptileSpecies) => void;
  hint: string;
  color: string;
}) {
  return (
    <>
      {suggestions.map(({ species, primary, secondary }) => (
        <Button
          key={species.scientificName}
          label={`${primary} · ${secondary}`}
          systemImage="text.magnifyingglass"
          onPress={() => onSelect(species)}
          modifiers={[foregroundStyle(color), accessibilityHint(hint)]}
        />
      ))}
    </>
  );
}

type RowModifiers = ReturnType<typeof useFormModifiers>["row"];

type FormSectionProps = {
  form: ReptileFormController;
  rowModifiers: RowModifiers;
};

function PhotoSection({ form }: { form: ReptileFormController }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { photoUri, handlePickPhoto, handleRemovePhoto } = form;

  return (
    <Section>
      <Button
        onPress={handlePickPhoto}
        modifiers={[
          buttonStyle("plain"),
          listRowBackground(theme.surfaceSunken),
          listRowInsets({
            top: 0,
            leading: 0,
            bottom: 0,
            trailing: 0,
          }),
          frame({
            maxWidth: Infinity,
            minHeight: 140,
            maxHeight: 140,
            alignment: "center",
          }),
          accessibilityLabel(
            photoUri ? t("reptileForm.changePhoto") : t("reptileForm.addPhoto"),
          ),
        ]}
      >
        {photoUri ? (
          <Image
            uiImage={photoUri}
            modifiers={[
              resizable(),
              aspectRatio({ contentMode: "fill" }),
              frame({ maxWidth: Infinity, maxHeight: Infinity }),
              clipped(),
            ]}
          />
        ) : (
          <VStack spacing={Spacing["2xs"]}>
            <Image
              systemName="camera.fill"
              modifiers={[
                font({ size: 28 }),
                foregroundStyle(theme.textSecondary),
              ]}
            />
            <Text
              modifiers={[
                typeFont("bodyS"),
                foregroundStyle(theme.textSecondary),
              ]}
            >
              {t("reptileForm.addPhoto")}
            </Text>
          </VStack>
        )}
      </Button>

      {photoUri ? (
        <Button
          label={t("reptileForm.removePhoto")}
          systemImage="trash"
          role="destructive"
          onPress={handleRemovePhoto}
          modifiers={[
            tint(theme.danger),
            foregroundStyle(theme.danger),
            listRowBackground(theme.surface),
          ]}
        />
      ) : null}
    </Section>
  );
}

type NameFieldStates = {
  nameText: ReturnType<typeof useNativeState<string>>;
  commonNameText: ReturnType<typeof useNativeState<string>>;
  scientificNameText: ReturnType<typeof useNativeState<string>>;
};

function DetailsSection({
  form,
  rowModifiers,
  nameText,
  commonNameText,
  scientificNameText,
}: FormSectionProps & NameFieldStates) {
  const theme = useTheme();
  const { t } = useTranslation();
  const suggestionHint = t("a11y.reptileForm.speciesSuggestion.hint");

  return (
    <Section
      header={<FormSectionHeader>{t("reptileForm.details")}</FormSectionHeader>}
      footer={
        form.nameError ? (
          <FormSectionFooter color={theme.danger}>
            {form.nameError}
          </FormSectionFooter>
        ) : undefined
      }
      modifiers={rowModifiers}
    >
      <TextField
        text={nameText}
        placeholder={t("reptileForm.name")}
        onTextChange={form.handleNameChange}
        modifiers={[
          accessibilityLabel(t("reptileForm.name")),
          textInputAutocapitalization("words"),
        ]}
      />
      <TextField
        text={commonNameText}
        placeholder={t("reptileForm.commonName")}
        onTextChange={form.handleCommonNameChange}
        modifiers={[
          accessibilityLabel(t("reptileForm.commonName")),
          textInputAutocapitalization("words"),
        ]}
      />
      <SpeciesSuggestionRows
        suggestions={form.suggestions.common}
        onSelect={form.handleSelectSpecies}
        hint={suggestionHint}
        color={theme.textSecondary}
      />
      <TextField
        text={scientificNameText}
        placeholder={t("reptileForm.scientificName")}
        onTextChange={form.handleScientificNameChange}
        modifiers={[
          accessibilityLabel(t("reptileForm.scientificName")),
          textInputAutocapitalization("words"),
        ]}
      />
      <SpeciesSuggestionRows
        suggestions={form.suggestions.scientific}
        onSelect={form.handleSelectSpecies}
        hint={suggestionHint}
        color={theme.textSecondary}
      />
    </Section>
  );
}

function ProfileSection({ form, rowModifiers }: FormSectionProps) {
  const { t } = useTranslation();

  return (
    <Section modifiers={rowModifiers}>
      <Picker
        label={t("reptileForm.sex")}
        selection={form.sex}
        onSelectionChange={form.handleSexChange}
        modifiers={[pickerStyle("menu")]}
      >
        {form.sexOptions.map(({ value, label }) => (
          <Text key={value} modifiers={[tag(value)]}>
            {label}
          </Text>
        ))}
      </Picker>
      <Toggle
        label={t("reptileForm.knownBirthDate")}
        isOn={form.knownBirthDate}
        onIsOnChange={form.setKnownBirthDate}
      />
      {form.knownBirthDate ? (
        <DatePicker
          title={t("reptileForm.birthDate")}
          selection={form.birthDate}
          displayedComponents={["date"]}
          onDateChange={form.setBirthDate}
          modifiers={[datePickerStyle("compact")]}
        />
      ) : null}
      <DatePicker
        title={t("reptileForm.acquired")}
        selection={form.acquiredDate}
        displayedComponents={["date"]}
        onDateChange={form.handleAcquiredDateChange}
        modifiers={[datePickerStyle("compact")]}
      />
    </Section>
  );
}

function FeedingSection({ form, rowModifiers }: FormSectionProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Section
      header={
        <FormSectionHeader>{t("feedingSchedule.section")}</FormSectionHeader>
      }
      footer={
        <FormSectionFooter color={form.feedingValid ? undefined : theme.danger}>
          {form.feedingFooter}
        </FormSectionFooter>
      }
      modifiers={rowModifiers}
    >
      <Toggle
        label={t("feedingSchedule.enabled")}
        isOn={form.usesFeedingSchedule}
        onIsOnChange={form.setUsesFeedingSchedule}
        modifiers={[accessibilityHint(t("a11y.feedingSchedule.enabled.hint"))]}
      />
      {form.usesFeedingSchedule ? (
        <>
          <ScheduleFields
            subject={t("feedingSchedule.section")}
            hint={t("a11y.feedingSchedule.frequency.hint")}
            daysHint={t("a11y.feedingSchedule.customDays.hint")}
            selection={form.feedingSelection}
            onSelectionChange={form.setFeedingSelection}
            customDays={form.feedingDays}
            onCustomDaysChange={form.setFeedingDays}
          />
          <Toggle
            label={t("reminders.enabled")}
            isOn={form.feedingReminder}
            onIsOnChange={form.handleFeedingReminder}
            modifiers={[
              accessibilityLabel(
                `${t("feedingSchedule.section")}: ${t("reminders.enabled")}`,
              ),
              accessibilityHint(t("a11y.reminders.feed.hint")),
            ]}
          />
        </>
      ) : null}
    </Section>
  );
}

function CareRoutineSection({
  rowModifiers,
  title,
  hint,
  daysHint,
  inheritedLabel,
  offLabel,
  selection,
  onSelectionChange,
  days,
  onDaysChange,
  valid,
  footer,
  scheduled,
  reminder,
  onReminderChange,
  reminderLabel,
  reminderA11yLabel,
  reminderHint,
}: CareRoutineSectionProps & { rowModifiers: RowModifiers }) {
  const theme = useTheme();

  return (
    <Section
      header={<FormSectionHeader>{title}</FormSectionHeader>}
      footer={
        <FormSectionFooter color={valid ? undefined : theme.danger}>
          {footer}
        </FormSectionFooter>
      }
      modifiers={rowModifiers}
    >
      <ScheduleFields
        subject={title}
        hint={hint}
        daysHint={daysHint}
        inheritedLabel={inheritedLabel}
        offLabel={offLabel}
        selection={selection}
        onSelectionChange={onSelectionChange}
        customDays={days}
        onCustomDaysChange={onDaysChange}
      />
      {scheduled ? (
        <Toggle
          label={reminderLabel}
          isOn={reminder}
          onIsOnChange={onReminderChange}
          modifiers={[
            accessibilityLabel(reminderA11yLabel),
            accessibilityHint(reminderHint),
          ]}
        />
      ) : null}
    </Section>
  );
}

function DefaultsSection({ form, rowModifiers }: FormSectionProps) {
  const { t } = useTranslation();
  const { mealMeasure, frozen, weightUnit, poopType } = form.defaultFields;

  return (
    <Section
      header={<FormSectionHeader>{t("defaults.section")}</FormSectionHeader>}
      footer={<FormSectionFooter>{form.defaultsFooter}</FormSectionFooter>}
      modifiers={rowModifiers}
    >
      <DefaultPicker {...mealMeasure} />
      <DefaultPicker {...frozen} />
      <DefaultPicker {...weightUnit} />
      <DefaultPicker {...poopType} />
    </Section>
  );
}

function SaveErrorBanner({ message }: { message: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.saveError, { borderTopColor: theme.border }]}>
      <ThemedText
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        selectable
        type="bodyS"
        themeColor="danger"
      >
        {message}
      </ThemedText>
    </View>
  );
}

export function ReptileFormSheet({ animal }: ReptileFormSheetProps) {
  const theme = useTheme();
  const modifiers = useFormModifiers();
  const form = useReptileForm(animal);
  const rowModifiers = modifiers.row;
  const nameText = useNativeState(form.name);
  const commonNameText = useNativeState(form.commonName);
  const scientificNameText = useNativeState(form.scientificName);
  useEffect(() => nameText.set(form.name), [form.name, nameText]);
  useEffect(
    () => commonNameText.set(form.commonName),
    [form.commonName, commonNameText],
  );
  useEffect(
    () => scientificNameText.set(form.scientificName),
    [form.scientificName, scientificNameText],
  );

  return (
    <>
      <FormSheetChrome
        namespace={form.namespace}
        animalName={animal?.name}
        saveDisabled={!form.canSave}
        cancelDisabled={form.isSaving}
        onSave={form.handleConfirm}
      />

      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <Host
          style={styles.host}
          useViewportSizeMeasurement
          seedColor={theme.primary}
        >
          <Form modifiers={modifiers.form}>
            <PhotoSection form={form} />
            <DetailsSection
              form={form}
              rowModifiers={rowModifiers}
              nameText={nameText}
              commonNameText={commonNameText}
              scientificNameText={scientificNameText}
            />
            <ProfileSection form={form} rowModifiers={rowModifiers} />
            <FeedingSection form={form} rowModifiers={rowModifiers} />
            <CareRoutineSection
              {...form.routines.water}
              rowModifiers={rowModifiers}
            />
            <CareRoutineSection
              {...form.routines.cleaning}
              rowModifiers={rowModifiers}
            />
            <DefaultsSection form={form} rowModifiers={rowModifiers} />
          </Form>
        </Host>

        {form.saveError ? <SaveErrorBanner message={form.saveError} /> : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  host: {
    flex: 1,
  },
  saveError: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing["2xs"],
  },
});
