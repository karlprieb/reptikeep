import {
  Box,
  Column,
  Host,
  Icon,
  RNHostView,
  Row,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  align,
  alpha,
  background,
  clip,
  height,
  matchParentSize,
  padding,
  Shapes,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { LinearGradient } from "expo-linear-gradient";
import { memo } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

import type { AnimalCardProps } from "@/components/animal-card.types";
import { Radius, Spacing } from "@/constants/theme";
import {
  composeSexSymbolStyle,
  composeTextStyle,
} from "@/constants/type-font-compose";
import { useAnimalCard } from "@/hooks/use-animal-card";

const SCRIM_COLOR = "14,9,4";
const SCRIM_MAX_ALPHA = 0.92;
const ICON_MAX_SCALE = 2;

const CARE_ICONS = {
  feed: require("@/assets/images/icons/restaurant.xml"),
  water: require("@/assets/images/icons/water-drop.xml"),
  cleaning: require("@/assets/images/icons/sparkle.xml"),
} as const;

export type { AnimalCardProps };

function PhotoScrim({
  cardWidth,
  scrimHeight,
}: {
  cardWidth: number;
  scrimHeight: number;
}) {
  return (
    <Box
      modifiers={[width(cardWidth), height(scrimHeight), align("bottomStart")]}
    >
      <RNHostView modifiers={[matchParentSize()]}>
        <LinearGradient
          colors={[
            `rgba(${SCRIM_COLOR}, 0)`,
            `rgba(${SCRIM_COLOR}, ${SCRIM_MAX_ALPHA})`,
          ]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.scrimGradient}
        />
      </RNHostView>
    </Box>
  );
}

const TASK_ICONS = CARE_ICONS;

function AnimalCardBase({
  width: cardWidth,
  height: cardHeight,
  theme,
  placeholderLayout = "grid",
  onPress,
  ...props
}: AnimalCardProps) {
  const { animal } = props;
  const { fontScale } = useWindowDimensions();
  const iconSize = Spacing.md * Math.min(fontScale, ICON_MAX_SCALE);
  const {
    photoUri,
    isPlaceholder,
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
    >
      <Host
        style={{ width: cardWidth, height: cardHeight }}
        matchContents={false}
      >
        <Box
          contentAlignment="topStart"
          modifiers={[
            width(cardWidth),
            height(cardHeight),
            clip(Shapes.RoundedCorner(Radius.md)),
          ]}
        >
          {animal.photo ? (
            <RNHostView modifiers={[matchParentSize()]}>
              <Image
                source={{ uri: photoUri }}
                style={styles.photo}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            </RNHostView>
          ) : (
            <Box
              modifiers={[matchParentSize(), background(theme.surfaceSunken)]}
            />
          )}

          {isPlaceholder ? (
            <Text
              style={composeTextStyle("displayXl")}
              color={theme.textMuted}
              modifiers={[
                alpha(0.36),
                padding(Spacing.lg, Spacing.lg, Spacing.lg, 0),
                align(
                  placeholderLayout === "compact" ? "centerEnd" : "topCenter",
                ),
              ]}
            >
              {monogram}
            </Text>
          ) : (
            <PhotoScrim cardWidth={cardWidth} scrimHeight={cardHeight / 1.5} />
          )}

          <Column
            modifiers={[
              width(cardWidth),
              padding(Spacing.md, Spacing.sm, Spacing.md, 0),
              align("topStart"),
            ]}
            verticalArrangement={{ spacedBy: Spacing["2xs"] }}
          >
            {overdueTasks.length > 0 ? (
              overdueTasks.map((task) => (
                <Row
                  key={task.id}
                  verticalAlignment="center"
                  horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
                  modifiers={[
                    clip(Shapes.RoundedCorner(Radius.pill)),
                    background(theme.dangerSurface),
                    padding(
                      Spacing.xs,
                      Spacing["2xs"],
                      Spacing.xs,
                      Spacing["2xs"],
                    ),
                  ]}
                >
                  <Icon
                    source={TASK_ICONS[task.id]}
                    tint={theme.danger}
                    size={iconSize}
                  />
                  <Text
                    style={composeTextStyle("bodyS")}
                    color={theme.danger}
                    maxLines={2}
                    overflow="ellipsis"
                  >
                    {task.label}
                  </Text>
                </Row>
              ))
            ) : (
              <Row
                verticalAlignment="center"
                horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
              >
                <Icon
                  source={CARE_ICONS.feed}
                  tint={feedingColor}
                  size={iconSize}
                />
                <Text
                  style={composeTextStyle("bodyS")}
                  color={feedingColor}
                  maxLines={2}
                  overflow="ellipsis"
                >
                  {feeding.line}
                </Text>
              </Row>
            )}
          </Column>

          <Column
            modifiers={[
              width(cardWidth),
              padding(Spacing.md, 0, Spacing.md, Spacing.md),
              align("bottomStart"),
            ]}
            verticalArrangement={{ spacedBy: Spacing["2xs"] }}
          >
            <Text
              style={composeTextStyle("title")}
              color={titleColor}
              maxLines={1}
              overflow="ellipsis"
            >
              {animal.name}
              {symbol ? (
                <Text
                  style={composeSexSymbolStyle("title")}
                >{` ${symbol}`}</Text>
              ) : null}
            </Text>

            {animal.commonName ? (
              <Text
                style={composeTextStyle("body")}
                color={subtitleColor}
                maxLines={2}
                overflow="ellipsis"
              >
                {animal.commonName}
              </Text>
            ) : null}

            {animal.scientificName ? (
              <Text
                style={{ ...composeTextStyle("bodyS"), fontStyle: "italic" }}
                color={subtitleColor}
                maxLines={1}
                overflow="ellipsis"
              >
                {animal.scientificName}
              </Text>
            ) : null}
          </Column>
        </Box>
      </Host>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: "100%",
    height: "100%",
  },
  scrimGradient: {
    width: "100%",
    height: "100%",
  },
});

export const AnimalCard = memo(AnimalCardBase);
