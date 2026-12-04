import {
  Box,
  Column,
  Host,
  RNHostView,
  Row,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import {
  align,
  background,
  clip,
  defaultMinSize,
  fillMaxWidth,
  height,
  onSizeChanged,
  padding,
  semantics,
  Shapes,
  weight,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { LinearGradient } from "expo-linear-gradient";
import {
  Image,
  PixelRatio,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useCallback, useState } from "react";

import {
  PlainIdentity,
  TimelineSection,
  WeightTrendSection,
} from "@/components/animal-detail-sections";
import type { AnimalDetailProps } from "@/components/animal-detail.types";
import {
  ComposeRingWidth,
  Radius,
  Spacing,
  type Theme,
} from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useAnimalDetail } from "@/hooks/use-animal-detail";
import { statA11yLabel, type Stat } from "@/utils/animal-detail-stats";
import { useTheme } from "@/hooks/use-theme";
import { useAnimalPhotoUri } from "@/utils/animal-photo-storage";

const GRADIENT_BAND_FRACTION = 0.55;

function hexToRgb(hex: string): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `${r},${g},${b}`;
}

function HeroScrim({
  bg,
  cardWidth,
  scrimHeight,
}: {
  bg: string;
  cardWidth: number;
  scrimHeight: number;
}) {
  const rgb = hexToRgb(bg);

  return (
    <Box
      modifiers={[width(cardWidth), height(scrimHeight), align("bottomStart")]}
    >
      <RNHostView modifiers={[width(cardWidth), height(scrimHeight)]}>
        <LinearGradient
          colors={[`rgba(${rgb}, 0)`, `rgba(${rgb}, 1)`]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ width: cardWidth, height: scrimHeight }}
        />
      </RNHostView>
    </Box>
  );
}

type StatBoxProps = {
  stat: Stat;
  theme: Theme;
  boxHeight: number;
  onNaturalHeight: (key: string, height: number) => void;
};

function StatBox({ stat, theme, boxHeight, onNaturalHeight }: StatBoxProps) {
  const ringWidth = ComposeRingWidth;
  const density = PixelRatio.get();
  const contentPx = Math.round(boxHeight * density);
  const ringPx = Math.round(ringWidth * density);
  const boxMinPx = contentPx + 2 * ringPx;
  return (
    <Column
      modifiers={[
        weight(1),
        ...(boxHeight > 0
          ? [defaultMinSize({ minHeight: boxMinPx / density })]
          : []),
        clip(Shapes.RoundedCorner(Radius.lg)),
        background(theme.border),
        padding(ringWidth, ringWidth, ringWidth, ringWidth),
        semantics({
          contentDescription: statA11yLabel(stat),
          mergeDescendants: true,
        }),
      ]}
    >
      <Column
        modifiers={[
          fillMaxWidth(),
          ...(boxHeight > 0
            ? [defaultMinSize({ minHeight: contentPx / density })]
            : []),
          clip(Shapes.RoundedCorner(Radius.lg - ringWidth)),
          background(theme.surface),
        ]}
      >
        <Column
          horizontalAlignment="start"
          verticalArrangement={{ spacedBy: Spacing["2xs"] }}
          modifiers={[
            onSizeChanged(({ height }) => onNaturalHeight(stat.key, height)),
            padding(Spacing.md, Spacing.md, Spacing.md, Spacing.md),
          ]}
        >
          <ComposeText
            style={{ ...composeTextStyle("label"), letterSpacing: 1.89 }}
            color={theme.textMuted}
            maxLines={2}
            overflow="ellipsis"
          >
            {stat.label.toUpperCase()}
          </ComposeText>
          <ComposeText
            style={composeTextStyle("data")}
            color={theme.text}
            maxLines={1}
            overflow="ellipsis"
          >
            {stat.value}
          </ComposeText>
          {stat.secondary ? (
            <ComposeText
              style={composeTextStyle("bodyS")}
              color={stat.secondaryColor ?? theme.textSecondary}
              minLines={2}
              maxLines={2}
              overflow="ellipsis"
            >
              {stat.secondary}
            </ComposeText>
          ) : null}
        </Column>
      </Column>
    </Column>
  );
}

