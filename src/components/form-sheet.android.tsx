import {
  Box,
  Button,
  Column,
  DatePickerDialog,
  DropdownMenuItem,
  ExposedDropdownMenu,
  ExposedDropdownMenuBox,
  Host,
  Icon,
  IconButton,
  ListItem,
  OutlinedTextField,
  Row,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Snackbar,
  SnackbarHost,
  Switch,
  Text,
  TimePickerDialog,
  useNativeState,
  type SnackbarHostRef,
} from "@expo/ui/jetpack-compose";
import {
  clip,
  defaultMinSize,
  fillMaxWidth,
  menuAnchor,
  onGloballyPositioned,
  padding,
  semantics,
  Shapes,
  toggleable,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  Animated,
  KeyboardAvoidingView,
  type LayoutRectangle,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Radius, Spacing, StackAboveFontScale } from "@/constants/theme";
import {
  EDGE_INSET,
  DATA_STYLE,
  fieldColors,
  formSheetAndroidStyles,
  LABEL_LARGE,
  TITLE_SMALL,
  type FormTheme,
} from "@/constants/form-sheet-android";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useColorScheme, useTheme } from "@/hooks/use-theme";
import {
  atClockTime,
  formatAbsoluteDate,
  formatDateTime,
  fromUtcMidnight,
  toCalendarDate,
} from "@/utils/format-date";
import {
  formSheetCopy,
  TITLE_LARGE,
  TOP_BAR_HEIGHT,
  useScrollLift,
  actionIconSize,
  MAX_TOP_BAR_FONT_SCALE,
} from "@/utils/form-sheet-shared";
import { joinA11y } from "@/utils/a11y";

import CALENDAR_ICON from "@/assets/images/icons/calendar-month.xml";
import CHECK_ICON from "@/assets/images/icons/check.xml";
import CLOSE_ICON from "@/assets/images/icons/close.xml";
import DROPDOWN_ICON from "@/assets/images/icons/arrow-drop-down.xml";

export type FormSheetTopBarProps = {
  namespace: string;
  animalName?: string;
  editing?: boolean;
  title?: string;
  saveLabel?: string;
  cancelLabel?: string;
  saveDisabled: boolean;
  cancelDisabled?: boolean;
  onCancel: () => void;
  onSave: () => void;
  lifted: Animated.AnimatedInterpolation<number>;
  insetsTop: number;
  iconSize: number;
};

export function FormSheetTopBar({
  namespace,
  animalName,
  editing = false,
  title,
  saveLabel,
  cancelLabel,
  saveDisabled,
  cancelDisabled = false,
  onCancel,
  onSave,
  lifted,
  insetsTop,
  iconSize,
}: FormSheetTopBarProps) {
  const theme = useTheme();
  const scheme = useColorScheme();
  const { t } = useTranslation();
  const copy = formSheetCopy(t, namespace, editing, animalName);

  return (
    <View
      style={[topBarStyles.topBar, { paddingTop: insetsTop }]}
      pointerEvents="box-none"
    >
      <StatusBar
        barStyle={scheme === "dark" ? "light-content" : "dark-content"}
      />
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg }]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: theme.surface, opacity: lifted },
        ]}
      />
      <Host
        style={topBarStyles.topBarHost}
        matchContents={{ horizontal: false, vertical: true }}
        seedColor={theme.primary}
      >
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
          modifiers={[
            fillMaxWidth(),
            defaultMinSize({ minHeight: TOP_BAR_HEIGHT }),
            padding(EDGE_INSET, Spacing["2xs"], Spacing.md, Spacing["2xs"]),
          ]}
        >
          <IconButton
            onClick={onCancel}
            enabled={!cancelDisabled}
            colors={{ contentColor: theme.textSecondary }}
          >
            <Icon
              source={CLOSE_ICON}
              tint={theme.textSecondary}
              size={iconSize}
              contentDescription={joinA11y([
                cancelLabel ?? copy.cancel,
                copy.cancelHint,
              ])}
            />
          </IconButton>

          <Text
            style={TITLE_LARGE}
            color={theme.text}
            maxLines={1}
            overflow="ellipsis"
            modifiers={[weight(1)]}
          >
            {title ?? copy.title}
          </Text>

          <Button
            onClick={onSave}
            enabled={!saveDisabled}
            modifiers={[
              semantics({
                contentDescription: joinA11y([
                  saveLabel ?? copy.save,
                  copy.saveHint,
                ]),
              }),
            ]}
            colors={{
              containerColor: theme.primary,
              contentColor: theme.onPrimary,
              disabledContainerColor: theme.surfaceSunken,
              disabledContentColor: theme.textMuted,
            }}
          >
            <Text style={LABEL_LARGE}>{saveLabel ?? copy.save}</Text>
          </Button>
        </Row>
      </Host>
    </View>
  );
}

