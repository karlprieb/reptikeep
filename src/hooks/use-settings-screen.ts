import { useValue } from "@legendapp/state/react";
import type { TFunction } from "i18next";
import { useMemo } from "react";
import { Linking } from "react-native";
import { useTranslation } from "react-i18next";

import {
  useCareScheduleEditor,
  type CareScheduleEditor,
} from "@/hooks/use-care-schedule-editor";
import { useReminderPermission } from "@/hooks/use-reminder-permission";
import { DEFECATION_TYPES } from "@/state/defecation";
import { defaults$, FEEDING_MEASURES } from "@/state/logging-defaults";
import { requestExactAlarmPermission } from "@/state/notifications";
import { reminders$ } from "@/state/reminders";
import {
  LANGUAGE_OPTIONS,
  setLanguage,
  settings$,
  type LanguageSetting,
} from "@/state/settings";
import { atClockTime, formatClockTime } from "@/utils/format-date";
import { defaultOptionRows, type OptionRow } from "@/utils/form-sheet-shared";
import { scheduleOptionRows } from "@/utils/schedule";
import { WEIGHT_UNITS } from "@/utils/weight-unit";

function defaultField<T extends string>(
  t: TFunction,
  label: string,
  hint: string,
  options: readonly T[],
  describe: (value: T) => string,
  value: T,
  set: (value: T) => void,
) {
  const { rows, summary } = defaultOptionRows(
    t,
    options,
    describe,
    undefined,
    value,
  );
  return {
    label,
    hint,
    options,
    describe,
    value,
    summary,
    rows: rows as OptionRow<T>[],
    onChange: (next: T | undefined) => {
      if (next) set(next);
    },
  };
}

function scheduleSection(t: TFunction, editor: CareScheduleEditor) {
  return {
    ...editor,
    frequencyLabel: t(`schedule.frequency.${editor.selection}`),
    frequencyRows: scheduleOptionRows(t, editor.selection),
  };
}

export function useSettingsScreen() {
  const { t } = useTranslation();
  const language = useValue(settings$.language);
  const globalDefaults = useValue(defaults$);
  const reminders = useValue(reminders$);
  const water = useCareScheduleEditor("water");
  const cleaning = useCareScheduleEditor("cleaning");
  const { exactAlarm, setExactAlarm } = useReminderPermission();

  const reminderDate = useMemo(
    () => atClockTime(new Date(), reminders.hour, reminders.minute),
    [reminders.hour, reminders.minute],
  );

  const languageRows: OptionRow<LanguageSetting>[] = LANGUAGE_OPTIONS.map(
    (option) => ({
      value: option.value,
      label: t(option.labelKey),
      selected: option.value === language,
    }),
  );
  const languageLabel =
    languageRows.find((row) => row.selected)?.label ??
    t("settings.followDevice");

  const exactAlarmGranted = exactAlarm === "granted";

  return {
    language,
    languageLabel,
    languageRows,
    setLanguage,
    defaults: {
      mealMeasure: defaultField(
        t,
        t("defaults.mealMeasure"),
        t("a11y.defaults.mealMeasure.hint"),
        FEEDING_MEASURES,
        (value) => t(`feedingForm.measure.${value}`),
        globalDefaults.mealMeasure,
        (value) => defaults$.mealMeasure.set(value),
      ),
      frozen: {
        label: t("defaults.frozen"),
        hint: t("a11y.defaults.frozen.hint"),
        summary: t(
          globalDefaults.frozen ? "defaults.frozenYes" : "defaults.frozenNo",
        ),
        value: globalDefaults.frozen,
        onChange: (value: boolean) => defaults$.frozen.set(value),
      },
      weightUnit: defaultField(
        t,
        t("defaults.weightUnit"),
        t("a11y.defaults.weightUnit.hint"),
        WEIGHT_UNITS,
        (value) => t(`feedingForm.units.${value}`),
        globalDefaults.weightUnit,
        (value) => defaults$.weightUnit.set(value),
      ),
      poopType: defaultField(
        t,
        t("defaults.poopType"),
        t("a11y.defaults.poopType.hint"),
        DEFECATION_TYPES,
        (value) => t(`timeline.poop.${value}`),
        globalDefaults.poopType,
        (value) => defaults$.poopType.set(value),
      ),
    },
    reminderDate,
    reminderTimeLabel: formatClockTime(reminders.hour, reminders.minute),
    setReminderTime: (date: Date) =>
      reminders$.assign({ hour: date.getHours(), minute: date.getMinutes() }),
    birthdays: reminders.birthdays,
    setBirthdays: (value: boolean) => reminders$.birthdays.set(value),
    water: scheduleSection(t, water),
    cleaning: scheduleSection(t, cleaning),
    exactAlarm: exactAlarm
      ? {
          title: t("reminders.exactAlarm.title"),
          value: t(
            exactAlarmGranted
              ? "reminders.exactAlarm.on"
              : "reminders.exactAlarm.off",
          ),
          hint: t(
            exactAlarmGranted
              ? "a11y.reminders.openSettings.hint"
              : "a11y.reminders.exactAlarm.hint",
          ),
          onPress: () => {
            if (exactAlarmGranted) void Linking.openSettings();
            else void requestExactAlarmPermission().then(setExactAlarm);
          },
        }
      : undefined,
  };
}
