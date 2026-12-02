import {
  AlertDialog,
  Box,
  Button,
  Column,
  Host,
  Icon,
  IconButton,
  Row,
  Text,
  TextButton,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxWidth,
  padding,
  semantics,
  Shapes,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import Swipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/empty-state";
import { BAR_HEIGHT, MaterialAppBar } from "@/components/material-app-bar";
import { ThemedText } from "@/components/themed-text";
import { CategoryColors, Radius, Spacing, type Theme } from "@/constants/theme";
import { composeTextStyle, SECTION_LABEL } from "@/constants/type-font-compose";
import { useTheme } from "@/hooks/use-theme";
import { useReminderPermission } from "@/hooks/use-reminder-permission";
import { useReminderRow } from "@/hooks/use-reminder-row";
import { useReminderRowMetrics } from "@/hooks/use-reminder-row-metrics";
import { useRemindersData, type DueState } from "@/hooks/use-reminders-data";
import { type ReminderRoutine } from "@/state/care-schedule";
import { type CareReminder } from "@/utils/care-reminders";
import { joinA11y } from "@/utils/a11y";
import { ROUTINE_CATEGORY } from "@/utils/reminder-actions";

import CLOSE_ICON from "@/assets/images/icons/close.xml";
import CALENDAR_ICON from "@/assets/images/icons/calendar-month.xml";
import NOTIFICATIONS_OFF_ICON from "@/assets/images/icons/notifications-off.xml";
import RADIO_UNCHECKED_ICON from "@/assets/images/icons/radio-button-unchecked.xml";
import RESTAURANT_ICON from "@/assets/images/icons/restaurant.xml";
import SPARKLE_ICON from "@/assets/images/icons/sparkle.xml";
import WATER_DROP_ICON from "@/assets/images/icons/water-drop.xml";
import NOTIFICATIONS_ICON from "@/assets/images/icons/notifications.xml";

const ROUTINE_ICONS: Record<ReminderRoutine, typeof CALENDAR_ICON> = {
  feed: RESTAURANT_ICON,
  water: WATER_DROP_ICON,
  cleaning: SPARKLE_ICON,
};

const SYMBOL_RATIO = 0.6;
const CHECKBOX_SYMBOL = 24;
const CHECKBOX_HIT = 48;
const SWIPE_ACTION_WIDTH = 96;

type RowMetrics = ReturnType<typeof useReminderRowMetrics>;

function SwipeAction({
  icon,
  label,
  backgroundColor: bg,
  contentColor,
  rowHeight,
  onPress,
}: {
  icon: typeof CALENDAR_ICON;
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
        modifiers={[
          size(SWIPE_ACTION_WIDTH, rowHeight),
          background(bg),
          clickable(onPress),
        ]}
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

type ReminderRowProps = {
  reminder: CareReminder;
  state: DueState;
  theme: Theme;
  metrics: RowMetrics;
  divided: boolean;
  onStopReminding: () => void;
};

function ReminderRow({
  reminder,
  state,
  theme,
  metrics,
  divided,
  onStopReminding,
}: ReminderRowProps) {
  const { t } = useTranslation();
  const swipeableRef = useRef<SwipeableMethods>(null);
  const row = useReminderRow(reminder, state);
  const { badgeSize, badgeSymbolSize, stacked, rowHeight } = metrics;

  const openEdit = () => {
    swipeableRef.current?.close();
    row.openEdit();
  };

  const stopReminding = () => {
    swipeableRef.current?.close();
    onStopReminding();
  };

  const name = (
    <Text
      style={composeTextStyle("body")}
      color={theme.text}
      maxLines={stacked ? 2 : 1}
      overflow="ellipsis"
    >
      {reminder.animalName}
    </Text>
  );

  const routineLine = (
    <Text
      style={composeTextStyle("bodyS")}
      color={theme.textSecondary}
      maxLines={2}
      overflow="ellipsis"
    >
      {row.routineLabel}
    </Text>
  );

  const dueDate = (
    <Text
      style={composeTextStyle("data")}
      color={theme.textSecondary}
      maxLines={1}
      overflow="ellipsis"
    >
      {row.dueText}
    </Text>
  );

  const stateLine = (
    <Text
      style={composeTextStyle("bodyS")}
      color={state.color}
      maxLines={stacked ? 2 : 1}
      overflow="ellipsis"
    >
      {state.text}
    </Text>
  );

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
            icon={CALENDAR_ICON}
            label={t("reminders.swipe.schedule")}
            backgroundColor={theme.primary}
            contentColor={theme.onPrimary}
            rowHeight={rowHeight}
            onPress={openEdit}
          />
        )}
        renderRightActions={() => (
          <SwipeAction
            icon={NOTIFICATIONS_OFF_ICON}
            label={t("reminders.swipe.mute")}
            backgroundColor={theme.danger}
            contentColor={theme.onPrimary}
            rowHeight={rowHeight}
            onPress={stopReminding}
          />
        )}
      >
        <Host
          style={{
            width: "100%",
            height: rowHeight,
            backgroundColor: theme.surface,
          }}
          matchContents={false}
          seedColor={theme.primary}
        >
          <Row
            verticalAlignment="center"
            horizontalArrangement={{ spacedBy: Spacing.xs }}
            modifiers={[fillMaxWidth(), padding(Spacing.md, 0, Spacing.md, 0)]}
          >
            <Row
              verticalAlignment="center"
              horizontalArrangement={{ spacedBy: Spacing.sm }}
              modifiers={[
                weight(1),
                clickable(row.openDetail),
                semantics({
                  contentDescription: joinA11y([row.rowLabel, row.rowHint]),
                  role: "button",
                  mergeDescendants: true,
                }),
              ]}
            >
              <Box
                contentAlignment="center"
                modifiers={[
                  size(badgeSize, badgeSize),
                  clip(Shapes.Circle),
                  background(
                    CategoryColors[ROUTINE_CATEGORY[reminder.routine]],
                  ),
                ]}
              >
                <Icon
                  source={ROUTINE_ICONS[reminder.routine]}
                  tint={theme.onPrimary}
                  size={badgeSymbolSize}
                />
              </Box>

              {stacked ? (
                <Column
                  horizontalAlignment="start"
                  verticalArrangement={{ spacedBy: Spacing["2xs"] }}
                  modifiers={[weight(1)]}
                >
                  {name}
                  {routineLine}
                  {dueDate}
                  {stateLine}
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
                    {name}
                    {routineLine}
                  </Column>
                  <Column
                    horizontalAlignment="end"
                    verticalArrangement={{ spacedBy: Spacing["2xs"] }}
                  >
                    {dueDate}
                    {stateLine}
                  </Column>
                </Row>
              )}
            </Row>

            <IconButton
              onClick={row.markDone}
              colors={{ contentColor: theme.accentInk }}
            >
              <Icon
                source={RADIO_UNCHECKED_ICON}
                tint={theme.accentInk}
                size={CHECKBOX_SYMBOL}
                contentDescription={joinA11y([row.doneLabel, row.doneHint])}
              />
            </IconButton>
          </Row>
        </Host>
      </Swipeable>

      {row.alreadyDone ? (
        <View style={styles.dialogHost} pointerEvents="box-none">
          <Host matchContents seedColor={theme.primary}>
            <AlertDialog
              colors={{
                containerColor: theme.surface,
                titleContentColor: theme.text,
                textContentColor: theme.textSecondary,
              }}
              onDismissRequest={row.dismissAlreadyDone}
            >
              <AlertDialog.Title>
                <Text style={SECTION_LABEL} color={theme.text}>
                  {row.alreadyDoneTitle}
                </Text>
              </AlertDialog.Title>
              <AlertDialog.Text>
                <Text
                  style={composeTextStyle("body")}
                  color={theme.textSecondary}
                >
                  {row.alreadyDoneMessage}
                </Text>
              </AlertDialog.Text>
              <AlertDialog.ConfirmButton>
                <TextButton
                  onClick={row.dismissAlreadyDone}
                  colors={{ contentColor: theme.accentInk }}
                >
                  <Text style={composeTextStyle("body")}>
                    {row.alreadyDoneDismiss}
                  </Text>
                </TextButton>
              </AlertDialog.ConfirmButton>
            </AlertDialog>
          </Host>
        </View>
      ) : null}
    </View>
  );
}

