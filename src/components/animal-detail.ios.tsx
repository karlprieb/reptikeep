import {
  HStack,
  Host,
  Image,
  Rectangle,
  Text,
  VStack,
  ZStack,
} from "@expo/ui/swift-ui";
import {
  accessibilityElement,
  accessibilityLabel,
  aspectRatio,
  background,
  clipped,
  clipShape,
  fixedSize,
  foregroundStyle,
  frame,
  italic,
  lineLimit,
  minimumScaleFactor,
  padding,
  resizable,
  strokeBorder,
} from "@expo/ui/swift-ui/modifiers";
import { StyleSheet, View, useWindowDimensions } from "react-native";

import {
  PlainIdentity,
  TimelineSection,
  WeightTrendSection,
} from "@/components/animal-detail-sections";
import type { AnimalDetailProps } from "@/components/animal-detail.types";
import { Radius, Spacing, type Theme } from "@/constants/theme";
import { typeFont, typeStyle } from "@/constants/type-font";
import { useAnimalDetail } from "@/hooks/use-animal-detail";
import { statA11yLabel, type Stat } from "@/utils/animal-detail-stats";
import { useTheme } from "@/hooks/use-theme";
import { useAnimalPhotoUri } from "@/utils/animal-photo-storage";

const GRADIENT_BAND_FRACTION = 0.55;

export type { AnimalDetailProps };

type StatBoxProps = {
  stat: Stat;
  theme: Theme;
};

function StatBox({ stat, theme }: StatBoxProps) {
  return (
    <VStack
      modifiers={[
        frame({
          maxWidth: Infinity,
          maxHeight: Infinity,
          alignment: "topLeading",
        }),
        background(theme.surface),
        clipShape("roundedRectangle", Radius.lg),
        strokeBorder({
          color: theme.border,
          style: { lineWidth: StyleSheet.hairlineWidth },
          shape: "roundedRectangle",
          cornerRadius: Radius.lg,
        }),
        accessibilityElement("combine"),
        accessibilityLabel(statA11yLabel(stat)),
      ]}
    >
      <VStack
        alignment="leading"
        spacing={Spacing["2xs"]}
        modifiers={[
          padding({ all: Spacing.md }),
          frame({ maxWidth: Infinity, alignment: "topLeading" }),
          fixedSize({ horizontal: false, vertical: true }),
        ]}
      >
        <Text
          modifiers={[
            ...typeStyle("label"),
            foregroundStyle(theme.textMuted),
            padding({ bottom: Spacing["2xs"] }),
          ]}
        >
          {stat.label.toUpperCase()}
        </Text>
        <Text
          modifiers={[
            typeFont("data"),
            foregroundStyle(theme.text),
            lineLimit(1),
            minimumScaleFactor(0.7),
          ]}
        >
          {stat.value}
        </Text>
        {stat.secondary ? (
          <Text
            modifiers={[
              typeFont("bodyS"),
              foregroundStyle(stat.secondaryColor ?? theme.textSecondary),
            ]}
          >
            {stat.secondary}
          </Text>
        ) : null}
      </VStack>
    </VStack>
  );
}

export function AnimalDetail({ animal, onAddActivity }: AnimalDetailProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const photoUri = useAnimalPhotoUri(animal.photo ?? "");
  const detail = useAnimalDetail(animal);
  const { sex, identityLabel, statRows } = detail;
  const gradientBand = width * GRADIENT_BAND_FRACTION;

  return (
    <View>
      {animal.photo ? (
        <Host style={{ width, height: width }} matchContents={false}>
          <ZStack
            alignment="bottomLeading"
            modifiers={[
              frame({ width, height: width }),
              accessibilityLabel(identityLabel),
            ]}
          >
            <Image
              uiImage={photoUri}
              modifiers={[
                resizable(),
                aspectRatio({ contentMode: "fill" }),
                frame({ width, height: width }),
                clipped(),
              ]}
            />

            <Rectangle
              modifiers={[
                frame({ width, height: gradientBand }),
                foregroundStyle({
                  type: "linearGradient",
                  colors: [`${theme.bg}00`, theme.bg],
                  startPoint: { x: 0.5, y: 0 },
                  endPoint: { x: 0.5, y: 1 },
                }),
              ]}
            />

            <VStack
              alignment="leading"
              spacing={Spacing["2xs"]}
              modifiers={[
                padding({ horizontal: Spacing.md, bottom: Spacing.md }),
                frame({ width, alignment: "leading" }),
              ]}
            >
              <Text
                modifiers={[
                  typeFont("display"),
                  foregroundStyle(theme.text),
                  lineLimit(1),
                ]}
              >
                {animal.name}
              </Text>

              {animal.commonName ? (
                <Text
                  modifiers={[
                    typeFont("bodyL"),
                    foregroundStyle(theme.textSecondary),
                    lineLimit(1),
                  ]}
                >
                  {animal.commonName}
                </Text>
              ) : null}

              {animal.scientificName ? (
                <Text
                  modifiers={[
                    typeFont("bodyS"),
                    foregroundStyle(theme.textSecondary),
                    italic(),
                    lineLimit(1),
                  ]}
                >
                  {animal.scientificName}
                </Text>
              ) : null}

              {sex ? (
                <Text
                  modifiers={[
                    typeFont("bodyS"),
                    foregroundStyle(theme.textMuted),
                  ]}
                >
                  {sex}
                </Text>
              ) : null}
            </VStack>
          </ZStack>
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
          <VStack
            spacing={Spacing.md}
            modifiers={[frame({ maxWidth: Infinity })]}
          >
            {statRows.map((row) => (
              <HStack
                key={row[0].key}
                alignment="top"
                spacing={Spacing.md}
                modifiers={[frame({ maxWidth: Infinity })]}
              >
                {row.map((stat) => (
                  <StatBox key={stat.key} stat={stat} theme={theme} />
                ))}
              </HStack>
            ))}
          </VStack>
        </Host>
      </View>

      <WeightTrendSection {...detail} />

      <TimelineSection
        animal={animal}
        onAddActivity={onAddActivity}
        {...detail}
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
});
