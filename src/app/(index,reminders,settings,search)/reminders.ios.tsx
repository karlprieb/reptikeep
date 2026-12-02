import {
  Alert,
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
  buttonStyle,
  clipShape,
  contentShape,
  controlSize,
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
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ThemedText } from "@/components/themed-text";
import {
  ActivitySymbols,
  CategoryColors,
  Radius,
  Spacing,
  type SFSymbolName,
  type Theme,
} from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useTheme } from "@/hooks/use-theme";
import { useReminderPermission } from "@/hooks/use-reminder-permission";
import { useReminderRow } from "@/hooks/use-reminder-row";
import { useReminderRowMetrics } from "@/hooks/use-reminder-row-metrics";
import { useRemindersData, type DueState } from "@/hooks/use-reminders-data";
import { type ReminderRoutine } from "@/state/care-schedule";
import { type CareReminder } from "@/utils/care-reminders";
import { ROUTINE_CATEGORY } from "@/utils/reminder-actions";

import NOTIFICATIONS_ICON from "@/assets/images/icons/notifications.xml";

const ROUTINE_SYMBOLS: Record<ReminderRoutine, SFSymbolName> = {
  feed: ActivitySymbols.feed,
  water: "drop.fill",
  cleaning: "sparkles",
};

const SYMBOL_RATIO = 0.54;
const CHECKBOX_SYMBOL = 22;
const CHECKBOX_HIT = 44;

type RowMetrics = ReturnType<typeof useReminderRowMetrics>;

