import {
  Button,
  Circle,
  Divider,
  HStack,
  Host,
  Image,
  List,
  SwipeActions,
  Text,
  VStack,
  ZStack,
} from "@expo/ui/swift-ui";
import {
  accessibilityAddTraits,
  accessibilityElement,
  accessibilityHint,
  accessibilityLabel,
  background,
  clipShape,
  contentShape,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  listRowBackground,
  listRowInsets,
  listRowSeparator,
  listRowSpacing,
  listStyle,
  onTapGesture,
  padding,
  scrollContentBackground,
  scrollDisabled,
  shapes,
  strokeBorder,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { useCallback } from "react";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import type {
  ActivityHistoryListProps,
  ActivityPanelProps,
} from "@/components/activity-timeline.types";
import { EmptyStateContent } from "@/components/empty-state";
import {
  ActivitySymbols,
  CategoryColors,
  Radius,
  Spacing,
  type SFSymbolName,
  type Theme,
} from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useActivityRow } from "@/hooks/use-activity-row";
import { useTheme } from "@/hooks/use-theme";
import { useTimelineLayout } from "@/hooks/use-timeline-layout";
import { activityKey, type AnimalActivity } from "@/utils/animal-activity";
import type { WeightChangeDirection } from "@/utils/weight-change";
import type { WeightUnit } from "@/utils/weight-unit";

import LIST_ICON from "@/assets/images/icons/list.xml";

const SYMBOL_RATIO = 0.54;

const CHANGE_DIRECTION_SYMBOL: Record<WeightChangeDirection, SFSymbolName> = {
  up: "arrow.up.right",
  down: "arrow.down.right",
  flat: "arrow.right",
};

type ActivityRowProps = {
  entry: AnimalActivity;
  previous?: AnimalActivity;
  theme: Theme;
  unit: WeightUnit;
  badgeSize: number;
  stacked: boolean;
  divided: boolean;
  textInset: number;
  rowHeight: number;
};

