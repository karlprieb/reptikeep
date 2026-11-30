import {
  Box,
  Column,
  Host,
  Icon,
  LazyColumn,
  RNHostView,
  Row,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  semantics,
  Shapes,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { useCallback, useRef } from "react";
import { StyleSheet, View, type ImageSourcePropType } from "react-native";
import Swipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { useTranslation } from "react-i18next";

import type {
  ActivityHistoryListProps,
  ActivityPanelProps,
} from "@/components/activity-timeline.types";
import { EmptyStateContent } from "@/components/empty-state";
import { CategoryColors, Radius, Spacing, type Theme } from "@/constants/theme";
import { ActivityIcons } from "@/constants/activity-icons";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useActivityRow } from "@/hooks/use-activity-row";
import { useTheme } from "@/hooks/use-theme";
import { useTimelineLayout } from "@/hooks/use-timeline-layout";
import { activityKey, type AnimalActivity } from "@/utils/animal-activity";
import { joinA11y } from "@/utils/a11y";
import type { WeightUnit } from "@/utils/weight-unit";

import CHEVRON_RIGHT_ICON from "@/assets/images/icons/chevron-right.xml";
import DELETE_ICON from "@/assets/images/icons/delete.xml";
import LIST_ICON from "@/assets/images/icons/list.xml";
import MODE_EDIT_ICON from "@/assets/images/icons/mode-edit.xml";
import TRENDING_DOWN_ICON from "@/assets/images/icons/trending-down.xml";
import TRENDING_FLAT_ICON from "@/assets/images/icons/trending-flat.xml";
import TRENDING_UP_ICON from "@/assets/images/icons/trending-up.xml";

export type { ActivityHistoryListProps, ActivityPanelProps };

const SYMBOL_RATIO = 0.6;
const SWIPE_ACTION_WIDTH = 96;

const DIRECTION_ICON = {
  up: TRENDING_UP_ICON,
  down: TRENDING_DOWN_ICON,
  flat: TRENDING_FLAT_ICON,
};

function SwipeAction({
  icon,
  label,
  backgroundColor: bg,
  contentColor,
  rowHeight,
  onPress,
}: {
  icon: ImageSourcePropType;
  label: string;
  backgroundColor: string;
  contentColor: string;
  rowHeight: number;
  onPress: () => void;
}) {
  return (
    <Host
      style={{ width: SWIPE_ACTION_WIDTH, height: rowHeight }}
      matchContents={false}
    >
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
    </Host>
  );
}

type ActivityRowProps = {
  entry: AnimalActivity;
  previous?: AnimalActivity;
  theme: Theme;
  unit: WeightUnit;
  badgeSize: number;
  stacked: boolean;
  divided: boolean;
  rowHeight: number;
  rowBackground: string;
  edgeToEdge?: boolean;
};

function ActivityRow({
  entry,
  previous,
  theme,
  unit,
  badgeSize,
  stacked,
  divided,
  rowHeight,
  rowBackground,
  edgeToEdge = false,
}: ActivityRowProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const row = useActivityRow(entry, previous, unit);
  const { typeName, date, detail, flagged, change } = row;

  const openEdit = () => {
    swipeableRef.current?.close();
    row.openEdit();
  };

  const confirmDelete = () => {
    swipeableRef.current?.close();
    row.confirmDelete();
  };

  const title = (
    <Text
      style={composeTextStyle("body")}
      color={theme.text}
      maxLines={stacked ? 2 : 1}
      overflow="ellipsis"
    >
      {typeName}
    </Text>
  );

  const when = (
    <Text
      style={composeTextStyle("data")}
      color={theme.textSecondary}
      maxLines={1}
      overflow="ellipsis"
    >
      {date}
    </Text>
  );

  const since = change ? (
    <Row
      verticalAlignment="center"
      horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
    >
      {change.direction ? (
        <Icon
          source={DIRECTION_ICON[change.direction]}
          tint={change.color}
          size={13}
        />
      ) : null}
      <Text
        style={composeTextStyle("bodyS")}
        color={change.color}
        maxLines={stacked ? 2 : 1}
        overflow="ellipsis"
      >
        {change.text}
      </Text>
    </Row>
  ) : null;

  const detailLine = detail ? (
    <Text
      style={composeTextStyle("bodyS")}
      color={flagged ? theme.warning : theme.textSecondary}
      maxLines={2}
      overflow="ellipsis"
    >
      {detail}
    </Text>
  ) : null;

  return (
    <View>
      {divided ? (
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
      ) : null}

      <Swipeable
        ref={swipeableRef}
        overshootLeft={false}
        overshootRight={false}
        renderLeftActions={() => (
          <SwipeAction
            icon={MODE_EDIT_ICON}
            label={row.editLabel}
            backgroundColor={theme.primary}
            contentColor={theme.onPrimary}
            rowHeight={rowHeight}
            onPress={openEdit}
          />
        )}
        renderRightActions={() => (
          <SwipeAction
            icon={DELETE_ICON}
            label={row.deleteLabel}
            backgroundColor={theme.danger}
            contentColor={theme.onPrimary}
            rowHeight={rowHeight}
            onPress={confirmDelete}
          />
        )}
      >
        <Host
          style={{
            width: "100%",
            height: rowHeight,
            backgroundColor: rowBackground,
          }}
          matchContents={false}
        >
          <Box
            contentAlignment="centerStart"
            modifiers={[
              fillMaxSize(),
              clickable(row.openDetail, { indication: false }),
              padding(
                edgeToEdge ? Spacing.lg : Spacing.md,
                0,
                edgeToEdge ? Spacing.lg : Spacing.md,
                0,
              ),
              semantics({
                contentDescription: joinA11y([row.a11yLabel, row.a11yHint]),
                role: "button",
                mergeDescendants: true,
              }),
            ]}
          >
            <Row
              verticalAlignment="center"
              horizontalArrangement={{ spacedBy: Spacing.sm }}
              modifiers={[fillMaxWidth()]}
            >
              <Box
                contentAlignment="center"
                modifiers={[
                  size(badgeSize, badgeSize),
                  clip(Shapes.Circle),
                  background(CategoryColors[entry.type]),
                ]}
              >
                <Icon
                  source={ActivityIcons[entry.type]}
                  tint={theme.onPrimary}
                  size={Math.round(badgeSize * SYMBOL_RATIO)}
                />
              </Box>

              {stacked ? (
                <Column
                  horizontalAlignment="start"
                  verticalArrangement={{ spacedBy: Spacing["2xs"] }}
                  modifiers={[weight(1)]}
                >
                  {title}
                  {when}
                  {since}
                  {detailLine}
                </Column>
              ) : (
                <Row
                  verticalAlignment="center"
                  horizontalArrangement={{ spacedBy: Spacing.xs }}
                  modifiers={[weight(1)]}
                >
                  <Column
                    horizontalAlignment="start"
                    verticalArrangement={{ spacedBy: Spacing["2xs"] }}
                    modifiers={[weight(1)]}
                  >
                    {title}
                    {detailLine}
                  </Column>
                  <Column
                    horizontalAlignment="end"
                    verticalArrangement={{ spacedBy: Spacing["2xs"] }}
                  >
                    {when}
                    {since}
                  </Column>
                </Row>
              )}
            </Row>
          </Box>
        </Host>
      </Swipeable>
    </View>
  );
}

