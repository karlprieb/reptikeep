import {
  Box,
  Button,
  Column,
  DatePickerDialog,
  ExposedDropdownMenuBox,
  Host,
  Icon,
  IconButton,
  ListItem,
  OutlinedTextField,
  RNHostView,
  Row,
  Snackbar,
  SnackbarHost,
  Text,
  TextButton,
  useNativeState,
  type SnackbarHostRef,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  defaultMinSize,
  fillMaxSize,
  fillMaxWidth,
  menuAnchor,
  padding,
  semantics,
  size,
  Shapes,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ScheduleSelection } from "@/utils/schedule";
import { MenuField, SwitchRow } from "@/components/form-sheet";
import type {
  CareRoutineSectionProps,
  DefaultField,
  ReptileFormSheetProps,
  SpeciesSuggestion,
} from "@/components/reptile-form-sheet.types";
import {
  useReptileForm,
  type ReptileFormController,
} from "@/hooks/use-reptile-form";
import {
  fromDefaultOption,
  actionIconSize,
  MAX_TOP_BAR_FONT_SCALE,
} from "@/utils/form-sheet-shared";
import { scheduleOptionRows } from "@/utils/schedule";
import { Radius, Spacing, StackAboveFontScale } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useColorScheme, useTheme } from "@/hooks/use-theme";
import {
  formatAbsoluteDate,
  fromUtcMidnight,
  toCalendarDate,
} from "@/utils/format-date";
import type { ReptileSpecies } from "@/constants/reptile-species";

import CALENDAR_ICON from "@/assets/images/icons/calendar-month.xml";
import CLOSE_ICON from "@/assets/images/icons/close.xml";
import CAMERA_ICON from "@/assets/images/icons/photo-camera.xml";

const TOP_BAR_HEIGHT = 64;
const EDGE_INSET = 4;
const PHOTO_SIZE = 112;
const LIFT_RANGE = 8;

const TITLE_LARGE = {
  fontFamily: "Solway-Bold",
  fontSize: 22,
  lineHeight: 28,
} as const;

const LABEL_LARGE = {
  fontFamily: "default",
  fontSize: 14,
  fontWeight: "500",
  lineHeight: 20,
  letterSpacing: 0.1,
} as const;

const TITLE_SMALL = {
  fontFamily: "default",
  fontSize: 14,
  fontWeight: "500",
  lineHeight: 20,
  letterSpacing: 0.1,
} as const;

const DATA_STYLE = {
  fontFamily: "SpaceMono-Bold",
  fontSize: 15,
  fontWeight: "700",
} as const;

type SectionProps = {
  form: ReptileFormController;
  theme: FormTheme;
  iconSize: number;
};

