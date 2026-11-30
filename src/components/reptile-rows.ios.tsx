import {
  Divider,
  HStack,
  Host,
  Image,
  Rectangle,
  Text,
  VStack,
  ZStack,
} from "@expo/ui/swift-ui";
import {
  accessibilityAddTraits,
  accessibilityElement,
  accessibilityHidden,
  accessibilityHint,
  accessibilityLabel,
  aspectRatio,
  background,
  clipShape,
  contentShape,
  foregroundStyle,
  frame,
  lineLimit,
  onTapGesture,
  padding,
  resizable,
  shapes,
  strokeBorder,
} from "@expo/ui/swift-ui/modifiers";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import type { ReptileRowsProps } from "@/components/reptile-rows.types";
import { Radius, Spacing, type Theme } from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import type { Animal } from "@/state/animal";
import { useTheme } from "@/hooks/use-theme";
import { buildAnimalRowModel } from "@/utils/animal-card-model";
import { useAnimalPhotoUri } from "@/utils/animal-photo-storage";

export type { ReptileRowsProps };

const THUMBNAIL_SIZE = 44;

type ReptileRowProps = {
  animal: Animal;
  lastFedAt?: string;
  theme: Theme;
  divided: boolean;
  textInset: number;
};

function ReptileRow({
  animal,
  lastFedAt,
  theme,
  divided,
  textInset,
}: ReptileRowProps) {
  const { t } = useTranslation();
  const photoUri = useAnimalPhotoUri(animal.photo ?? "");
  const { feeding, symbol, monogram, label, hint, href } = buildAnimalRowModel(
    t,
    animal,
    lastFedAt,
  );
  const feedingColor = feeding.overdue ? theme.danger : theme.textSecondary;

  const openDetail = () => router.push(href);

  return (
    <VStack spacing={0} modifiers={[frame({ maxWidth: Infinity })]}>
      {divided ? (
        <Divider modifiers={[padding({ leading: textInset })]} />
      ) : null}

      <HStack
        alignment="center"
        spacing={Spacing.sm}
        modifiers={[
          padding({ horizontal: Spacing.md, vertical: Spacing.sm }),
          frame({ maxWidth: Infinity }),
          contentShape(shapes.rectangle()),
          onTapGesture(openDetail),
          accessibilityElement("combine"),
          accessibilityAddTraits(["isButton"]),
          accessibilityLabel(label),
          accessibilityHint(hint),
        ]}
      >
        <ZStack
          modifiers={[frame({ width: THUMBNAIL_SIZE, height: THUMBNAIL_SIZE })]}
        >
          {animal.photo ? (
            <Image
              uiImage={photoUri}
              modifiers={[
                resizable(),
                aspectRatio({ contentMode: "fill" }),
                frame({ width: THUMBNAIL_SIZE, height: THUMBNAIL_SIZE }),
                clipShape("roundedRectangle", Radius.sm),
              ]}
            />
          ) : (
            <>
              <Rectangle
                modifiers={[
                  frame({ width: THUMBNAIL_SIZE, height: THUMBNAIL_SIZE }),
                  foregroundStyle(theme.surfaceSunken),
                  clipShape("roundedRectangle", Radius.sm),
                ]}
              />
              <Text
                modifiers={[
                  typeFont("body"),
                  foregroundStyle(theme.textMuted),
                  accessibilityHidden(true),
                ]}
              >
                {monogram}
              </Text>
            </>
          )}
        </ZStack>

        <VStack
          alignment="leading"
          spacing={Spacing["2xs"]}
          modifiers={[frame({ maxWidth: Infinity, alignment: "leading" })]}
        >
          <HStack spacing={Spacing["2xs"]}>
            <Text
              modifiers={[
                typeFont("title"),
                foregroundStyle(theme.text),
                lineLimit(1),
              ]}
            >
              {animal.name}
            </Text>
            {symbol ? (
              <Text
                modifiers={[
                  typeFont("title", { systemFace: true }),
                  foregroundStyle(theme.text),
                ]}
              >
                {symbol}
              </Text>
            ) : null}
          </HStack>

          <HStack spacing={Spacing["2xs"]}>
            <Image
              systemName={feeding.icon}
              modifiers={[typeFont("bodyS"), foregroundStyle(feedingColor)]}
            />
            <Text
              modifiers={[
                typeFont("bodyS"),
                foregroundStyle(feedingColor),
                lineLimit(1),
              ]}
            >
              {feeding.line}
            </Text>
          </HStack>
        </VStack>
      </HStack>
    </VStack>
  );
}

export function ReptileRows({ animals, lastFed }: ReptileRowsProps) {
  const theme = useTheme();
  const textInset = Spacing.md + THUMBNAIL_SIZE + Spacing.sm;

  return (
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <VStack
        spacing={0}
        modifiers={[
          frame({ maxWidth: Infinity }),
          background(theme.surface),
          clipShape("roundedRectangle", Radius.lg),
          strokeBorder({
            color: theme.border,
            style: { lineWidth: StyleSheet.hairlineWidth },
            shape: "roundedRectangle",
            cornerRadius: Radius.lg,
          }),
        ]}
      >
        {animals.map((animal, index) => (
          <ReptileRow
            key={animal.id}
            animal={animal}
            lastFedAt={lastFed?.[animal.id]}
            theme={theme}
            divided={index > 0}
            textInset={textInset}
          />
        ))}
      </VStack>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    width: "100%",
  },
});