type ReminderPanelProps = {
  items: CareReminder[];
  dueState: (reminder: CareReminder) => DueState;
  theme: Theme;
  metrics: RowMetrics;
  onStopReminding: (animalId: string, routine: ReminderRoutine) => void;
};

function ReminderPanel({
  items,
  dueState,
  theme,
  metrics,
  onStopReminding,
}: ReminderPanelProps) {
  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {items.map((reminder, index) => (
        <ReminderRow
          key={`${reminder.animalId}:${reminder.routine}`}
          reminder={reminder}
          state={dueState(reminder)}
          theme={theme}
          metrics={metrics}
          divided={index > 0}
          onStopReminding={() =>
            onStopReminding(reminder.animalId, reminder.routine)
          }
        />
      ))}
    </View>
  );
}

type PermissionCardProps = {
  icon: typeof CALENDAR_ICON;
  tint: string;
  title: string;
  body: string;
  label?: string;
  hint?: string;
  theme: Theme;
  onPress?: () => void;
  dismissLabel?: string;
  onDismiss?: () => void;
};

function PermissionCard({
  icon,
  tint,
  title,
  body,
  label,
  hint,
  theme,
  onPress,
  dismissLabel,
  onDismiss,
}: PermissionCardProps) {
  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Host
        style={styles.host}
        matchContents={{ horizontal: false, vertical: true }}
        seedColor={theme.primary}
      >
        <Column
          modifiers={[
            fillMaxWidth(),
            padding(Spacing.md, Spacing.md, Spacing.md, Spacing.md),
          ]}
          verticalArrangement={{ spacedBy: Spacing.sm }}
        >
          <Row
            verticalAlignment="top"
            horizontalArrangement={{ spacedBy: Spacing.sm }}
          >
            <Icon source={icon} tint={tint} size={24} />
            <Column
              horizontalAlignment="start"
              verticalArrangement={{ spacedBy: Spacing["2xs"] }}
              modifiers={[weight(1)]}
            >
              <Text style={composeTextStyle("heading")} color={theme.text}>
                {title}
              </Text>
              <Text
                style={composeTextStyle("bodyS")}
                color={theme.textSecondary}
              >
                {body}
              </Text>
            </Column>
            {onDismiss ? (
              <IconButton
                onClick={onDismiss}
                colors={{ contentColor: theme.textSecondary }}
              >
                <Icon
                  source={CLOSE_ICON}
                  tint={theme.textSecondary}
                  size={20}
                  contentDescription={dismissLabel}
                />
              </IconButton>
            ) : null}
          </Row>

          {label && onPress ? (
            <Button
              onClick={onPress}
              colors={{
                containerColor: theme.primary,
                contentColor: theme.onPrimary,
              }}
              modifiers={[
                fillMaxWidth(),
                semantics({
                  contentDescription: joinA11y([label, hint]),
                  role: "button",
                  mergeDescendants: true,
                }),
              ]}
            >
              <Text style={composeTextStyle("body")} color={theme.onPrimary}>
                {label}
              </Text>
            </Button>
          ) : null}
        </Column>
      </Host>
    </View>
  );
}