function StatRow({ row, theme }: { row: Stat[]; theme: Theme }) {
  const [naturalHeights, setNaturalHeights] = useState<Record<string, number>>(
    {},
  );
  const onNaturalHeight = useCallback((key: string, value: number) => {
    setNaturalHeights((prev) =>
      prev[key] === value ? prev : { ...prev, [key]: value },
    );
  }, []);
  const boxHeight = Math.max(0, ...row.map((s) => naturalHeights[s.key] ?? 0));
  return (
    <Row
      verticalAlignment="top"
      horizontalArrangement={{ spacedBy: Spacing.md }}
      modifiers={[fillMaxWidth()]}
    >
      {row.map((stat) => (
        <StatBox
          key={stat.key}
          stat={stat}
          theme={theme}
          boxHeight={boxHeight}
          onNaturalHeight={onNaturalHeight}
        />
      ))}
    </Row>
  );
}

export function AnimalDetail({ animal, onAddActivity }: AnimalDetailProps) {
  const theme = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const photoUri = useAnimalPhotoUri(animal.photo ?? "");
  const detail = useAnimalDetail(animal);
  const { sex, identityLabel, statRows } = detail;
  const gradientBand = windowWidth * GRADIENT_BAND_FRACTION;

  return (
    <View>
      {animal.photo ? (
        <Host
          style={{ width: windowWidth, height: windowWidth }}
          matchContents={false}
        >
          <Box
            contentAlignment="bottomStart"
            modifiers={[width(windowWidth), height(windowWidth)]}
          >
            <RNHostView modifiers={[width(windowWidth), height(windowWidth)]}>
              <Image
                source={{ uri: photoUri }}
                style={styles.photo}
                resizeMode="cover"
                accessible
                accessibilityLabel={identityLabel}
                accessibilityIgnoresInvertColors
              />
            </RNHostView>

            <HeroScrim
              bg={theme.bg}
              cardWidth={windowWidth}
              scrimHeight={gradientBand}
            />

            <Column
              horizontalAlignment="start"
              verticalArrangement={{ spacedBy: Spacing["2xs"] }}
              modifiers={[
                width(windowWidth),
                padding(Spacing.md, 0, Spacing.md, Spacing.md),
                align("bottomStart"),
              ]}
            >
              <ComposeText
                style={composeTextStyle("display")}
                color={theme.text}
                maxLines={1}
                overflow="ellipsis"
              >
                {animal.name}
              </ComposeText>

              {animal.commonName ? (
                <ComposeText
                  style={composeTextStyle("bodyL")}
                  color={theme.textSecondary}
                  maxLines={1}
                  overflow="ellipsis"
                >
                  {animal.commonName}
                </ComposeText>
              ) : null}

              {animal.scientificName ? (
                <ComposeText
                  style={{ ...composeTextStyle("bodyS"), fontStyle: "italic" }}
                  color={theme.textSecondary}
                  maxLines={1}
                  overflow="ellipsis"
                >
                  {animal.scientificName}
                </ComposeText>
              ) : null}

              {sex ? (
                <ComposeText
                  style={composeTextStyle("bodyS")}
                  color={theme.textMuted}
                >
                  {sex}
                </ComposeText>
              ) : null}
            </Column>
          </Box>
        </Host>
      ) : (
        <PlainIdentity
          animal={animal}
          sex={sex}
          identityLabel={identityLabel}
        />
      )}

      <View style={styles.statGrid}>
        <Host
          style={styles.statHost}
          matchContents={{ horizontal: false, vertical: true }}
        >
          <Column
            verticalArrangement={{ spacedBy: Spacing.md }}
            modifiers={[fillMaxWidth()]}
          >
            {statRows.map((row) => (
              <StatRow key={row[0].key} row={row} theme={theme} />
            ))}
          </Column>
        </Host>
      </View>

      <WeightTrendSection {...detail} />

      <TimelineSection
        {...detail}
        animal={animal}
        onAddActivity={onAddActivity}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  statGrid: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  statHost: {
    width: "100%",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
});
