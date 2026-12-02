import { router, Stack } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { Platform, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "react-i18next";

import { PageHeader } from "@/components/page-header";
import { ReptileList } from "@/components/reptile-list";
import { useReptileList } from "@/hooks/use-reptile-list";
import { useTheme } from "@/hooks/use-theme";
import type { ReptileViewMode } from "@/state/settings";
import type { SortDirection } from "@/utils/animal-sort";

const handleAdd = () => router.push("/add-reptile");

const GLASS_TAB_BAR = parseInt(String(Platform.Version), 10) >= 26;
const CLASSIC_TAB_BAR_HEIGHT = 49;

const VIEW_ICONS: Record<
  ReptileViewMode,
  "square.grid.2x2" | "square" | "list.bullet"
> = {
  cards: "square",
  grid: "square.grid.2x2",
  list: "list.bullet",
};

const DIRECTION_ICONS: Record<SortDirection, "arrow.up" | "arrow.down"> = {
  asc: "arrow.up",
  desc: "arrow.down",
};

export default function ReptilesScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const list = useReptileList();
  const windowHeight = useWindowDimensions().height;
  const headerHeight = useHeaderHeight();
  const safeAreaBottom = useSafeAreaInsets().bottom;
  const tabBarHeight =
    safeAreaBottom + (GLASS_TAB_BAR ? 0 : CLASSIC_TAB_BAR_HEIGHT);
  const emptyMinHeight = windowHeight - headerHeight - tabBarHeight;

  return (
    <>
      <ReptileList
        key={list.view}
        animals={list.animals}
        lastFed={list.lastFed}
        lastWaterChange={list.lastWater}
        lastClean={list.lastClean}
        viewMode={list.view}
        onAddPress={handleAdd}
        emptyMinHeight={emptyMinHeight}
      />

      <PageHeader
        title={t("reptiles.title")}
        actions={[
          {
            key: "add",
            icon: "plus",
            accessibilityLabel: t("a11y.addReptile.label"),
            accessibilityHint: t("a11y.addReptile.hint"),
            tintColor: theme.text,
            onPress: handleAdd,
          },
        ]}
        menu={
          <Stack.Toolbar.Menu
            icon="ellipsis"
            tintColor={theme.text}
            accessibilityLabel={t("reptiles.options")}
            accessibilityHint={t("reptiles.optionsHint")}
          >
            <Stack.Toolbar.Menu inline>
              <Stack.Toolbar.Menu
                title={t("reptiles.sort.by")}
                icon="arrow.up.arrow.down"
              >
                <Stack.Toolbar.Menu inline>
                  {list.fieldRows.map((row) => (
                    <Stack.Toolbar.MenuAction
                      key={row.value}
                      isOn={row.selected}
                      onPress={() => list.setSortField(row.value)}
                    >
                      {row.label}
                    </Stack.Toolbar.MenuAction>
                  ))}
                </Stack.Toolbar.Menu>
                <Stack.Toolbar.Menu inline>
                  {list.directionRows.map((row) => (
                    <Stack.Toolbar.MenuAction
                      key={row.value}
                      icon={DIRECTION_ICONS[row.value]}
                      isOn={row.selected}
                      onPress={() => list.setSortDirection(row.value)}
                    >
                      {row.label}
                    </Stack.Toolbar.MenuAction>
                  ))}
                </Stack.Toolbar.Menu>
              </Stack.Toolbar.Menu>
            </Stack.Toolbar.Menu>
            <Stack.Toolbar.Menu inline>
              {list.viewRows.map((row) => (
                <Stack.Toolbar.MenuAction
                  key={row.value}
                  icon={VIEW_ICONS[row.value]}
                  isOn={row.selected}
                  onPress={() => list.setView(row.value)}
                >
                  {row.label}
                </Stack.Toolbar.MenuAction>
              ))}
            </Stack.Toolbar.Menu>
          </Stack.Toolbar.Menu>
        }
      />
    </>
  );
}
