import { Stack } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { AddActivitySheet } from "@/components/add-activity-sheet";
import { AnimalDetail } from "@/components/animal-detail";
import { AnimalNotFound, useAnimalRoute } from "@/components/animal-route";
import { Spacing } from "@/constants/theme";
import { useAddActivity } from "@/hooks/use-add-activity";
import { useAnimalScreenActions } from "@/hooks/use-animal-screen-actions";
import { useTheme } from "@/hooks/use-theme";

export default function AnimalDetailScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const headerHeight = useHeaderHeight();
  const { id, animal } = useAnimalRoute();
  const addActivity = useAddActivity(animal?.id);
  const { confirmDelete, openLabel, openDocuments, openEdit } =
    useAnimalScreenActions(id, animal);

  if (!animal) return <AnimalNotFound />;

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="plus"
          tintColor={theme.text}
          accessibilityLabel={t("animal.addActivity")}
          onPress={addActivity.open}
        />
        <Stack.Toolbar.Menu
          icon="ellipsis"
          tintColor={theme.text}
          accessibilityLabel={t("animal.actions")}
          accessibilityHint={t("animal.actionsHint")}
        >
          <Stack.Toolbar.MenuAction icon="qrcode" onPress={openLabel}>
            {t("label.menuItem")}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="doc.text" onPress={openDocuments}>
            {t("documents.title")}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="square.and.pencil" onPress={openEdit}>
            {t("common.edit")}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="trash"
            destructive
            onPress={confirmDelete}
          >
            {t("common.delete")}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>

      <ScrollView
        style={{ backgroundColor: theme.bg }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
      >
        <View style={animal.photo ? { marginTop: -headerHeight } : undefined}>
          <AnimalDetail animal={animal} onAddActivity={addActivity.open} />
        </View>
      </ScrollView>

      <AddActivitySheet
        visible={addActivity.visible}
        step={addActivity.step}
        animalName={animal.name}
        onClose={addActivity.close}
        onDismiss={addActivity.dismiss}
        onPick={addActivity.pick}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing.xl,
  },
});
