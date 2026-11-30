import type { ActivityType } from "@/constants/theme";

export type ActivityTypeFilterProps = {
  types: ActivityType[];
  selected: ActivityType | null;
  onSelect: (type: ActivityType | null) => void;
};
