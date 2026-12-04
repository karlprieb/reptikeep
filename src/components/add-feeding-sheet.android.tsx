import {
  Box,
  Column,
  OutlinedTextField,
  Text,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import {
  background,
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
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { BackHandler, type LayoutRectangle } from "react-native";
import { useTranslation } from "react-i18next";

import {
  DateTimeField,
  MenuField,
  Section,
  SegmentedField,
  SwitchRow,
  FormScaffold,
} from "@/components/form-sheet";
import { fieldColors } from "@/constants/form-sheet-android";
import { useActionIconSize } from "@/utils/form-sheet-shared";
import { ComposeRingWidth, Radius, Spacing } from "@/constants/theme";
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
  const { t } = useTranslation();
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
  const handleFormLayout = (layout: LayoutRectangle) => {
    formOriginRef.current = layout;
    syncOverlayGeometry();
  };
  const handleFoodFieldLayout = (layout: LayoutRectangle) => {
    foodFieldLayoutRef.current = layout;
    syncOverlayGeometry();
  };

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

  const iconSize = useActionIconSize();

  return (
    <FormScaffold
      topBar={{
        namespace: "feedingForm",
        animalName,
        editing,
        saveDisabled: invalidWeight,
        onSave: save,
      }}
      onContentLayout={handleFormLayout}
      composeOverlay={
        <>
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
                  background(theme.border),
                  padding(
                    ComposeRingWidth,
                    ComposeRingWidth,
                    ComposeRingWidth,
                    ComposeRingWidth,
                  ),
                ]}
              >
                <Column
                  modifiers={[
                    fillMaxWidth(),
                    clip(Shapes.RoundedCorner(Radius.xs - ComposeRingWidth)),
                    background(theme.surface),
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
              </Column>
            </>
          ) : null}
        </>
      }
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
    </FormScaffold>
  );
}
