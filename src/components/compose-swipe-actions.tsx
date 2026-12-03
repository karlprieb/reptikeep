import { Box, Column, Icon, Text } from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  fillMaxSize,
} from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ReactNode } from "react";
import type { ImageSourcePropType } from "react-native";

import { Spacing } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";

type SwipeActionsNativeProps = {
  revealWidth?: number;
  closeToken: number;
  children?: ReactNode;
};

const SwipeActionsNativeView = requireNativeView<SwipeActionsNativeProps>(
  "ExpoUI",
  "SwipeActionsView",
);

const SlotView = requireNativeView<{
  slotName: string;
  children?: ReactNode;
}>("ExpoUI", "SlotView");

/**
 * A row that reveals action panels behind its content when swiped
 * horizontally. Android counterpart of `@expo/ui`'s SwiftUI `SwipeActions`.
 */
export function SwipeActions({
  children,
  revealWidth,
  closeToken,
}: {
  children?: ReactNode;
  revealWidth?: number;
  closeToken: number;
}) {
  return (
    <SwipeActionsNativeView revealWidth={revealWidth} closeToken={closeToken}>
      {children}
    </SwipeActionsNativeView>
  );
}

/**
 * The action panel revealed when the user swipes from an edge of a
 * `SwipeActions` row.
 */
export function Actions({
  edge = "trailing",
  children,
}: {
  edge?: "leading" | "trailing";
  children?: ReactNode;
}) {
  return (
    <SlotView
      slotName={edge === "leading" ? "leadingActions" : "trailingActions"}
    >
      {children}
    </SlotView>
  );
}

export const SWIPE_ACTION_WIDTH = 96;

/**
 * The action panel revealed behind a `SwipeActions` row. Sizes itself to
 * the native reveal slot, so it always matches the row height and
 * `revealWidth`.
 */
export function SwipeActionButton({
  icon,
  label,
  backgroundColor: bg,
  contentColor,
  onPress,
}: {
  icon: ImageSourcePropType;
  label: string;
  backgroundColor: string;
  contentColor: string;
  onPress: () => void;
}) {
  return (
    <Box
      contentAlignment="center"
      modifiers={[fillMaxSize(), background(bg), clickable(onPress)]}
    >
      <Column
        horizontalAlignment="center"
        verticalArrangement={{ spacedBy: Spacing["2xs"] }}
      >
        <Icon source={icon} tint={contentColor} size={20} />
        <Text style={composeTextStyle("bodyS")} color={contentColor}>
          {label}
        </Text>
      </Column>
    </Box>
  );
}
