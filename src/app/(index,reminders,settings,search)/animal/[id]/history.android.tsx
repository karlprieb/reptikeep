import {
  Column,
  DropdownMenu,
  DropdownMenuItem,
  Host,
  HorizontalDivider,
  Icon,
  IconButton,
  Row,
  Text,
  TextButton,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clip,
  fillMaxWidth,
  padding,
  semantics,
  Shapes,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ActivityHistoryList,
  ActivityPanel,
} from "@/components/activity-timeline";
import { ActivityTypeFilter } from "@/components/activity-type-filter";
import { AddActivitySheet } from "@/components/add-activity-sheet";
import { AnimalNotFound, useAnimalRoute } from "@/components/animal-route";
import { EmptyStateContent } from "@/components/empty-state";
import {
  TOP_BAR_HEIGHT,
  useActionIconSize,
  MAX_TOP_BAR_FONT_SCALE,
} from "@/utils/form-sheet-shared";
import { Radius, Spacing, StackAboveFontScale } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useAddActivity } from "@/hooks/use-add-activity";
import { useHistoryFilters } from "@/hooks/use-history-filters";
import { useColorScheme, useTheme } from "@/hooks/use-theme";
import {
  RANGE_PRESETS,
  rangeSummaryText,
  type RangePreset,
} from "@/utils/activity-filter";

import ADD_ICON from "@/assets/images/icons/add.xml";
import ARROW_BACK_ICON from "@/assets/images/icons/arrow-back.xml";
import CALENDAR_ICON from "@/assets/images/icons/calendar-month.xml";
import CHECK_ICON from "@/assets/images/icons/check.xml";
import FILTER_LIST_ICON from "@/assets/images/icons/filter-list.xml";

