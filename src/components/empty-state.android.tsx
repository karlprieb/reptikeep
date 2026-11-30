import { Button, Column, Host, Icon, Text } from "@expo/ui/jetpack-compose";
import {
  fillMaxWidth,
  padding,
  semantics,
} from "@expo/ui/jetpack-compose/modifiers";
import { StyleSheet } from "react-native";

import type { EmptyStateProps } from "@/components/empty-state.types";
import { Spacing } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useTheme } from "@/hooks/use-theme";
import { joinA11y } from "@/utils/a11y";

export type { EmptyStateProps };

const ICON_SIZE = 48;

export function EmptyStateContent({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <Column
      horizontalAlignment="center"
      verticalArrangement={{ spacedBy: Spacing.sm }}
      modifiers={[
        fillMaxWidth(),
        padding(Spacing.lg, Spacing.md, Spacing.lg, Spacing.md),
      ]}
    >
      {icon ? (
        <Icon source={icon} tint={theme.textMuted} size={ICON_SIZE} />
      ) : null}
      <Text
        style={composeTextStyle("heading")}
        color={theme.text}
        modifiers={[padding(0, Spacing.sm, 0, 0)]}
      >
        {title}
      </Text>
      <Text style={composeTextStyle("body")} color={theme.textSecondary}>
        {description}
      </Text>
      {action ? (
        <Button
          onClick={action.onPress}
          colors={{
            containerColor: theme.primary,
            contentColor: theme.onPrimary,
          }}
          modifiers={[
            padding(0, Spacing.sm, 0, 0),
            semantics({
              contentDescription: joinA11y([
                action.accessibilityLabel ?? action.label,
                action.accessibilityHint,
              ]),
              role: "button",
              mergeDescendants: true,
            }),
          ]}
        >
          <Text style={composeTextStyle("body")} color={theme.onPrimary}>
            {action.label}
          </Text>
        </Button>
      ) : null}
    </Column>
  );
}

export function EmptyState(props: EmptyStateProps) {
  return (
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <EmptyStateContent {...props} />
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    width: "100%",
  },
});