export default function RemindersScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  const { notice, exactAlarmNotice } = useReminderPermission();
  const {
    reminders,
    dueState,
    visibleSections,
    growNearEnd,
    handleStopReminding,
    clockTime,
  } = useRemindersData();
  const metrics = useReminderRowMetrics(CHECKBOX_HIT, SYMBOL_RATIO, false);

  const [scrollY] = useState(() => new Animated.Value(0));
  const insets = useSafeAreaInsets();
  const appBarHeight = insets.top + BAR_HEIGHT;

  return (
    <>
      <Animated.ScrollView
        style={[styles.scroll, { backgroundColor: theme.bg }]}
        contentContainerStyle={[styles.content, { paddingTop: appBarHeight }]}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true, listener: growNearEnd },
        )}
      >
        {reminders.length === 0 ? (
          <EmptyState
            systemImage="bell"
            icon={NOTIFICATIONS_ICON}
            title={t("reminders.empty.title")}
            description={t("reminders.empty.subtitle")}
          />
        ) : (
          <>
            {notice.visible ? (
              <PermissionCard
                icon={NOTIFICATIONS_OFF_ICON}
                tint={theme.warning}
                title={t("reminders.permission.title")}
                body={notice.body}
                label={notice.label}
                hint={notice.hint}
                theme={theme}
                onPress={notice.onPress}
              />
            ) : null}

            {exactAlarmNotice.visible ? (
              <PermissionCard
                icon={CALENDAR_ICON}
                tint={theme.textSecondary}
                title={t("reminders.exactAlarm.title")}
                body={t("reminders.exactAlarm.body")}
                label={t("reminders.exactAlarm.action")}
                hint={t("a11y.reminders.exactAlarm.hint")}
                theme={theme}
                onPress={exactAlarmNotice.onPress}
                dismissLabel={t("reminders.exactAlarm.dismiss")}
                onDismiss={exactAlarmNotice.onDismiss}
              />
            ) : null}

            {visibleSections.map((section) => (
              <View key={section.key} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <ThemedText type="label" themeColor="textMuted">
                    {section.title.toUpperCase()}
                  </ThemedText>
                  <ThemedText type="data" themeColor="textMuted">
                    {section.items.length}
                  </ThemedText>
                </View>

                <ReminderPanel
                  items={section.visibleItems}
                  dueState={dueState}
                  theme={theme}
                  metrics={metrics}
                  onStopReminding={handleStopReminding}
                />
              </View>
            ))}

            <ThemedText type="bodyS" themeColor="textMuted">
              {t("reminders.timeFooter", { time: clockTime })}
            </ThemedText>
          </>
        )}
      </Animated.ScrollView>

      <MaterialAppBar title={t("reminders.title")} scrollY={scrollY} />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: "100%",
  },
  content: {
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing["2xl"],
    gap: Spacing.lg,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing["2xs"],
    gap: Spacing.sm,
  },
  host: {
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
  dialogHost: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  },
});