function SeeAllRow({
  label,
  hint,
  theme,
  rowHeight,
  rowBackground,
  onPress,
}: {
  label: string;
  hint: string;
  theme: Theme;
  rowHeight: number;
  rowBackground: string;
  onPress: () => void;
}) {
  return (
    <View>
      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <Host
        style={{
          width: "100%",
          height: rowHeight,
          backgroundColor: rowBackground,
        }}
        matchContents={false}
      >
        <Box
          contentAlignment="centerStart"
          modifiers={[
            fillMaxSize(),
            clickable(onPress),
            padding(Spacing.md, 0, Spacing.md, 0),
            semantics({
              contentDescription: joinA11y([label, hint]),
              role: "button",
              mergeDescendants: true,
            }),
          ]}
        >
          <Row
            verticalAlignment="center"
            horizontalArrangement="spaceBetween"
            modifiers={[fillMaxWidth()]}
          >
            <Text style={composeTextStyle("body")} color={theme.accentInk}>
              {label}
            </Text>
            <Icon
              source={CHEVRON_RIGHT_ICON}
              tint={theme.textMuted}
              size={16}
            />
          </Row>
        </Box>
      </Host>
    </View>
  );
}

const HISTORY_OVERSCAN = 4;

export function ActivityHistoryList({
  entries,
  animalId,
  background: backgroundColor,
}: ActivityHistoryListProps) {
  const theme = useTheme();
  const { weightUnit, previous, badgeSize, stacked, rowHeight } =
    useTimelineLayout(animalId, entries);
  const rowBackground = backgroundColor ?? theme.bg;

  const renderRow = useCallback(
    ({ item, index }: { item: AnimalActivity; index: number }) => (
      <RNHostView
        modifiers={[
          fillMaxWidth(),
          height(rowHeight + StyleSheet.hairlineWidth),
        ]}
      >
        <ActivityRow
          entry={item}
          previous={previous[activityKey(item)]}
          theme={theme}
          unit={weightUnit}
          badgeSize={badgeSize}
          stacked={stacked}
          divided={index > 0}
          rowHeight={rowHeight}
          rowBackground={rowBackground}
          edgeToEdge
        />
      </RNHostView>
    ),
    [previous, theme, weightUnit, badgeSize, stacked, rowHeight, rowBackground],
  );

  return (
    <Host
      style={[styles.historyHost, { backgroundColor: rowBackground }]}
      matchContents={false}
    >
      <LazyColumn>
        <LazyColumn.Items
          data={entries}
          keyExtractor={activityKey}
          estimatedItemSize={rowHeight}
          overscanCount={HISTORY_OVERSCAN}
        >
          {renderRow}
        </LazyColumn.Items>
      </LazyColumn>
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

  if (visible.length === 0) {
    return (
      <Host
        style={styles.host}
        matchContents={{ horizontal: false, vertical: true }}
      >
        <Column
          verticalArrangement="top"
          modifiers={[
            fillMaxWidth(),
            clip(Shapes.RoundedCorner(Radius.lg)),
            background(theme.surface),
          ]}
        >
          <EmptyStateContent
            title={t("timeline.empty.title")}
            description={t("timeline.empty.subtitle", { animalName })}
            systemImage="list.bullet"
            icon={LIST_ICON}
            action={{
              label: t("timeline.empty.action"),
              onPress: onAddActivity,
            }}
          />
        </Column>
      </Host>
    );
  }

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: theme.surface, borderColor: theme.border },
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
          rowHeight={rowHeight}
          rowBackground={theme.surface}
        />
      ))}

      {seeAll ? (
        <SeeAllRow
          label={seeAll.label}
          hint={seeAll.hint}
          theme={theme}
          rowHeight={rowHeight}
          rowBackground={theme.surface}
          onPress={seeAll.onPress}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    width: "100%",
  },
  historyHost: {
    flex: 1,
    width: "100%",
  },
  panel: {
    width: "100%",
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
});
