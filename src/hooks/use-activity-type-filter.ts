import { useTranslation } from "react-i18next";

import type { ActivityTypeFilterProps } from "@/components/activity-type-filter.types";
import type { ActivityType } from "@/constants/theme";

export type ActivityTypeChip = {
  key: string;
  type: ActivityType | null;
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
};

export function useActivityTypeFilter({
  types,
  selected,
  onSelect,
}: ActivityTypeFilterProps): ActivityTypeChip[] {
  const { t } = useTranslation();
  const hint = t("timeline.filter.hint");

  return [
    {
      key: "all",
      type: null,
      label: t("timeline.filter.all"),
      hint: t("timeline.filter.allHint"),
      selected: selected === null,
      onPress: () => onSelect(null),
    },
    ...types.map((type) => ({
      key: type,
      type,
      label: t(`activity.type.${type}`),
      hint,
      selected: selected === type,
      onPress: () => onSelect(selected === type ? null : type),
    })),
  ];
}
