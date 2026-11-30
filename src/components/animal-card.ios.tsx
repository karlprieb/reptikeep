import {
  Host,
  HStack,
  Image,
  Rectangle,
  Text,
  VStack,
  ZStack,
} from "@expo/ui/swift-ui";
import {
  accessibilityHidden,
  accessibilityHint,
  accessibilityLabel,
  aspectRatio,
  background,
  clipShape,
  cornerRadius,
  foregroundStyle,
  frame,
  glassEffect,
  italic,
  lineLimit,
  opacity,
  padding,
  resizable,
} from "@expo/ui/swift-ui/modifiers";
import { memo } from "react";
import { Pressable, StyleSheet, useWindowDimensions } from "react-native";

import type { AnimalCardProps } from "@/components/animal-card.types";
import {
  ActivitySymbols,
  Radius,
  Spacing,
  type SFSymbolName,
} from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useAnimalCard } from "@/hooks/use-animal-card";
import type { OverdueTaskId } from "@/utils/animal-card-model";

const SCRIM_GRADIENT_COLORS = ["rgba(14, 9, 4, 1)", "rgba(14, 9, 4, 0)"];
const ICON_MAX_SCALE = 2;

export type { AnimalCardProps };

const TASK_ICONS: Record<OverdueTaskId, SFSymbolName> = {
  feed: ActivitySymbols.feed,
  water: "drop.fill",
  cleaning: "sparkles",
};

function AnimalCardBase({
  width,
  height,
  theme,
  placeholderLayout = "grid",
  onPress,
  ...props
}: AnimalCardProps) {
  const { animal } = props;
  const { fontScale } = useWindowDimensions();
  const iconWidth = Spacing.md * Math.min(fontScale, ICON_MAX_SCALE);
  const {
    photoUri,
    monogram,
    symbol,
    label,
    hint,
    titleColor,
    subtitleColor,
    feeding,
    feedingColor,
    overdueTasks,
  } = useAnimalCard(props, theme);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      style={({ pressed }) => (pressed ? styles.pressed : undefined)}
    >
      <Host style={{ width, height }} matchContents={false}>
        <ZStack
          alignment="bottomLeading"
          modifiers={[
            frame({ width, height }),
            cornerRadius(Radius.lg),
            accessibilityLabel(label),
            accessibilityHint(hint),
          ]}
        >
          {animal.photo ? (
            <>
              <Image
                uiImage={photoUri}
                modifiers={[
                  resizable(),
                  aspectRatio({ contentMode: "fill" }),
                  frame({ width, height }),
                ]}
              />
              <Rectangle
                modifiers={[
                  frame({ width, height: height / 1.5 }),
                  foregroundStyle({
                    type: "linearGradient",
                    colors: SCRIM_GRADIENT_COLORS,
                    startPoint: { x: 0.5, y: 1 },
                    endPoint: { x: 0.5, y: 0 },
                  }),
                ]}
              />
            </>
          ) : (
            <>
              <Rectangle
                modifiers={[
                  frame({ width, height }),
                  foregroundStyle(theme.surfaceSunken),
                ]}
              />
              <Text
                modifiers={[
                  typeFont("displayXl"),
                  foregroundStyle(theme.textMuted),
                  opacity(0.36),
                  padding({ horizontal: Spacing.lg, top: Spacing.lg }),
                  frame({
                    width,
                    height,
                    alignment:
                      placeholderLayout === "compact" ? "trailing" : "top",
                  }),
                  accessibilityHidden(true),
                ]}
              >
                {monogram}
              </Text>
            </>
          )}

          <VStack
            alignment="leading"
            spacing={Spacing["2xs"]}
            modifiers={[
              padding({ horizontal: Spacing.md, top: Spacing.sm }),
              frame({ width, height, alignment: "topLeading" }),
              accessibilityHidden(true),
            ]}
          >
            {overdueTasks.length > 0 ? (
              <VStack alignment="leading" spacing={Spacing["2xs"]}>
                {overdueTasks.map((task) => (
                  <HStack
                    key={task.id}
                    spacing={Spacing["2xs"]}
                    modifiers={[
                      padding({
                        vertical: Spacing["2xs"],
                        horizontal: Spacing.xs,
                      }),
                      ...(animal.photo
                        ? [
                            glassEffect({
                              glass: {
                                variant: "regular",
                                tint: theme.dangerSurface,
                              },
                              shape: "capsule",
                            }),
                          ]
                        : [
                            background(theme.dangerSurface),
                            clipShape("capsule"),
                          ]),
                    ]}
                  >
                    <Image
                      systemName={TASK_ICONS[task.id]}
                      modifiers={[
                        typeFont("bodyS"),
                        foregroundStyle(theme.danger),
                        frame({ width: iconWidth, alignment: "leading" }),
                      ]}
                    />
                    <Text
                      testID={`animal-card-overdue-${task.id}`}
                      modifiers={[
                        typeFont("bodyS"),
                        foregroundStyle(theme.danger),
                        lineLimit(2),
                      ]}
                    >
                      {task.label}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            ) : (
              <HStack
                spacing={Spacing["2xs"]}
                modifiers={[padding({ top: Spacing["2xs"] })]}
              >
                <Image
                  systemName={feeding.icon}
                  modifiers={[
                    typeFont("bodyS"),
                    foregroundStyle(feedingColor),
                    frame({ width: iconWidth, alignment: "leading" }),
                  ]}
                />
                <Text
                  modifiers={[
                    typeFont("bodyS"),
                    foregroundStyle(feedingColor),
                    lineLimit(2),
                  ]}
                >
                  {feeding.line}
                </Text>
              </HStack>
            )}
          </VStack>

          <VStack
            alignment="leading"
            spacing={Spacing["2xs"]}
            modifiers={[
              padding({ horizontal: Spacing.md, bottom: Spacing.md }),
              frame({ width, height, alignment: "bottomLeading" }),
            ]}
          >
            <HStack spacing={Spacing["2xs"]}>
              <Text
                modifiers={[
                  typeFont("title"),
                  foregroundStyle(titleColor),
                  lineLimit(1),
                ]}
              >
                {animal.name}
              </Text>
              {symbol ? (
                <Text
                  modifiers={[
                    typeFont("title", { systemFace: true }),
                    foregroundStyle(titleColor),
                  ]}
                >
                  {symbol}
                </Text>
              ) : null}
            </HStack>

            {animal.commonName ? (
              <Text
                modifiers={[
                  typeFont("body"),
                  foregroundStyle(subtitleColor),
                  lineLimit(2),
                ]}
              >
                {animal.commonName}
              </Text>
            ) : null}

            {animal.scientificName ? (
              <Text
                modifiers={[
                  typeFont("bodyS"),
                  foregroundStyle(subtitleColor),
                  italic(),
                  lineLimit(1),
                ]}
              >
                {animal.scientificName}
              </Text>
            ) : null}
          </VStack>
        </ZStack>
      </Host>
    </Pressable>
  );
}

export const AnimalCard = memo(AnimalCardBase);

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.72,
  },
});
