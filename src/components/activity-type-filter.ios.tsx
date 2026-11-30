import { HStack, Host, Image, ScrollView, Text } from "@expo/ui/swift-ui";
import {
  accessibilityAddTraits,
  accessibilityElement,
  accessibilityHint,
  accessibilityLabel,
  background,
  clipShape,
  contentShape,
  foregroundStyle,
  lineLimit,
  onTapGesture,
  padding,
  shapes,
  strokeBorder,
} from "@expo/ui/swift-ui/modifiers";
import { StyleSheet } from "react-native";

import type { ActivityTypeFilterProps } from "@/components/activity-type-filter.types";
import {
  ActivitySymbols,
  CategoryColors,
  Spacing,
  type SFSymbolName,
  type Theme,
} from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useActivityTypeFilter } from "@/hooks/use-activity-type-filter";
import { useTheme } from "@/hooks/use-theme";

export type { ActivityTypeFilterProps };

type ChipProps = {
  label: string;
  hint: string;
  symbol: SFSymbolName;
  symbolColor: string;
  selected: boolean;
  theme: Theme;
  onPress: () => void;
};

function Chip({
  label,
  hint,
  symbol,
  symbolColor,
  selected,
  theme,
  onPress,
}: ChipProps) {
  return (
    <HStack
      spacing={Spacing["2xs"]}
      modifiers={[
        padding({ vertical: Spacing.xs, horizontal: Spacing.sm }),
        background(selected ? theme.primary : theme.surface),
        clipShape("capsule"),
        ...(selected
          ? []
          : [
              strokeBorder({
                color: theme.border,
                style: { lineWidth: StyleSheet.hairlineWidth },
                shape: "capsule",
              }),
            ]),
        contentShape(shapes.capsule()),
        onTapGesture(onPress),
        accessibilityElement("combine"),
        accessibilityAddTraits(
          selected ? ["isButton", "isSelected"] : ["isButton"],
        ),
        accessibilityLabel(label),
        accessibilityHint(hint),
      ]}
    >
      <Image
        systemName={symbol}
        modifiers={[
          typeFont("bodyS"),
          foregroundStyle(selected ? theme.onPrimary : symbolColor),
        ]}
      />
      <Text
        modifiers={[
          typeFont("bodyS"),
          foregroundStyle(selected ? theme.onPrimary : theme.text),
          lineLimit(1),
        ]}
      >
        {label}
      </Text>
    </HStack>
  );
}

export function ActivityTypeFilter(props: ActivityTypeFilterProps) {
  const theme = useTheme();
  const chips = useActivityTypeFilter(props);

  return (
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <ScrollView axes="horizontal" showsIndicators={false}>
        <HStack spacing={Spacing.xs}>
          {chips.map(({ key, type, ...chip }) => (
            <Chip
              key={key}
              {...chip}
              symbol={type ? ActivitySymbols[type] : "list.bullet"}
              symbolColor={type ? CategoryColors[type] : theme.textMuted}
              theme={theme}
            />
          ))}
        </HStack>
      </ScrollView>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    width: "100%",
  },
});