function RangeSummaryRow({
  from,
  to,
  count,
  stacked,
  onClear,
}: {
  from: string;
  to: string;
  count: number;
  stacked: boolean;
  onClear: () => void;
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  const summaryText = rangeSummaryText(t, from, to, count);

  const summary = (
    <Column
      horizontalAlignment="start"
      verticalArrangement={{ spacedBy: Spacing["2xs"] }}
      modifiers={[
        ...(stacked ? [fillMaxWidth()] : []),
        semantics({
          contentDescription: summaryText.label,
          mergeDescendants: true,
        }),
      ]}
    >
      <Text style={composeTextStyle("data")} color={theme.text}>
        {summaryText.span}
      </Text>
      <Text style={composeTextStyle("bodyS")} color={theme.textMuted}>
        {summaryText.count}
      </Text>
    </Column>
  );

  const clearButton = (
    <TextButton
      onClick={onClear}
      colors={{ contentColor: theme.accentInk }}
      modifiers={[
        semantics({
          contentDescription: [
            t("timeline.range.clear"),
            t("timeline.range.clearHint"),
          ].join(", "),
          mergeDescendants: true,
        }),
      ]}
    >
      <Text style={composeTextStyle("body")} color={theme.accentInk}>
        {t("timeline.range.clear")}
      </Text>
    </TextButton>
  );

  return (
    <Host
      style={historyStyles.rangeHost}
      matchContents={{ horizontal: false, vertical: true }}
    >
      {stacked ? (
        <Column
          horizontalAlignment="start"
          verticalArrangement={{ spacedBy: Spacing.xs }}
          modifiers={[fillMaxWidth()]}
        >
          {summary}
          {clearButton}
        </Column>
      ) : (
        <Row
          verticalAlignment="center"
          horizontalArrangement="spaceBetween"
          modifiers={[fillMaxWidth()]}
        >
          {summary}
          {clearButton}
        </Row>
      )}
    </Host>
  );
}

function FilteredEmptyPanel({
  animalName,
  onClear,
}: {
  animalName: string;
  onClear: () => void;
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Host
      style={historyStyles.rangeHost}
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
          systemImage="line.3.horizontal.decrease.circle"
          icon={FILTER_LIST_ICON}
          title={t("timeline.filtered.empty.title")}
          description={t("timeline.filtered.empty.subtitle", { animalName })}
          action={{
            label: t("timeline.filtered.empty.action"),
            onPress: onClear,
          }}
        />
      </Column>
    </Host>
  );
}

export default function AnimalHistoryScreen() {
  const theme = useTheme();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const { id, animal } = useAnimalRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const {
    entries,
    types,
    filter,
    activeType,
    shown,
    range,
    activeRange,
    setType,
    setPreset: applyPreset,
    clearFilters,
    openCustomRange: pushCustomRange,
  } = useHistoryFilters(id);
  const addActivity = useAddActivity(animal?.id);
  const iconSize = useActionIconSize();

  if (!animal) return <AnimalNotFound />;
  const setPreset = (next: RangePreset) => {
    setMenuOpen(false);
    applyPreset(next);
  };
  const openCustomRange = () => {
    setMenuOpen(false);
    pushCustomRange();
  };

  const filterBar = (
    <View style={historyStyles.filterBar}>
      {types.length > 1 ? (
        <ActivityTypeFilter
          types={types}
          selected={activeType}
          onSelect={setType}
        />
      ) : null}
      {range ? (
        <RangeSummaryRow
          from={range.from}
          to={range.to}
          count={shown.length}
          stacked={fontScale >= StackAboveFontScale}
          onClear={() => setPreset("all")}
        />
      ) : null}
    </View>
  );

  const contentPaddingTop =
    insets.top + TOP_BAR_HEIGHT * Math.min(fontScale, MAX_TOP_BAR_FONT_SCALE);

  return (
    <View style={[historyStyles.root, { backgroundColor: theme.bg }]}>
      {entries.length === 0 ? (
        <ScrollView
          style={historyStyles.scroll}
          contentContainerStyle={{
            paddingTop: contentPaddingTop,
            paddingBottom: insets.bottom + Spacing.xl,
            paddingHorizontal: Spacing.md,
          }}
        >
          <ActivityPanel
            entries={entries}
            animalId={id}
            animalName={animal.name}
            onAddActivity={addActivity.open}
          />
        </ScrollView>
      ) : shown.length === 0 ? (
        <ScrollView
          style={historyStyles.scroll}
          contentContainerStyle={{
            paddingTop: contentPaddingTop,
            paddingBottom: insets.bottom + Spacing.xl,
          }}
        >
          {filterBar}
          <View style={historyStyles.emptyPanel}>
            <FilteredEmptyPanel
              animalName={animal.name}
              onClear={clearFilters}
            />
          </View>
        </ScrollView>
      ) : (
        <View
          style={[
            historyStyles.list,
            {
              paddingTop: contentPaddingTop,
              paddingBottom: insets.bottom + Spacing.xl,
            },
          ]}
        >
          {filterBar}

          <ActivityHistoryList
            entries={shown}
            animalId={id}
            background={theme.bg}
          />
        </View>
      )}

      <View
        style={[historyStyles.topBar, { paddingTop: insets.top }]}
        pointerEvents="box-none"
      >
        <StatusBar
          barStyle={scheme === "dark" ? "light-content" : "dark-content"}
        />
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg }]}
        />
        <Host
          style={historyStyles.topBarHost}
          matchContents={{ horizontal: false, vertical: true }}
          seedColor={theme.primary}
        >
          <Row
            verticalAlignment="center"
            horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
            modifiers={[
              fillMaxWidth(),
              padding(4, Spacing["2xs"], Spacing.md, Spacing["2xs"]),
            ]}
          >
            <IconButton
              onClick={() => router.back()}
              colors={{ contentColor: theme.text }}
            >
              <Icon
                source={ARROW_BACK_ICON}
                tint={theme.text}
                size={iconSize}
                contentDescription={t("animal.back")}
              />
            </IconButton>

            <Text
              color={theme.text}
              maxLines={1}
              overflow="ellipsis"
              modifiers={[weight(1)]}
              style={{
                fontFamily: "Solway-Bold",
                fontSize: 22,
                lineHeight: 28,
              }}
            >
              {t("timeline.historyTitle")}
            </Text>

            <IconButton
              onClick={addActivity.open}
              colors={{ contentColor: theme.text }}
            >
              <Icon
                source={ADD_ICON}
                tint={theme.text}
                size={iconSize}
                contentDescription={t("animal.addActivity")}
              />
            </IconButton>

            <DropdownMenu
              expanded={menuOpen}
              onDismissRequest={() => setMenuOpen(false)}
              color={theme.surface}
            >
              <DropdownMenu.Trigger>
                <IconButton
                  onClick={() => setMenuOpen(true)}
                  colors={
                    activeRange
                      ? {
                          containerColor: theme.primarySurface,
                          contentColor: theme.onPrimarySurface,
                        }
                      : { contentColor: theme.textSecondary }
                  }
                >
                  <Icon
                    source={FILTER_LIST_ICON}
                    tint={
                      activeRange ? theme.onPrimarySurface : theme.textSecondary
                    }
                    size={iconSize}
                    contentDescription={t("timeline.range.label")}
                  />
                </IconButton>
              </DropdownMenu.Trigger>
              <DropdownMenu.Items>
                {RANGE_PRESETS.map((rangePreset) => (
                  <DropdownMenuItem
                    key={rangePreset}
                    onClick={() => setPreset(rangePreset)}
                  >
                    <DropdownMenuItem.Text>
                      <Text style={composeTextStyle("body")} color={theme.text}>
                        {t(`timeline.range.${rangePreset}`)}
                      </Text>
                    </DropdownMenuItem.Text>
                    {filter.preset === rangePreset ? (
                      <DropdownMenuItem.TrailingIcon>
                        <Icon
                          source={CHECK_ICON}
                          tint={theme.primaryStrong}
                          size={iconSize}
                        />
                      </DropdownMenuItem.TrailingIcon>
                    ) : null}
                  </DropdownMenuItem>
                ))}
                <HorizontalDivider color={theme.border} />
                <DropdownMenuItem onClick={openCustomRange}>
                  <DropdownMenuItem.Text>
                    <Text style={composeTextStyle("body")} color={theme.text}>
                      {t("timeline.range.custom")}
                    </Text>
                  </DropdownMenuItem.Text>
                  <DropdownMenuItem.LeadingIcon>
                    <Icon
                      source={CALENDAR_ICON}
                      tint={theme.text}
                      size={iconSize}
                    />
                  </DropdownMenuItem.LeadingIcon>
                  {filter.preset === "custom" ? (
                    <DropdownMenuItem.TrailingIcon>
                      <Icon
                        source={CHECK_ICON}
                        tint={theme.primaryStrong}
                        size={iconSize}
                      />
                    </DropdownMenuItem.TrailingIcon>
                  ) : null}
                </DropdownMenuItem>
              </DropdownMenu.Items>
            </DropdownMenu>
          </Row>
        </Host>
      </View>

      <AddActivitySheet
        visible={addActivity.visible}
        step={addActivity.step}
        animalName={animal.name}
        onClose={addActivity.close}
        onDismiss={addActivity.dismiss}
        onPick={addActivity.pick}
      />
    </View>
  );
}

const historyStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  list: {
    flex: 1,
    width: "100%",
  },
  filterBar: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  emptyPanel: {
    paddingHorizontal: Spacing.md,
  },
  rangeHost: {
    width: "100%",
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  topBarHost: {
    width: "100%",
  },
});