const topBarStyles = StyleSheet.create({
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

const closeSheet = () => router.back();

export type FormScaffoldProps = {
  topBar: Omit<
    FormSheetTopBarProps,
    "lifted" | "insetsTop" | "iconSize" | "onCancel"
  > & { onCancel?: () => void };
  keyboardAvoiding?: boolean;
  onContentLayout?: (layout: LayoutRectangle) => void;
  composeOverlay?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

export function FormScaffold({
  topBar,
  keyboardAvoiding = true,
  onContentLayout,
  composeOverlay,
  footer,
  children,
}: FormScaffoldProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const { lifted, onScroll } = useScrollLift();
  const iconSize = actionIconSize(fontScale);

  const column = (
    <Column
      verticalArrangement={{ spacedBy: Spacing.xl }}
      horizontalAlignment="start"
      modifiers={[fillMaxWidth()]}
    >
      {children}
    </Column>
  );

  return (
    <KeyboardAvoidingView
      style={[formSheetAndroidStyles.root, { backgroundColor: theme.bg }]}
      behavior="padding"
      enabled={keyboardAvoiding}
    >
      <Animated.ScrollView
        style={formSheetAndroidStyles.scroll}
        contentContainerStyle={{
          paddingTop:
            insets.top +
            TOP_BAR_HEIGHT * Math.min(fontScale, MAX_TOP_BAR_FONT_SCALE),
          paddingBottom: insets.bottom + Spacing["2xl"],
          paddingHorizontal:
            Spacing.md * Math.min(fontScale, StackAboveFontScale),
        }}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={onScroll}
      >
        <Host
          style={formSheetAndroidStyles.host}
          matchContents={{ horizontal: false, vertical: true }}
          seedColor={theme.primary}
        >
          {onContentLayout || composeOverlay ? (
            <Box
              modifiers={[
                fillMaxWidth(),
                ...(onContentLayout
                  ? [onGloballyPositioned(onContentLayout)]
                  : []),
              ]}
            >
              {column}
              {composeOverlay}
            </Box>
          ) : (
            column
          )}
        </Host>
      </Animated.ScrollView>

      <FormSheetTopBar
        {...topBar}
        onCancel={topBar.onCancel ?? closeSheet}
        lifted={lifted}
        insetsTop={insets.top}
        iconSize={iconSize}
      />
      {footer}
    </KeyboardAvoidingView>
  );
}

export function Section({
  title,
  footer,
  footerColor,
  children,
}: {
  title?: string;
  footer?: string;
  footerColor?: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();

  return (
    <Column
      horizontalAlignment="start"
      verticalArrangement={{ spacedBy: Spacing.md }}
      modifiers={[fillMaxWidth()]}
    >
      {title ? (
        <Text style={TITLE_SMALL} color={theme.textSecondary}>
          {title}
        </Text>
      ) : null}
      {children}
      {footer ? (
        <Text
          style={composeTextStyle("bodyS")}
          color={footerColor ?? theme.textSecondary}
        >
          {footer}
        </Text>
      ) : null}
    </Column>
  );
}

export function LabeledRow({
  label,
  theme,
  children,
}: {
  label: string;
  theme: FormTheme;
  children: React.ReactNode;
}) {
  return (
    <Row
      verticalAlignment="center"
      horizontalArrangement="spaceBetween"
      modifiers={[fillMaxWidth()]}
    >
      <Text style={composeTextStyle("body")} color={theme.text}>
        {label}
      </Text>
      {children}
    </Row>
  );
}

export function SwitchRow({
  label,
  checked,
  onCheckedChange,
  theme,
  hint,
  accessibilityLabel,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  theme: FormTheme;
  hint?: string;
  accessibilityLabel?: string;
}) {
  return (
    <Box
      modifiers={[
        fillMaxWidth(),
        clip(Shapes.RoundedCorner(Radius.md)),
        toggleable(checked, () => onCheckedChange(!checked), {
          role: "switch",
        }),
        semantics({
          contentDescription: joinA11y([accessibilityLabel ?? label, hint]),
          mergeDescendants: true,
        }),
      ]}
    >
      <ListItem
        colors={{ containerColor: theme.bg, contentColor: theme.text }}
        modifiers={[fillMaxWidth()]}
      >
        <ListItem.HeadlineContent>
          <Text style={composeTextStyle("body")} color={theme.text}>
            {label}
          </Text>
        </ListItem.HeadlineContent>
        <ListItem.TrailingContent>
          <Switch
            value={checked}
            onCheckedChange={onCheckedChange}
            colors={{
              checkedThumbColor: theme.onPrimary,
              checkedTrackColor: theme.primary,
              uncheckedThumbColor: theme.textMuted,
              uncheckedTrackColor: theme.surfaceSunken,
              uncheckedBorderColor: theme.textMuted,
              disabledCheckedThumbColor: theme.onPrimary,
              disabledCheckedTrackColor: theme.primary,
              disabledUncheckedThumbColor: theme.textMuted,
              disabledUncheckedTrackColor: theme.surfaceSunken,
              disabledUncheckedBorderColor: theme.textMuted,
            }}
          />
        </ListItem.TrailingContent>
      </ListItem>
    </Box>
  );
}

export function MenuField<T extends string>({
  label,
  value,
  theme,
  iconSize,
  items,
  onSelect,
  hint,
}: {
  label: string;
  value: string;
  theme: FormTheme;
  iconSize: number;
  items: { value: T; label: string; selected: boolean }[];
  onSelect: (value: T) => void;
  hint?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const text = useNativeState(value);

  useEffect(() => {
    text.set(value);
  }, [text, value]);

  return (
    <ExposedDropdownMenuBox
      expanded={expanded}
      onExpandedChange={setExpanded}
      modifiers={[fillMaxWidth()]}
    >
      <OutlinedTextField
        value={text}
        readOnly
        singleLine
        colors={fieldColors(theme)}
        modifiers={[
          menuAnchor(),
          fillMaxWidth(),
          semantics({
            contentDescription: [label, value, hint].filter(Boolean).join(", "),
            mergeDescendants: true,
          }),
        ]}
      >
        <OutlinedTextField.Label>
          <Text>{label}</Text>
        </OutlinedTextField.Label>
        <OutlinedTextField.TrailingIcon>
          <Icon
            source={DROPDOWN_ICON}
            tint={theme.textSecondary}
            size={iconSize}
          />
        </OutlinedTextField.TrailingIcon>
      </OutlinedTextField>
      <ExposedDropdownMenu
        expanded={expanded}
        onDismissRequest={() => setExpanded(false)}
        containerColor={theme.surface}
      >
        {items.map((item) => (
          <DropdownMenuItem
            key={item.value}
            onClick={() => {
              onSelect(item.value);
              setExpanded(false);
            }}
          >
            <DropdownMenuItem.Text>
              <Text style={composeTextStyle("body")} color={theme.text}>
                {item.label}
              </Text>
            </DropdownMenuItem.Text>
            {item.selected ? (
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
      </ExposedDropdownMenu>
    </ExposedDropdownMenuBox>
  );
}

export function SegmentedField<T extends string>({
  value,
  options,
  labelFor,
  onChange,
  theme,
}: {
  value: T;
  options: readonly T[];
  labelFor: (value: T) => string;
  onChange: (value: T) => void;
  theme: FormTheme;
}) {
  return (
    <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
      {options.map((option) => (
        <SegmentedButton
          key={option}
          selected={value === option}
          onClick={() => onChange(option)}
          colors={{
            activeContainerColor: theme.primary,
            activeContentColor: theme.onPrimary,
            activeBorderColor: theme.primary,
            inactiveContainerColor: theme.surface,
            inactiveContentColor: theme.textSecondary,
            inactiveBorderColor: theme.border,
          }}
        >
          <SegmentedButton.Label>
            <Text style={LABEL_LARGE}>{labelFor(option)}</Text>
          </SegmentedButton.Label>
        </SegmentedButton>
      ))}
    </SingleChoiceSegmentedButtonRow>
  );
}

export function DateField({
  label,
  date,
  onSelect,
  theme,
  iconSize,
  confirmLabel,
  dismissLabel,
  minDate,
  maxDate,
}: {
  label: string;
  date: Date;
  onSelect: (date: Date) => void;
  theme: FormTheme;
  iconSize: number;
  confirmLabel: string;
  dismissLabel: string;
  minDate?: Date;
  maxDate?: Date;
}) {
  const { t } = useTranslation();
  const [showDialog, setShowDialog] = useState(false);
  const value = toCalendarDate(date);
  const displayText = formatAbsoluteDate(value);
  const text = useNativeState(displayText);

  useEffect(() => {
    text.set(displayText);
  }, [text, displayText]);

  return (
    <ExposedDropdownMenuBox
      expanded={showDialog}
      onExpandedChange={setShowDialog}
      modifiers={[fillMaxWidth()]}
    >
      <OutlinedTextField
        value={text}
        readOnly
        singleLine
        colors={fieldColors(theme)}
        textStyle={DATA_STYLE}
        modifiers={[
          menuAnchor(),
          fillMaxWidth(),
          semantics({
            contentDescription: [
              label,
              displayText,
              t("reptileForm.selectDate"),
            ].join(", "),
            mergeDescendants: true,
          }),
        ]}
      >
        <OutlinedTextField.Label>
          <Text>{label}</Text>
        </OutlinedTextField.Label>
        <OutlinedTextField.TrailingIcon>
          <Icon
            source={CALENDAR_ICON}
            tint={theme.textSecondary}
            size={iconSize}
          />
        </OutlinedTextField.TrailingIcon>
      </OutlinedTextField>
      {showDialog ? (
        <DatePickerDialog
          initialDate={value}
          selectableDates={
            minDate || maxDate ? { start: minDate, end: maxDate } : undefined
          }
          onDateSelected={(next) => {
            onSelect(
              atClockTime(
                fromUtcMidnight(next),
                date.getHours(),
                date.getMinutes(),
              ),
            );
            setShowDialog(false);
          }}
          onDismissRequest={() => setShowDialog(false)}
          color={theme.primary}
          confirmButtonLabel={confirmLabel}
          dismissButtonLabel={dismissLabel}
        />
      ) : null}
    </ExposedDropdownMenuBox>
  );
}

export function DateTimeField({
  label,
  date,
  onSelect,
  theme,
  iconSize,
  confirmLabel,
  dismissLabel,
  maxDate,
}: {
  label: string;
  date: Date;
  onSelect: (date: Date) => void;
  theme: FormTheme;
  iconSize: number;
  confirmLabel: string;
  dismissLabel: string;
  maxDate?: Date;
}) {
  const { t } = useTranslation();
  const [stage, setStage] = useState<"none" | "date" | "time">("none");
  const [pendingDay, setPendingDay] = useState<Date>();
  const calendarValue = toCalendarDate(date);
  const displayText = formatDateTime(date);
  const text = useNativeState(displayText);

  useEffect(() => {
    text.set(displayText);
  }, [text, displayText]);

  return (
    <ExposedDropdownMenuBox
      expanded={stage !== "none"}
      onExpandedChange={(expanded) => setStage(expanded ? "date" : "none")}
      modifiers={[fillMaxWidth()]}
    >
      <OutlinedTextField
        value={text}
        readOnly
        singleLine
        colors={fieldColors(theme)}
        textStyle={DATA_STYLE}
        modifiers={[
          menuAnchor(),
          fillMaxWidth(),
          semantics({
            contentDescription: [
              label,
              displayText,
              t("reptileForm.selectDate"),
            ].join(", "),
            mergeDescendants: true,
          }),
        ]}
      >
        <OutlinedTextField.Label>
          <Text>{label}</Text>
        </OutlinedTextField.Label>
        <OutlinedTextField.TrailingIcon>
          <Icon
            source={CALENDAR_ICON}
            tint={theme.textSecondary}
            size={iconSize}
          />
        </OutlinedTextField.TrailingIcon>
      </OutlinedTextField>
      {stage === "date" ? (
        <DatePickerDialog
          initialDate={calendarValue}
          selectableDates={maxDate ? { end: maxDate } : undefined}
          onDateSelected={(next) => {
            setPendingDay(fromUtcMidnight(next));
            setStage("time");
          }}
          onDismissRequest={() => setStage("none")}
          color={theme.primary}
          confirmButtonLabel={confirmLabel}
          dismissButtonLabel={dismissLabel}
        />
      ) : null}
      {stage === "time" && pendingDay ? (
        <TimePickerDialog
          initialDate={date.toISOString()}
          confirmButtonLabel={confirmLabel}
          dismissButtonLabel={dismissLabel}
          color={theme.primary}
          onDateSelected={(picked) => {
            const next = atClockTime(
              pendingDay,
              picked.getHours(),
              picked.getMinutes(),
            );
            onSelect(maxDate && next > maxDate ? maxDate : next);
            setStage("none");
          }}
          onDismissRequest={() => setStage("none")}
        />
      ) : null}
    </ExposedDropdownMenuBox>
  );
}

export function FormSheetSnackbar({
  ref,
  insetsBottom,
  theme,
}: {
  ref: React.Ref<SnackbarHostRef>;
  insetsBottom: number;
  theme: FormTheme;
}) {
  return (
    <View
      style={[
        formSheetAndroidStyles.snackbar,
        { bottom: insetsBottom + Spacing.md },
      ]}
      pointerEvents="box-none"
    >
      <Host matchContents>
        <SnackbarHost ref={ref} modifiers={[fillMaxWidth()]}>
          <Snackbar
            containerColor={theme.surfaceSunken}
            contentColor={theme.text}
            actionContentColor={theme.text}
            dismissActionContentColor={theme.textSecondary}
          />
        </SnackbarHost>
      </Host>
    </View>
  );
}