function ActivityRow({
  entry,
  previous,
  theme,
  unit,
  badgeSize,
  stacked,
  divided,
  textInset,
  rowHeight,
}: ActivityRowProps) {
  const {
    typeName,
    date,
    detail,
    flagged,
    change,
    a11yLabel,
    a11yHint,
    editLabel,
    deleteLabel,
    openDetail,
    openEdit,
    confirmDelete,
  } = useActivityRow(entry, previous, unit);

  const title = (
    <Text
      modifiers={[
        typeFont("body"),
        foregroundStyle(theme.text),
        lineLimit(stacked ? 2 : 1),
      ]}
    >
      {typeName}
    </Text>
  );

  const when = (
    <Text
      modifiers={[
        typeFont("data"),
        foregroundStyle(theme.textSecondary),
        lineLimit(1),
      ]}
    >
      {date}
    </Text>
  );

  const since = change ? (
    <HStack spacing={Spacing["2xs"]}>
      {change.direction ? (
        <Image
          systemName={CHANGE_DIRECTION_SYMBOL[change.direction]}
          modifiers={[typeFont("bodyS"), foregroundStyle(change.color)]}
        />
      ) : null}
      <Text
        modifiers={[
          typeFont("bodyS"),
          foregroundStyle(change.color),
          ...(stacked ? [lineLimit(2)] : [lineLimit(1)]),
        ]}
      >
        {change.text}
      </Text>
    </HStack>
  ) : null;

  const detailLine = detail ? (
    <Text
      modifiers={[
        typeFont("bodyS"),
        foregroundStyle(flagged ? theme.warning : theme.textSecondary),
        lineLimit(2),
      ]}
    >
      {detail}
    </Text>
  ) : null;

  return (
    <SwipeActions
      modifiers={[
        listRowInsets({ top: 0, leading: 0, bottom: 0, trailing: 0 }),
        listRowBackground(theme.surface),
        listRowSeparator("hidden"),
      ]}
    >
      <VStack
        spacing={0}
        modifiers={[
          frame({ height: rowHeight }),
          frame({ maxWidth: Infinity }),
        ]}
      >
        {divided ? (
          <Divider modifiers={[padding({ leading: textInset })]} />
        ) : null}

        <HStack
          alignment="center"
          spacing={Spacing.sm}
          modifiers={[
            padding({ horizontal: Spacing.md }),
            frame({ maxWidth: Infinity, maxHeight: Infinity }),
            contentShape(shapes.rectangle()),
            onTapGesture(openDetail),
            accessibilityElement("combine"),
            accessibilityAddTraits(["isButton"]),
            accessibilityLabel(a11yLabel),
            accessibilityHint(a11yHint),
          ]}
        >
          <ZStack modifiers={[frame({ width: badgeSize, height: badgeSize })]}>
            <Circle modifiers={[foregroundStyle(CategoryColors[entry.type])]} />
            <Image
              systemName={ActivitySymbols[entry.type]}
              modifiers={[
                font({
                  size: Math.round(badgeSize * SYMBOL_RATIO),
                  weight: "semibold",
                }),
                foregroundStyle(theme.onPrimary),
              ]}
            />
          </ZStack>

          <VStack
            alignment="leading"
            spacing={Spacing["2xs"]}
            modifiers={[frame({ maxWidth: Infinity, alignment: "leading" })]}
          >
            {stacked ? (
              <>
                {title}
                {when}
                {since}
                {detailLine}
              </>
            ) : (
              <HStack
                alignment="center"
                spacing={Spacing.xs}
                modifiers={[frame({ maxWidth: Infinity })]}
              >
                <VStack
                  alignment="leading"
                  spacing={Spacing["2xs"]}
                  modifiers={[
                    frame({ maxWidth: Infinity, alignment: "leading" }),
                  ]}
                >
                  {title}
                  {detailLine}
                </VStack>

                <VStack
                  alignment="trailing"
                  spacing={Spacing["2xs"]}
                  modifiers={[fixedSize({ horizontal: true })]}
                >
                  {when}
                  {since}
                </VStack>
              </HStack>
            )}
          </VStack>
        </HStack>
      </VStack>

      <SwipeActions.Actions edge="leading">
        <Button
          label={editLabel}
          systemImage="square.and.pencil"
          onPress={openEdit}
          modifiers={[tint(theme.primary)]}
        />
      </SwipeActions.Actions>

      <SwipeActions.Actions edge="trailing">
        <Button
          label={deleteLabel}
          systemImage="trash"
          onPress={confirmDelete}
          modifiers={[tint(theme.danger)]}
        />
      </SwipeActions.Actions>
    </SwipeActions>
  );
}

function SeeAllRow({
  label,
  hint,
  theme,
  rowHeight,
  textInset,
  onPress,
}: {
  label: string;
  hint: string;
  theme: Theme;
  rowHeight: number;
  textInset: number;
  onPress: () => void;
}) {
  return (
    <VStack
      spacing={0}
      modifiers={[
        frame({ height: rowHeight }),
        frame({ maxWidth: Infinity }),
        listRowInsets({ top: 0, leading: 0, bottom: 0, trailing: 0 }),
        listRowBackground(theme.surface),
        listRowSeparator("hidden"),
      ]}
    >
      <Divider modifiers={[padding({ leading: textInset })]} />

      <HStack
        alignment="center"
        spacing={Spacing.xs}
        modifiers={[
          padding({ leading: textInset, trailing: Spacing.md }),
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
          contentShape(shapes.rectangle()),
          onTapGesture(onPress),
          accessibilityElement("combine"),
          accessibilityAddTraits(["isButton"]),
          accessibilityLabel(label),
          accessibilityHint(hint),
        ]}
      >
        <VStack
          alignment="leading"
          modifiers={[frame({ maxWidth: Infinity, alignment: "leading" })]}
        >
          <Text
            modifiers={[typeFont("body"), foregroundStyle(theme.accentInk)]}
          >
            {label}
          </Text>
        </VStack>

        <Image
          systemName="chevron.right"
          modifiers={[typeFont("bodyS"), foregroundStyle(theme.textMuted)]}
        />
      </HStack>
    </VStack>
  );
}

