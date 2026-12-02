import {
  Button,
  DatePicker,
  Form,
  Host,
  Picker,
  Section,
  Text,
  Toggle,
} from "@expo/ui/swift-ui";
import {
  accessibilityHint,
  datePickerStyle,
  foregroundStyle,
  listRowBackground,
  pickerStyle,
  tag,
} from "@expo/ui/swift-ui/modifiers";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import { DefaultPicker, useFormModifiers } from "@/components/form-sheet";
import { PageHeader } from "@/components/page-header";
import { ScheduleFields } from "@/components/schedule-fields";
import { useSettingsScreen } from "@/hooks/use-settings-screen";
import { useTheme } from "@/hooks/use-theme";
import type { LanguageSetting } from "@/state/settings";

export default function SettingsScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const formModifiers = useFormModifiers();
  const settings = useSettingsScreen();
  const { defaults, water, cleaning } = settings;

  return (
    <>
      <Host style={styles.host} useViewportSizeMeasurement>
        <Form modifiers={formModifiers.form}>
          <Section
            header={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("defaults.section")}
              </Text>
            }
            footer={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("defaults.globalFooter")}
              </Text>
            }
          >
            <DefaultPicker {...defaults.mealMeasure} />
            <Toggle
              label={defaults.frozen.label}
              isOn={defaults.frozen.value}
              onIsOnChange={defaults.frozen.onChange}
              modifiers={[
                listRowBackground(theme.surface),
                accessibilityHint(defaults.frozen.hint),
              ]}
            />
            <DefaultPicker {...defaults.weightUnit} />
            <DefaultPicker {...defaults.poopType} />
          </Section>

          <Section
            header={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("reminders.settings.section")}
              </Text>
            }
            footer={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("reminders.settings.footer")}
              </Text>
            }
          >
            <DatePicker
              title={t("reminders.settings.time")}
              selection={settings.reminderDate}
              displayedComponents={["hourAndMinute"]}
              onDateChange={settings.setReminderTime}
              modifiers={[
                datePickerStyle("compact"),
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.reminders.time.hint")),
              ]}
            />
            <Toggle
              label={t("reminders.settings.birthdays")}
              isOn={settings.birthdays}
              onIsOnChange={settings.setBirthdays}
              modifiers={[
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.reminders.birthdays.hint")),
              ]}
            />
          </Section>

          <Section
            header={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("waterSchedule.section")}
              </Text>
            }
            footer={
              <Text
                modifiers={[
                  foregroundStyle(
                    water.valid ? theme.textSecondary : theme.danger,
                  ),
                ]}
              >
                {water.valid
                  ? t("waterSchedule.globalFooter")
                  : t("schedule.invalidDays")}
              </Text>
            }
          >
            <Toggle
              label={t("waterSchedule.enabled")}
              isOn={Boolean(water.schedule)}
              onIsOnChange={water.setEnabled}
              modifiers={[
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.waterSchedule.enabled.hint")),
              ]}
            />
            {water.schedule ? (
              <ScheduleFields
                subject={t("waterSchedule.section")}
                hint={t("a11y.waterSchedule.frequency.hint")}
                daysHint={t("a11y.waterSchedule.customDays.hint")}
                selection={water.selection}
                onSelectionChange={water.setSelection}
                customDays={water.days}
                onCustomDaysChange={water.setDays}
              />
            ) : null}
          </Section>

          <Section
            header={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("cleaningSchedule.section")}
              </Text>
            }
            footer={
              <Text
                modifiers={[
                  foregroundStyle(
                    cleaning.valid ? theme.textSecondary : theme.danger,
                  ),
                ]}
              >
                {cleaning.valid
                  ? t("cleaningSchedule.globalFooter")
                  : t("schedule.invalidDays")}
              </Text>
            }
          >
            <Toggle
              label={t("cleaningSchedule.enabled")}
              isOn={Boolean(cleaning.schedule)}
              onIsOnChange={cleaning.setEnabled}
              modifiers={[
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.cleaningSchedule.enabled.hint")),
              ]}
            />
            {cleaning.schedule ? (
              <ScheduleFields
                subject={t("cleaningSchedule.section")}
                hint={t("a11y.cleaningSchedule.frequency.hint")}
                daysHint={t("a11y.cleaningSchedule.customDays.hint")}
                selection={cleaning.selection}
                onSelectionChange={cleaning.setSelection}
                customDays={cleaning.days}
                onCustomDaysChange={cleaning.setDays}
              />
            ) : null}
          </Section>

          <Section
            header={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("settings.general")}
              </Text>
            }
            footer={
              <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                {t("settings.subtitle")}
              </Text>
            }
          >
            <Picker
              label={t("settings.language")}
              systemImage="globe"
              selection={settings.language}
              onSelectionChange={(value) =>
                settings.setLanguage(value as LanguageSetting)
              }
              modifiers={[
                pickerStyle("menu"),
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.language.hint")),
              ]}
            >
              {settings.languageRows.map((row) => (
                <Text key={row.value} modifiers={[tag(row.value)]}>
                  {row.label}
                </Text>
              ))}
            </Picker>
            <Button
              label={t("backup.title")}
              systemImage="arrow.triangle.2.circlepath"
              onPress={() => router.push("/backup-restore" as never)}
              modifiers={[
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.backup.open")),
              ]}
            />
          </Section>

          <Section>
            <Button
              label={t("about.title")}
              systemImage="info.circle"
              onPress={() => router.push("/about")}
              modifiers={[
                listRowBackground(theme.surface),
                accessibilityHint(t("a11y.about.openHint")),
              ]}
            />
          </Section>
        </Form>
      </Host>
      <PageHeader title={t("settings.title")} />
    </>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
});
