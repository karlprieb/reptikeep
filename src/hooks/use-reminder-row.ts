import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { DueState } from "@/hooks/use-reminders-data";
import type { CareReminder } from "@/utils/care-reminders";
import { formatAbsoluteDate } from "@/utils/format-date";
import { joinA11y } from "@/utils/a11y";
import { markRoutineDone, routineHref } from "@/utils/reminder-actions";

export function useReminderRow(reminder: CareReminder, state: DueState) {
  const { t } = useTranslation();
  const [alreadyDone, setAlreadyDone] = useState(false);
  const { animalId, animalName, routine } = reminder;
  const routineLabel = t(`reminders.routine.${routine}`);
  const dueText = formatAbsoluteDate(reminder.dueOn);

  return {
    routineLabel,
    dueText,
    rowLabel: joinA11y([animalName, routineLabel, state.text, dueText]),
    rowHint: t("a11y.reminders.row.hint"),
    doneLabel: t(`a11y.reminders.done.${routine}.label`, { animalName }),
    doneHint: t(`a11y.reminders.done.${routine}.hint`),
    alreadyDone,
    setAlreadyDone,
    alreadyDoneTitle: t("reminders.alreadyDone.title"),
    alreadyDoneMessage: t(`reminders.alreadyDone.${routine}`, { animalName }),
    alreadyDoneDismiss: t("reminders.alreadyDone.dismiss"),
    dismissAlreadyDone: () => setAlreadyDone(false),
    markDone: () => {
      if (!markRoutineDone(animalId, routine)) setAlreadyDone(true);
    },
    openDetail: () => router.push(routineHref(reminder)),
    openEdit: () => router.push(`/animal/${animalId}/edit`),
  };
}
