import {
  Box,
  Column,
  Host,
  OutlinedTextField,
  Text,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import {
  background,
  border,
  clickable,
  clip,
  defaultMinSize,
  dropShadow,
  fillMaxWidth,
  height,
  offset,
  onGloballyPositioned,
  padding,
  semantics,
  Shapes,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  BackHandler,
  useWindowDimensions,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DateTimeField,
  FormSheetTopBar,
  MenuField,
  Section,
  SegmentedField,
  SwitchRow,
} from "@/components/form-sheet";
import {
  formSheetAndroidStyles as styles,
  fieldColors,
} from "@/constants/form-sheet-android";
import {
  ACTION_ICON_SIZE,
  TOP_BAR_HEIGHT,
  useScrollLift,
} from "@/utils/form-sheet-shared";
import { Radius, Spacing, StackAboveFontScale } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useFeedingForm } from "@/hooks/use-feeding-form";
import { useTheme } from "@/hooks/use-theme";
import { type FeedingActivity } from "@/state/feeding";
import { FEEDING_MEASURES } from "@/state/logging-defaults";
import { WEIGHT_UNITS } from "@/utils/weight-unit";

type AddFeedingSheetProps = {
  animalId: string;
  animalName: string;
  activity?: FeedingActivity;
};

export function AddFeedingSheet({
  animalId,
  animalName,
  activity,
}: AddFeedingSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const foodType = useNativeState(activity?.foodType ?? "");
  const foodTypeSelection = useNativeState({
    start: (activity?.foodType ?? "").length,
    end: (activity?.foodType ?? "").length,
  });
  const {
    draft,
    updateDraft,
    editing,
    foodSuggestions,
    invalidWeight,
    mealFooter,
    changeWeightUnit,
    save,
  } = useFeedingForm({
    animalId,
    activity,
    foodTypeField: { text: foodType, selection: foodTypeSelection },
  });
  const fields = {
    foodType,
    amount: useNativeState(draft.amount),
    weight: useNativeState(draft.weight),
    notes: useNativeState(draft.notes),
  };
  const formOriginRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const foodFieldLayoutRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [overlayGeometry, setOverlayGeometry] = useState({
    offsetX: 0,
    offsetY: 0,
    width: 0,
    aboveHeight: 0,
    belowHeight: 0,
  });
  const syncOverlayGeometry = () => {
    const fieldTop = foodFieldLayoutRef.current.y - formOriginRef.current.y;
    const fieldBottom = fieldTop + foodFieldLayoutRef.current.height;
    const next = {
      offsetX: foodFieldLayoutRef.current.x - formOriginRef.current.x,
      offsetY: fieldBottom,
      width: foodFieldLayoutRef.current.width,
      aboveHeight: fieldTop,
      belowHeight: Math.max(0, formOriginRef.current.height - fieldBottom),
    };
    setOverlayGeometry((prev) =>
      prev.offsetX === next.offsetX &&
      prev.offsetY === next.offsetY &&
      prev.width === next.width &&
      prev.aboveHeight === next.aboveHeight &&
      prev.belowHeight === next.belowHeight
        ? prev
        : next,
    );
  };
  const handleFormLayout = (layout: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => {
    formOriginRef.current = layout;
    syncOverlayGeometry();
  };
  const handleFoodFieldLayout = (layout: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => {
    foodFieldLayoutRef.current = layout;
    syncOverlayGeometry();
  };
  const { lifted, onScroll } = useScrollLift();

  const handleBackPress = useEffectEvent(() => {
    foodSuggestions.dismiss();
    return true;
  });

  useEffect(() => {
    if (!foodSuggestions.visible) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );
    return () => subscription.remove();
  }, [foodSuggestions.visible]);

  const iconSize = ACTION_ICON_SIZE * Math.min(fontScale, 2);
  const horizontalInset = Spacing.md * Math.min(fontScale, StackAboveFontScale);

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.bg }]}
      behavior="padding"
    >
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: insets.top + TOP_BAR_HEIGHT * Math.min(fontScale, 1.5),
          paddingBottom: insets.bottom + Spacing["2xl"],
          paddingHorizontal: horizontalInset,
        }}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={onScroll}
      >
        <Host
          style={styles.host}
          matchContents={{ horizontal: false, vertical: true }}
          seedColor={theme.primary}
        >
          <Box
            modifiers={[
              fillMaxWidth(),
              // eslint-disable-next-line react-hooks/refs -- runs from a native layout callback, never during render
              onGloballyPositioned(handleFormLayout),
            ]}
          >
            <Column
              verticalArrangement={{ spacedBy: Spacing.xl }}
              horizontalAlignment="start"
              modifiers={[fillMaxWidth()]}
            >
              <Section
                title={t("feedingForm.timing")}
                footer={t("feedingForm.timingHint", { animalName })}
              >
                <DateTimeField
                  label={t("feedingForm.when")}
                  date={draft.occurredAt}
                  onSelect={(value) => updateDraft({ occurredAt: value })}
                  theme={theme}
                  iconSize={iconSize}
                  confirmLabel={t("newReptile.save")}
                  dismissLabel={t("newReptile.cancel")}
                  maxDate={new Date()}
                />
              </Section>

              <Section
                title={t("feedingForm.mealDetails")}
                footer={mealFooter.text}
                footerColor={mealFooter.color}
              >
                <OutlinedTextField
                  value={fields.foodType}
                  selection={foodTypeSelection}
                  onValueChange={(value) => updateDraft({ foodType: value })}
                  onFocusChanged={foodSuggestions.handleFocusChange}
                  colors={fieldColors(theme)}
                  keyboardOptions={{ capitalization: "sentences" }}
                  singleLine
                  modifiers={[
                    fillMaxWidth(),
                    // eslint-disable-next-line react-hooks/refs -- runs from a native layout callback, never during render
                    onGloballyPositioned(handleFoodFieldLayout),
                    semantics({ role: "dropdownList" }),
                  ]}
                >
                  <OutlinedTextField.Label>
                    <Text>{t("feedingForm.foodType")}</Text>
                  </OutlinedTextField.Label>
                </OutlinedTextField>

                <SegmentedField
                  value={draft.measure}
                  options={FEEDING_MEASURES}
                  labelFor={(measure) => t(`feedingForm.measure.${measure}`)}
                  onChange={(measure) => updateDraft({ measure })}
                  theme={theme}
                />

                {draft.measure === "amount" ? (
                  <OutlinedTextField
                    value={fields.amount}
                    onValueChange={(value) => updateDraft({ amount: value })}
                    colors={fieldColors(theme)}
                    singleLine
                    modifiers={[fillMaxWidth()]}
                  >
                    <OutlinedTextField.Label>
                      <Text>{t("feedingForm.amount")}</Text>
                    </OutlinedTextField.Label>
                  </OutlinedTextField>
                ) : (
                  <>
                    <OutlinedTextField
                      value={fields.weight}
                      onValueChange={(value) => updateDraft({ weight: value })}
                      colors={fieldColors(theme)}
                      keyboardOptions={{ keyboardType: "decimal" }}
                      isError={invalidWeight}
                      singleLine
                      modifiers={[fillMaxWidth()]}
                    >
                      <OutlinedTextField.Label>
                        <Text>{t("feedingForm.feederWeight")}</Text>
                      </OutlinedTextField.Label>
                    </OutlinedTextField>
                    <MenuField
                      label={t("feedingForm.weightUnit")}
                      value={t(`feedingForm.units.${draft.weightUnit}`)}
                      theme={theme}
                      iconSize={iconSize}
                      items={WEIGHT_UNITS.map((unit) => ({
                        value: unit,
                        label: t(`feedingForm.units.${unit}`),
                        selected: unit === draft.weightUnit,
                      }))}
                      onSelect={(weightUnit) =>
                        fields.weight.set(changeWeightUnit(weightUnit))
                      }
                    />
                  </>
                )}
              </Section>

              <Section title={t("feedingForm.outcome")}>
                <SwitchRow
                  label={t("feedingForm.frozen")}
                  checked={draft.frozen}
                  onCheckedChange={(frozen) => updateDraft({ frozen })}
                  theme={theme}
                />
                <SwitchRow
                  label={t("feedingForm.refused")}
                  checked={draft.refused}
                  onCheckedChange={(refused) => updateDraft({ refused })}
                  theme={theme}
                />
              </Section>

              <Section title={t("feedingForm.notes")}>
                <OutlinedTextField
                  value={fields.notes}
                  onValueChange={(value) => updateDraft({ notes: value })}
                  colors={fieldColors(theme)}
                  keyboardOptions={{ capitalization: "sentences" }}
                  singleLine={false}
                  minLines={3}
                  maxLines={4}
                  modifiers={[fillMaxWidth()]}
                >
                  <OutlinedTextField.Label>
                    <Text>{t("feedingForm.notesPlaceholder")}</Text>
                  </OutlinedTextField.Label>
                </OutlinedTextField>
              </Section>
            </Column>

            {foodSuggestions.visible ? (
              <>
                <Box
                  modifiers={[
                    fillMaxWidth(),
                    height(overlayGeometry.aboveHeight),
                    clickable(foodSuggestions.dismiss, {
                      indication: false,
                    }),
                    semantics({
                      contentDescription: t(
                        "a11y.feedingForm.dismissSuggestions",
                      ),
                    }),
                  ]}
                />
                <Box
                  modifiers={[
                    offset(0, overlayGeometry.offsetY),
                    fillMaxWidth(),
                    height(overlayGeometry.belowHeight),
                    clickable(foodSuggestions.dismiss, {
                      indication: false,
                    }),
                    semantics({
                      contentDescription: t(
                        "a11y.feedingForm.dismissSuggestions",
                      ),
                    }),
                  ]}
                />
              </>
            ) : null}
            {foodSuggestions.visible ? (
              <Column
                modifiers={[
                  offset(overlayGeometry.offsetX, overlayGeometry.offsetY),
                  width(overlayGeometry.width),
                  dropShadow(Shapes.RoundedCorner(Radius.xs), {
                    radius: 10,
                    offsetY: 3,
                    alpha: 0.3,
                  }),
                  clip(Shapes.RoundedCorner(Radius.xs)),
                  background(theme.surface),
                  border(1, theme.border),
                ]}
              >
                {foodSuggestions.suggestions.map((option) => (
                  <Box
                    key={option}
                    contentAlignment="centerStart"
                    modifiers={[
                      fillMaxWidth(),
                      defaultMinSize({ minHeight: 48 }),
                      clickable(() => foodSuggestions.select(option)),
                      padding(Spacing.md, 0, Spacing.md, 0),
                      semantics({
                        contentDescription: [
                          option,
                          t("a11y.feedingForm.foodTypeSuggestion.hint"),
                        ].join(", "),
                        role: "button",
                        mergeDescendants: true,
                      }),
                    ]}
                  >
                    <Text style={composeTextStyle("body")} color={theme.text}>
                      {option}
                    </Text>
                  </Box>
                ))}
              </Column>
            ) : null}
          </Box>
        </Host>
      </Animated.ScrollView>

      <FormSheetTopBar
        namespace="feedingForm"
        animalName={animalName}
        editing={editing}
        saveDisabled={invalidWeight}
        onCancel={() => router.back()}
        onSave={save}
        lifted={lifted}
        insetsTop={insets.top}
        iconSize={iconSize}
      />
    </KeyboardAvoidingView>
  );
}