function panelModifiers(theme: Theme) {
  return [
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
  const row = useReminderRow(reminder, state);
  const {
    badgeSize,
    badgeSymbolSize,
    checkboxSize,
    stacked,
    textInset,
    rowHeight,
  } = metrics;

  const name = (
    <Text
      modifiers={[
        typeFont("body"),
        foregroundStyle(theme.text),
        lineLimit(stacked ? 2 : 1),
      ]}
    >
      {reminder.animalName}
    </Text>
  );

  const routineLine = (
    <Text
      modifiers={[
        typeFont("bodyS"),
        foregroundStyle(theme.textSecondary),
        lineLimit(2),
      ]}
    >
      {row.routineLabel}
    </Text>
  );

  const dueDate = (
    <Text
      modifiers={[
        typeFont("data"),
        foregroundStyle(theme.textSecondary),
        lineLimit(1),
      ]}
    >
      {row.dueText}
    </Text>
  );

  const stateLine = (
    <Text
      modifiers={[
        typeFont("bodyS"),
        foregroundStyle(state.color),
        ...(stacked ? [lineLimit(2)] : [lineLimit(1)]),
      ]}
    >
      {state.text}
    </Text>
  );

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
          spacing={Spacing.xs}
          modifiers={[
            padding({ horizontal: Spacing.md }),
            frame({ maxWidth: Infinity, maxHeight: Infinity }),
          ]}
        >
          <HStack
            alignment="center"
            spacing={Spacing.sm}
            modifiers={[
              frame({ maxWidth: Infinity, maxHeight: Infinity }),
              contentShape(shapes.rectangle()),
              onTapGesture(row.openDetail),
              accessibilityElement("combine"),
              accessibilityAddTraits(["isButton"]),
              accessibilityLabel(row.rowLabel),
              accessibilityHint(row.rowHint),
            ]}
          >
            <ZStack
              modifiers={[frame({ width: badgeSize, height: badgeSize })]}
            >
              <Circle
                modifiers={[
                  foregroundStyle(
                    CategoryColors[ROUTINE_CATEGORY[reminder.routine]],
                  ),
                ]}
              />
              <Image
                systemName={ROUTINE_SYMBOLS[reminder.routine]}
                modifiers={[
                  font({ size: badgeSymbolSize, weight: "semibold" }),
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
                  {name}
                  {routineLine}
                  {dueDate}
                  {stateLine}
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
                    {name}
                    {routineLine}
                  </VStack>

                  <VStack
                    alignment="trailing"
                    spacing={Spacing["2xs"]}
                    modifiers={[fixedSize({ horizontal: true })]}
                  >
                    {dueDate}
                    {stateLine}
                  </VStack>
                </HStack>
              )}
            </VStack>
          </HStack>

          <Alert
            title={row.alreadyDoneTitle}
            isPresented={row.alreadyDone}
            onIsPresentedChange={row.setAlreadyDone}
          >
            <Alert.Trigger>
              <Button
                onPress={row.markDone}
                modifiers={[
                  buttonStyle("borderless"),
                  frame({ width: checkboxSize, height: checkboxSize }),
                  contentShape(shapes.rectangle()),
                  accessibilityLabel(row.doneLabel),
                  accessibilityHint(row.doneHint),
                ]}
              >
                <Image
                  systemName="circle"
                  modifiers={[
                    font({
                      size: Math.round(
                        checkboxSize * (CHECKBOX_SYMBOL / CHECKBOX_HIT),
                      ),
                    }),
                    foregroundStyle(theme.accentInk),
                  ]}
                />
              </Button>
            </Alert.Trigger>
            <Alert.Actions>
              <Button label={row.alreadyDoneDismiss} role="cancel" />
            </Alert.Actions>
            <Alert.Message>
              <Text>{row.alreadyDoneMessage}</Text>
            </Alert.Message>
          </Alert>
        </HStack>
      </VStack>

      <SwipeActions.Actions edge="leading">
        <Button
          label={t("reminders.swipe.schedule")}
          systemImage="calendar"
          onPress={row.openEdit}
          modifiers={[tint(theme.primary)]}
        />
      </SwipeActions.Actions>

      <SwipeActions.Actions edge="trailing">
        <Button
          label={t("reminders.swipe.mute")}
          systemImage="bell.slash"
          onPress={onStopReminding}
          modifiers={[tint(theme.danger)]}
        />
      </SwipeActions.Actions>
    </SwipeActions>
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
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <List
        modifiers={[
          listStyle("plain"),
          scrollDisabled(true),
          listRowSpacing(0),
          scrollContentBackground("hidden"),
          ...panelModifiers(theme),
          frame({ height: metrics.rowHeight * items.length }),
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
      </List>
    </Host>
  );
}

type PermissionNoticeProps = {
  notice: ReturnType<typeof useReminderPermission>["notice"];
  theme: Theme;
};

function PermissionNotice({ notice, theme }: PermissionNoticeProps) {
  const { t } = useTranslation();

  return (
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <VStack
        alignment="leading"
        spacing={Spacing.sm}
        modifiers={[...panelModifiers(theme), padding({ all: Spacing.md })]}
      >
        <HStack alignment="top" spacing={Spacing.sm}>
          <Image
            systemName="bell.slash"
            modifiers={[typeFont("heading"), foregroundStyle(theme.warning)]}
          />
          <VStack alignment="leading" spacing={Spacing["2xs"]}>
            <Text
              modifiers={[typeFont("heading"), foregroundStyle(theme.text)]}
            >
              {t("reminders.permission.title")}
            </Text>
            <Text
              modifiers={[
                typeFont("bodyS"),
                foregroundStyle(theme.textSecondary),
              ]}
            >
              {notice.body}
            </Text>
          </VStack>
        </HStack>

        <Button
          label={notice.label}
          onPress={notice.onPress}
          modifiers={[
            typeFont("body"),
            buttonStyle("glassProminent"),
            controlSize("large"),
            tint(theme.primary),
            foregroundStyle(theme.onPrimary),
            accessibilityHint(notice.hint),
          ]}
        />
      </VStack>
    </Host>
  );
}

export default function RemindersScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  const { notice } = useReminderPermission();
  const {
    reminders,
    dueState,
    visibleSections,
    growNearEnd,
    handleStopReminding,
    clockTime,
  } = useRemindersData();
  const metrics = useReminderRowMetrics(CHECKBOX_HIT, SYMBOL_RATIO, true);

  return (
    <>
      <ScrollView
        style={[styles.scroll, { backgroundColor: theme.bg }]}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        scrollEventThrottle={16}
        onScroll={growNearEnd}
      >
        {reminders.length === 0 ? (
          <EmptyState
            icon={NOTIFICATIONS_ICON}
            title={t("reminders.empty.title")}
            description={t("reminders.empty.subtitle")}
            systemImage="bell"
          />
        ) : (
          <>
            {notice.visible ? (
              <PermissionNotice notice={notice} theme={theme} />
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
      </ScrollView>
      <PageHeader title={t("reminders.title")} />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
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
});