function IdentitySection({ form, theme, iconSize }: SectionProps) {
  const { t } = useTranslation();
  const nameText = useNativeState(form.name);
  const commonNameText = useNativeState(form.commonName);
  const scientificNameText = useNativeState(form.scientificName);
  const commonNameSelection = useNativeState({
    start: form.commonName.length,
    end: form.commonName.length,
  });
  const scientificNameSelection = useNativeState({
    start: form.scientificName.length,
    end: form.scientificName.length,
  });
  const handleSelectSpecies = (species: ReptileSpecies) => {
    const picked = form.handleSelectSpecies(species);
    commonNameText.set(picked.commonName);
    scientificNameText.set(picked.scientificName);
    commonNameSelection.set({
      start: picked.commonName.length,
      end: picked.commonName.length,
    });
    scientificNameSelection.set({
      start: picked.scientificName.length,
      end: picked.scientificName.length,
    });
  };
  useEffect(() => {
    nameText.set(form.name);
  }, [form.name, nameText]);
  useEffect(() => {
    commonNameText.set(form.commonName);
  }, [form.commonName, commonNameText]);
  useEffect(() => {
    scientificNameText.set(form.scientificName);
  }, [form.scientificName, scientificNameText]);

  return (
    <Section>
      <OutlinedTextField
        value={nameText}
        onValueChange={form.handleNameChange}
        colors={fieldColors(theme)}
        keyboardOptions={{ capitalization: "words" }}
        isError={Boolean(form.nameError)}
        singleLine
        modifiers={[fillMaxWidth()]}
      >
        <OutlinedTextField.Label>
          <Text>{t("reptileForm.name")}</Text>
        </OutlinedTextField.Label>
        {form.nameError ? (
          <OutlinedTextField.SupportingText>
            <Text>{form.nameError}</Text>
          </OutlinedTextField.SupportingText>
        ) : null}
      </OutlinedTextField>

      <SuggestionField
        value={commonNameText}
        selection={commonNameSelection}
        onValueChange={form.handleCommonNameChange}
        label={t("reptileForm.commonName")}
        theme={theme}
        suggestions={form.suggestions.common}
        onSelect={handleSelectSpecies}
      />

      <SuggestionField
        value={scientificNameText}
        selection={scientificNameSelection}
        onValueChange={form.handleScientificNameChange}
        label={t("reptileForm.scientificName")}
        theme={theme}
        suggestions={form.suggestions.scientific}
        onSelect={handleSelectSpecies}
      />

      <MenuField
        label={t("reptileForm.sex")}
        value={form.sexLabel}
        theme={theme}
        iconSize={iconSize}
        items={form.sexOptions}
        onSelect={form.handleSexChange}
      />

      <SwitchRow
        label={t("reptileForm.knownBirthDate")}
        checked={form.knownBirthDate}
        onCheckedChange={form.setKnownBirthDate}
        theme={theme}
      />

      {form.knownBirthDate ? (
        <DateField
          label={t("reptileForm.birthDate")}
          date={form.birthDate}
          onSelect={form.setBirthDate}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={form.saveLabel}
          dismissLabel={form.cancelLabel}
        />
      ) : null}

      <DateField
        label={t("reptileForm.acquired")}
        date={form.acquiredDate}
        onSelect={form.handleAcquiredDateChange}
        theme={theme}
        iconSize={iconSize}
        confirmLabel={form.saveLabel}
        dismissLabel={form.cancelLabel}
      />
    </Section>
  );
}

function FeedingSection({ form, theme, iconSize }: SectionProps) {
  const { t } = useTranslation();

  return (
    <Section
      title={t("feedingSchedule.section")}
      footer={form.feedingFooter}
      footerColor={form.feedingValid ? undefined : theme.danger}
    >
      <SwitchRow
        label={t("feedingSchedule.enabled")}
        checked={form.usesFeedingSchedule}
        onCheckedChange={form.setUsesFeedingSchedule}
        theme={theme}
        hint={t("a11y.feedingSchedule.enabled.hint")}
      />
      {form.usesFeedingSchedule ? (
        <>
          <ScheduleFields
            selection={form.feedingSelection}
            onSelectionChange={form.setFeedingSelection}
            customDays={form.feedingDays}
            onCustomDaysChange={form.setFeedingDays}
            valid={form.feedingValid}
            theme={theme}
            iconSize={iconSize}
            hint={t("a11y.feedingSchedule.frequency.hint")}
            daysHint={t("a11y.feedingSchedule.customDays.hint")}
          />
          <SwitchRow
            label={t("reminders.enabled")}
            accessibilityLabel={form.feedingReminderA11yLabel}
            checked={form.feedingReminder}
            onCheckedChange={form.handleFeedingReminder}
            theme={theme}
            hint={t("a11y.reminders.feed.hint")}
          />
        </>
      ) : null}
    </Section>
  );
}

function CareRoutineSection({
  theme,
  iconSize,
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
}: CareRoutineSectionProps & { theme: FormTheme; iconSize: number }) {
  return (
    <Section
      title={title}
      footer={footer}
      footerColor={valid ? undefined : theme.danger}
    >
      <ScheduleFields
        selection={selection}
        onSelectionChange={onSelectionChange}
        customDays={days}
        onCustomDaysChange={onDaysChange}
        valid={valid}
        theme={theme}
        iconSize={iconSize}
        inheritedLabel={inheritedLabel}
        offLabel={offLabel}
        hint={hint}
        daysHint={daysHint}
      />
      {scheduled ? (
        <SwitchRow
          label={reminderLabel}
          accessibilityLabel={reminderA11yLabel}
          checked={reminder}
          onCheckedChange={onReminderChange}
          theme={theme}
          hint={reminderHint}
        />
      ) : null}
    </Section>
  );
}

