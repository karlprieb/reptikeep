import { FilterChip, Host, Icon, Row, Text } from "@expo/ui/jetpack-compose";
import {
  horizontalScroll,
  semantics,
} from "@expo/ui/jetpack-compose/modifiers";
import { StyleSheet } from "react-native";

import type { ActivityTypeFilterProps } from "@/components/activity-type-filter.types";
import { ActivityIcons } from "@/constants/activity-icons";
import { CategoryColors, Spacing } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useActivityTypeFilter } from "@/hooks/use-activity-type-filter";
import { useTheme } from "@/hooks/use-theme";
import { joinA11y } from "@/utils/a11y";

import LIST_ICON from "@/assets/images/icons/list.xml";

export type { ActivityTypeFilterProps };

export function ActivityTypeFilter(props: ActivityTypeFilterProps) {
  const theme = useTheme();
  const chips = useActivityTypeFilter(props);

  const chipColors = {
    containerColor: theme.surface,
    labelColor: theme.text,
    iconColor: theme.textMuted,
    selectedContainerColor: theme.primary,
    selectedLabelColor: theme.onPrimary,
    selectedLeadingIconColor: theme.onPrimary,
  };

  return (
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: Spacing.xs }}
        modifiers={[horizontalScroll()]}
      >
        {chips.map(({ key, type, label, hint, selected, onPress }) => (
          <FilterChip
            key={key}
            selected={selected}
            onClick={onPress}
            colors={chipColors}
            border={selected ? undefined : { color: theme.border }}
            modifiers={[
              semantics({
                contentDescription: joinA11y([label, hint]),
                mergeDescendants: true,
              }),
            ]}
          >
            <FilterChip.Label>
              <Text style={composeTextStyle("bodyS")}>{label}</Text>
            </FilterChip.Label>
            <FilterChip.LeadingIcon>
              {type ? (
                <Icon
                  source={ActivityIcons[type]}
                  tint={selected ? theme.onPrimary : CategoryColors[type]}
                  size={18}
                />
              ) : (
                <Icon source={LIST_ICON} size={18} />
              )}
            </FilterChip.LeadingIcon>
          </FilterChip>
        ))}
      </Row>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    width: "100%",
  },
});
