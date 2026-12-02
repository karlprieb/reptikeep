import { router } from "expo-router";
import { useState } from "react";
import { Animated } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddReptileFab, FAB_CLEARANCE } from "@/components/add-reptile-fab";
import {
  BAR_HEIGHT,
  MaterialAppBar,
  type AppBarMenuItem,
} from "@/components/material-app-bar";
import { ReptileList } from "@/components/reptile-list";
import { useReptileList } from "@/hooks/use-reptile-list";

const handleAdd = () => router.push("/add-reptile");

const MENU_ICON = require("@/assets/images/icons/more-vert.xml");

export default function ReptilesScreen() {
  const { t } = useTranslation();
  const list = useReptileList();

  const [scrollY] = useState(() => new Animated.Value(0));
  const insets = useSafeAreaInsets();
  const appBarHeight = insets.top + BAR_HEIGHT;

  const menuItems: AppBarMenuItem[] = [
    ...list.fieldRows.map<AppBarMenuItem>((row) => ({
      key: `sort-${row.value}`,
      type: "item",
      label: row.label,
      selected: row.selected,
      onPress: () => list.setSortField(row.value),
    })),
    { key: "direction-divider", type: "divider" },
    ...list.directionRows.map<AppBarMenuItem>((row) => ({
      key: `direction-${row.value}`,
      type: "item",
      label: row.label,
      selected: row.selected,
      onPress: () => list.setSortDirection(row.value),
    })),
    { key: "view-divider", type: "divider" },
    ...list.viewRows.map<AppBarMenuItem>((row) => ({
      key: `view-${row.value}`,
      type: "item",
      label: row.label,
      selected: row.selected,
      onPress: () => {
        scrollY.setValue(0);
        list.setView(row.value);
      },
    })),
  ];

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
        scrollY={scrollY}
        contentInsetTop={appBarHeight}
        contentInsetBottom={FAB_CLEARANCE}
      />

      <AddReptileFab
        onPress={handleAdd}
        accessibilityLabel={t("a11y.addReptile.label")}
        accessibilityHint={t("a11y.addReptile.hint")}
      />

      <MaterialAppBar
        title={t("reptiles.title")}
        scrollY={scrollY}
        menu={{
          icon: MENU_ICON,
          accessibilityLabel: t("reptiles.options"),
          items: menuItems,
        }}
      />
    </>
  );
}