const HISTORY_OVERSCAN = 4;

export function ActivityHistoryList({
  entries,
  animalId,
  background,
}: ActivityHistoryListProps) {
  const theme = useTheme();
  const { weightUnit, previous, badgeSize, stacked, rowHeight } =
    useTimelineLayout(animalId, entries);
  const textInset = Spacing.md + badgeSize + Spacing.sm;

  const renderRow = useCallback(
    ({ item, index }: { item: AnimalActivity; index: number }) => (
      <ActivityRow
        entry={item}
        previous={previous[activityKey(item)]}
        theme={theme}
        unit={weightUnit}
        badgeSize={badgeSize}
        stacked={stacked}
        divided={index > 0}
        textInset={textInset}
        rowHeight={rowHeight}
      />
    ),
    [previous, theme, weightUnit, badgeSize, stacked, textInset, rowHeight],
  );

  return (
    <Host
      style={[
        styles.historyHost,
        background ? { backgroundColor: background } : null,
      ]}
    >
      <List
        modifiers={[
          listStyle("plain"),
          listRowSpacing(0),
          scrollContentBackground("hidden"),
        ]}
      >
        <List.ForEach
          data={entries}
          keyExtractor={activityKey}
          estimatedItemSize={rowHeight}
          overscanCount={HISTORY_OVERSCAN}
        >
          {renderRow}
        </List.ForEach>
      </List>
    </Host>
  );
}

export function ActivityPanel({
  entries,
  animalId,
  animalName,
  onAddActivity,
  limit,
  onSeeAll,
}: ActivityPanelProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const {
    weightUnit,
    previous,
    badgeSize,
    stacked,
    rowHeight,
    visible,
    seeAll,
  } = useTimelineLayout(animalId, entries, limit, onSeeAll);
  const textInset = Spacing.md + badgeSize + Spacing.sm;
  const panelHeight = rowHeight * (visible.length + (seeAll ? 1 : 0));

  const panel = [
    frame({ maxWidth: Infinity }),
    background(theme.surface),
    clipShape("roundedRectangle", Radius.lg),
    strokeBorder({
      color: theme.border,
      style: { lineWidth: StyleSheet.hairlineWidth },
      shape: "roundedRectangle",
      cornerRadius: Radius.lg,
    }),
  ];

  return (
    <Host
      style={styles.panelHost}
      matchContents={{ horizontal: false, vertical: true }}
    >
      {visible.length === 0 ? (
        <VStack spacing={0} modifiers={panel}>
          <EmptyStateContent
            icon={LIST_ICON}
            title={t("timeline.empty.title")}
            description={t("timeline.empty.subtitle", { animalName })}
            systemImage="list.bullet"
            action={{
              label: t("timeline.empty.action"),
              onPress: onAddActivity,
            }}
          />
        </VStack>
      ) : (
        <List
          modifiers={[
            listStyle("plain"),
            scrollDisabled(true),
            listRowSpacing(0),
            scrollContentBackground("hidden"),
            ...panel,
            frame({ height: panelHeight }),
          ]}
        >
          {visible.map((entry, index) => (
            <ActivityRow
              key={activityKey(entry)}
              entry={entry}
              previous={previous[activityKey(entry)]}
              theme={theme}
              unit={weightUnit}
              badgeSize={badgeSize}
              stacked={stacked}
              divided={index > 0}
              textInset={textInset}
              rowHeight={rowHeight}
            />
          ))}

          {seeAll ? (
            <SeeAllRow
              key="see-all"
              label={seeAll.label}
              hint={seeAll.hint}
              theme={theme}
              rowHeight={rowHeight}
              textInset={textInset}
              onPress={seeAll.onPress}
            />
          ) : null}
        </List>
      )}
    </Host>
  );
}

const styles = StyleSheet.create({
  panelHost: {
    width: "100%",
  },
  historyHost: {
    flex: 1,
    width: "100%",
  },
});
