import type { Theme } from "@/constants/theme";
import type { Animal } from "@/state/animal";
import type { CareSchedule } from "@/state/care-schedule";

export type AnimalCardProps = {
  animal: Animal;
  width: number;
  height: number;
  theme: Theme;
  lastFedAt?: string;
  waterSchedule?: CareSchedule;
  lastWaterChangeAt?: string;
  cleaningSchedule?: CareSchedule;
  lastCleanAt?: string;
  placeholderLayout?: "compact" | "grid";
  onPress: () => void;
};