function DefaultMenuField<T extends string>({
  field,
  theme,
  iconSize,
}: {
  field: DefaultField<T>;
  theme: FormTheme;
  iconSize: number;
}) {
  return (
    <MenuField
      label={field.label}
      hint={field.hint}
      value={field.summary}
      theme={theme}
      iconSize={iconSize}
      items={field.rows}
      onSelect={(selected) => field.onChange(fromDefaultOption<T>(selected))}
    />
  );
}

function DefaultsSection({ form, theme, iconSize }: SectionProps) {
  const { t } = useTranslation();
  const { mealMeasure, frozen, weightUnit, poopType } = form.defaultFields;
  const common = { theme, iconSize };

  return (
    <Section title={t("defaults.section")} footer={form.defaultsFooter}>
      <DefaultMenuField {...common} field={mealMeasure} />
      <DefaultMenuField {...common} field={frozen} />
      <DefaultMenuField {...common} field={weightUnit} />
      <DefaultMenuField {...common} field={poopType} />
    </Section>
  );
}

type TopBarProps = SectionProps & {
  topInset: number;
  lifted: Animated.AnimatedInterpolation<number>;
};

function TopBar({ form, theme, iconSize, topInset, lifted }: TopBarProps) {
  return (
    <View
      style={[styles.topBar, { paddingTop: topInset }]}
      pointerEvents="box-none"
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg }]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: theme.surface, opacity: lifted },
        ]}
      />
      <Host
        style={styles.topBarHost}
        matchContents={{ horizontal: false, vertical: true }}
        seedColor={theme.primary}
      >
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
          modifiers={[
            fillMaxWidth(),
            defaultMinSize({ minHeight: TOP_BAR_HEIGHT }),
            padding(EDGE_INSET, Spacing["2xs"], Spacing.md, Spacing["2xs"]),
          ]}
        >
          <IconButton
            onClick={() => router.back()}
            enabled={!form.isSaving}
            colors={{ contentColor: theme.textSecondary }}
          >
            <Icon
              source={CLOSE_ICON}
              tint={theme.textSecondary}
              size={iconSize}
              contentDescription={form.cancelLabel}
            />
          </IconButton>

          <Text
            style={TITLE_LARGE}
            color={theme.text}
            maxLines={1}
            overflow="ellipsis"
            modifiers={[weight(1)]}
          >
            {form.title}
          </Text>

          <Button
            onClick={form.handleConfirm}
            enabled={form.canSave}
            colors={{
              containerColor: theme.primary,
              contentColor: theme.onPrimary,
              disabledContainerColor: theme.surfaceSunken,
              disabledContentColor: theme.textMuted,
            }}
          >
            <Text style={LABEL_LARGE}>{form.saveLabel}</Text>
          </Button>
        </Row>
      </Host>
    </View>
  );
}

function SaveErrorSnackbar({
  message,
  bottomInset,
  theme,
}: {
  message: string | undefined;
  bottomInset: number;
  theme: FormTheme;
}) {
  const snackbar = useRef<SnackbarHostRef>(null);

  useEffect(() => {
    if (!message) return;
    void snackbar.current?.showSnackbar({
      message,
      duration: "long",
      withDismissAction: true,
    });
  }, [message]);

  return (
    <View
      style={[styles.snackbar, { bottom: bottomInset + Spacing.md }]}
      pointerEvents="box-none"
    >
      <Host matchContents>
        <SnackbarHost ref={snackbar} modifiers={[fillMaxWidth()]}>
          <Snackbar
            containerColor={theme.surfaceSunken}
            contentColor={theme.text}
            actionContentColor={theme.text}
            dismissActionContentColor={theme.textSecondary}
          />
        </SnackbarHost>
      </Host>
    </View>
  );
}

