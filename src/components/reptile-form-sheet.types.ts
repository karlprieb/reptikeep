import type { ReptileSpecies } from "@/constants/reptile-species";
import type { Animal } from "@/state/animal";
import type { ScheduleSelection } from "@/utils/schedule";

export type ReptileFormSheetProps = {
  animal?: Animal;
};

export type SpeciesSuggestion = {
  species: ReptileSpecies;
  primary: string;
  secondary: string;
};

export type CareRoutineSectionProps = {
  title: string;
  hint: string;
  daysHint: string;
  inheritedLabel: string;
  offLabel: string;
  selection: ScheduleSelection;
  onSelectionChange: (selection: ScheduleSelection) => void;
  days: string;
  onDaysChange: (days: string) => void;
  valid: boolean;
  footer: string;
  scheduled: boolean;
  reminder: boolean;
  onReminderChange: (on: boolean) => void;
  reminderLabel: string;
  reminderA11yLabel: string;
  reminderHint: string;
};
