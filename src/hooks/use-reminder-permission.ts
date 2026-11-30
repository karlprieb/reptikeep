import { useValue } from "@legendapp/state/react";
import { useEffect, useState } from "react";
import { AppState, Linking, Platform } from "react-native";
import { useTranslation } from "react-i18next";

import {
  dismissExactAlarmPrompt,
  exactAlarmPrompt$,
} from "@/state/exact-alarm-prompt";
import {
  exactAlarmPermission,
  reminderPermission,
  requestExactAlarmPermission,
  requestReminderPermission,
  rescheduleSoon,
  type ExactAlarmPermission,
  type ReminderPermission,
} from "@/state/notifications";
import { reminders$ } from "@/state/reminders";
import { formatClockTime } from "@/utils/format-date";

export function useReminderPermission() {
  const { t } = useTranslation();
  const [permission, setPermission] = useState<ReminderPermission>();
  const [exactAlarm, setExactAlarm] = useState<ExactAlarmPermission>();
  const exactAlarmDismissed = useValue(exactAlarmPrompt$.dismissed);
  const reminderTime = useValue(reminders$);

  useEffect(() => {
    const read = () => {
      void reminderPermission().then(setPermission);
      if (Platform.OS === "android")
        void exactAlarmPermission().then(setExactAlarm);
    };
    read();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") read();
    });

    return () => subscription.remove();
  }, []);

  const blocked = permission === "blocked";
  const time = formatClockTime(reminderTime.hour, reminderTime.minute);

  const notice = {
    visible: permission !== undefined && permission !== "granted",
    blocked,
    body: blocked
      ? t("reminders.permission.blocked")
      : t("reminders.permission.ask", { time }),
    label: blocked
      ? t("reminders.permission.openSettings")
      : t("reminders.permission.action"),
    hint: blocked
      ? t("a11y.reminders.openSettings.hint")
      : t("a11y.reminders.allow.hint"),
    onPress: () => {
      if (blocked) void Linking.openSettings();
      else
        void requestReminderPermission().then((next) => {
          setPermission(next);
          if (next === "granted") rescheduleSoon();
        });
    },
  };

  const exactAlarmNotice = {
    visible: exactAlarm === "denied" && !exactAlarmDismissed,
    onPress: () => {
      void requestExactAlarmPermission().then((next) => {
        setExactAlarm(next);
        if (next === "granted") rescheduleSoon();
      });
    },
    onDismiss: dismissExactAlarmPrompt,
  };

  return { permission, notice, exactAlarm, setExactAlarm, exactAlarmNotice };
}