export function ReptileFormSheet({ animal }: ReptileFormSheetProps) {
  const theme = useTheme();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const form = useReptileForm(animal);
  const { fontScale } = useWindowDimensions();
  const [scrollY] = useState(() => new Animated.Value(0));

  const iconSize = actionIconSize(fontScale);
  const horizontalInset = Spacing.md * Math.min(fontScale, StackAboveFontScale);
  const lifted = scrollY.interpolate({
    inputRange: [0, LIFT_RANGE],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const common = { theme, iconSize };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.bg }]}
      behavior="padding"
    >
      <StatusBar
        barStyle={scheme === "dark" ? "light-content" : "dark-content"}
      />

      <Animated.ScrollView
        style={styles.formScroll}
        contentContainerStyle={[
          styles.formScrollContent,
          {
            paddingTop:
              insets.top +
              TOP_BAR_HEIGHT * Math.min(fontScale, MAX_TOP_BAR_FONT_SCALE),
            paddingBottom: insets.bottom + Spacing["2xl"],
            paddingHorizontal: horizontalInset,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
      >
        <Host
          style={styles.formHost}
          matchContents={{ horizontal: false, vertical: true }}
          seedColor={theme.primary}
        >
          <Column
            verticalArrangement={{ spacedBy: Spacing.xl }}
            horizontalAlignment="start"
            modifiers={[fillMaxWidth()]}
          >
            <PhotoPicker
              photoUri={form.photoUri}
              onPickPhoto={form.handlePickPhoto}
              onRemovePhoto={form.handleRemovePhoto}
            />
            <IdentitySection form={form} {...common} />
            <FeedingSection form={form} {...common} />
            <CareRoutineSection {...form.routines.water} {...common} />
            <CareRoutineSection {...form.routines.cleaning} {...common} />
            <DefaultsSection form={form} {...common} />
          </Column>
        </Host>
      </Animated.ScrollView>

      <TopBar form={form} {...common} topInset={insets.top} lifted={lifted} />

      <SaveErrorSnackbar
        message={form.saveError}
        bottomInset={insets.bottom}
        theme={theme}
      />
    </KeyboardAvoidingView>
  );
}

type FormTheme = ReturnType<typeof useTheme>;

function fieldColors(theme: FormTheme) {
  return {
    focusedTextColor: theme.text,
    unfocusedTextColor: theme.text,
    disabledTextColor: theme.textMuted,
    errorTextColor: theme.text,
    cursorColor: theme.primaryStrong,
    errorCursorColor: theme.danger,
    focusedIndicatorColor: theme.primaryStrong,
    unfocusedIndicatorColor: theme.textMuted,
    disabledIndicatorColor: theme.border,
    errorIndicatorColor: theme.danger,
    focusedLabelColor: theme.text,
    unfocusedLabelColor: theme.textSecondary,
    disabledLabelColor: theme.textMuted,
    errorLabelColor: theme.danger,
    focusedPlaceholderColor: theme.textSecondary,
    unfocusedPlaceholderColor: theme.textSecondary,
    focusedTrailingIconColor: theme.textSecondary,
    unfocusedTrailingIconColor: theme.textSecondary,
    errorTrailingIconColor: theme.danger,
    focusedSupportingTextColor: theme.textSecondary,
    unfocusedSupportingTextColor: theme.textSecondary,
    errorSupportingTextColor: theme.danger,
  };
}

function Section({
  title,
  footer,
  footerColor,
  children,
}: {
  title?: string;
  footer?: string;
  footerColor?: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();

  return (
    <Column
      horizontalAlignment="start"
      verticalArrangement={{ spacedBy: Spacing.md }}
      modifiers={[fillMaxWidth()]}
    >
      {title ? (
        <Text style={TITLE_SMALL} color={theme.textSecondary}>
          {title}
        </Text>
      ) : null}
      {children}
      {footer ? (
        <Text
          style={composeTextStyle("bodyS")}
          color={footerColor ?? theme.textSecondary}
        >
          {footer}
        </Text>
      ) : null}
    </Column>
  );
}

function PhotoPicker({
  photoUri,
  onPickPhoto,
  onRemovePhoto,
}: {
  photoUri?: string;
  onPickPhoto: () => void;
  onRemovePhoto: () => void;
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Column
      verticalArrangement={{ spacedBy: Spacing["2xs"] }}
      horizontalAlignment="center"
      modifiers={[fillMaxWidth(), padding(0, Spacing.lg, 0, 0)]}
    >
      <Box
        modifiers={[
          size(PHOTO_SIZE, PHOTO_SIZE),
          clip(Shapes.Circle),
          background(theme.surfaceSunken),
          clickable(onPickPhoto),
        ]}
      >
        {photoUri ? (
          <RNHostView modifiers={[fillMaxSize()]}>
            <Image
              accessible
              accessibilityLabel={t("reptileForm.changePhoto")}
              source={{ uri: photoUri }}
              style={styles.photo}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
          </RNHostView>
        ) : (
          <Column
            horizontalAlignment="center"
            verticalArrangement="center"
            modifiers={[fillMaxSize()]}
          >
            <Icon
              source={CAMERA_ICON}
              tint={theme.textSecondary}
              size={32}
              contentDescription={t("reptileForm.addPhoto")}
            />
          </Column>
        )}
      </Box>
      <TextButton onClick={onPickPhoto} colors={{ contentColor: theme.text }}>
        <Text style={LABEL_LARGE}>
          {photoUri ? t("reptileForm.changePhoto") : t("reptileForm.addPhoto")}
        </Text>
      </TextButton>
      {photoUri ? (
        <TextButton
          onClick={onRemovePhoto}
          colors={{ contentColor: theme.danger }}
        >
          <Text style={LABEL_LARGE}>{t("reptileForm.removePhoto")}</Text>
        </TextButton>
      ) : null}
    </Column>
  );
}

function DateField({
  label,
  date,
  onSelect,
  theme,
  iconSize,
  confirmLabel,
  dismissLabel,
}: {
  label: string;
  date: Date;
  onSelect: (date: Date) => void;
  theme: FormTheme;
  iconSize: number;
  confirmLabel: string;
  dismissLabel: string;
}) {
  const { t } = useTranslation();
  const [showDialog, setShowDialog] = useState(false);
  const value = toCalendarDate(date);
  const displayText = formatAbsoluteDate(value);
  const text = useNativeState(displayText);

  useEffect(() => {
    text.set(displayText);
  }, [text, displayText]);

  return (
    <ExposedDropdownMenuBox
      expanded={showDialog}
      onExpandedChange={setShowDialog}
      modifiers={[fillMaxWidth()]}
    >
      <OutlinedTextField
        value={text}
        readOnly
        singleLine
        colors={fieldColors(theme)}
        textStyle={DATA_STYLE}
        modifiers={[
          menuAnchor(),
          fillMaxWidth(),
          semantics({
            contentDescription: [
              label,
              displayText,
              t("reptileForm.selectDate"),
            ].join(", "),
            mergeDescendants: true,
          }),
        ]}
      >
        <OutlinedTextField.Label>
          <Text>{label}</Text>
        </OutlinedTextField.Label>
        <OutlinedTextField.TrailingIcon>
          <Icon
            source={CALENDAR_ICON}
            tint={theme.textSecondary}
            size={iconSize}
          />
        </OutlinedTextField.TrailingIcon>
      </OutlinedTextField>
      {showDialog ? (
        <DatePickerDialog
          initialDate={value}
          onDateSelected={(next) => {
            onSelect(fromUtcMidnight(next));
            setShowDialog(false);
          }}
          onDismissRequest={() => setShowDialog(false)}
          color={theme.primary}
          confirmButtonLabel={confirmLabel}
          dismissButtonLabel={dismissLabel}
        />
      ) : null}
    </ExposedDropdownMenuBox>
  );
}

function SuggestionField({
  value,
  selection,
  onValueChange,
  label,
  theme,
  suggestions,
  onSelect,
}: {
  value: ReturnType<typeof useNativeState<string>>;
  selection: ReturnType<typeof useNativeState<{ start: number; end: number }>>;
  onValueChange: (value: string) => void;
  label: string;
  theme: FormTheme;
  suggestions: SpeciesSuggestion[];
  onSelect: (species: ReptileSpecies) => void;
}) {
  return (
    <Column
      verticalArrangement="top"
      horizontalAlignment="start"
      modifiers={[fillMaxWidth()]}
    >
      <OutlinedTextField
        value={value}
        selection={selection}
        onValueChange={onValueChange}
        colors={fieldColors(theme)}
        keyboardOptions={{ capitalization: "words" }}
        singleLine
        modifiers={[fillMaxWidth()]}
      >
        <OutlinedTextField.Label>
          <Text>{label}</Text>
        </OutlinedTextField.Label>
      </OutlinedTextField>

      {suggestions.length > 0 ? (
        <Column
          verticalArrangement="top"
          modifiers={[
            fillMaxWidth(),
            padding(0, Spacing["2xs"], 0, 0),
            clip(Shapes.RoundedCorner(Radius.md)),
            background(theme.surface),
          ]}
        >
          {suggestions.map(({ species, primary, secondary }) => (
            <Box
              key={species.scientificName}
              modifiers={[fillMaxWidth(), clickable(() => onSelect(species))]}
            >
              <ListItem
                colors={{
                  containerColor: theme.surface,
                  contentColor: theme.text,
                  supportingContentColor: theme.textSecondary,
                }}
                modifiers={[fillMaxWidth()]}
              >
                <ListItem.HeadlineContent>
                  <Text style={composeTextStyle("body")} color={theme.text}>
                    {primary}
                  </Text>
                </ListItem.HeadlineContent>
                <ListItem.SupportingContent>
                  <Text
                    style={composeTextStyle("bodyS")}
                    color={theme.textSecondary}
                  >
                    {secondary}
                  </Text>
                </ListItem.SupportingContent>
              </ListItem>
            </Box>
          ))}
        </Column>
      ) : null}
    </Column>
  );
}

function ScheduleFields({
  selection,
  onSelectionChange,
  customDays,
  onCustomDaysChange,
  valid,
  theme,
  iconSize,
  inheritedLabel,
  offLabel,
  hint,
  daysHint,
}: {
  selection: ScheduleSelection;
  onSelectionChange: (value: ScheduleSelection) => void;
  customDays: string;
  onCustomDaysChange: (value: string) => void;
  valid: boolean;
  theme: FormTheme;
  iconSize: number;
  inheritedLabel?: string;
  offLabel?: string;
  hint?: string;
  daysHint?: string;
}) {
  const { t } = useTranslation();
  const customDaysState = useNativeState(customDays);

  const rows = scheduleOptionRows(t, selection, { inheritedLabel, offLabel });

  return (
    <Column
      verticalArrangement={{ spacedBy: Spacing.md }}
      horizontalAlignment="start"
      modifiers={[fillMaxWidth()]}
    >
      <MenuField
        label={t("schedule.frequency.label")}
        value={rows.find((row) => row.selected)?.label ?? ""}
        theme={theme}
        iconSize={iconSize}
        items={rows}
        onSelect={onSelectionChange}
        hint={hint}
      />
      {selection === "custom" ? (
        <OutlinedTextField
          value={customDaysState}
          onValueChange={onCustomDaysChange}
          colors={fieldColors(theme)}
          keyboardOptions={{ keyboardType: "number" }}
          textStyle={DATA_STYLE}
          isError={!valid}
          singleLine
          modifiers={[
            fillMaxWidth(),
            semantics({
              contentDescription: [t("schedule.customDays"), daysHint]
                .filter(Boolean)
                .join(", "),
              mergeDescendants: true,
            }),
          ]}
        >
          <OutlinedTextField.Label>
            <Text>{t("schedule.customDays")}</Text>
          </OutlinedTextField.Label>
        </OutlinedTextField>
      ) : null}
    </Column>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  topBarHost: {
    width: "100%",
  },
  formScroll: {
    flex: 1,
    width: "100%",
  },
  formScrollContent: {
    flexGrow: 1,
  },
  formHost: {
    width: "100%",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  snackbar: {
    position: "absolute",
    left: Spacing.md,
    right: Spacing.md,
  },
});
