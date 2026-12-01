import { Picker, Text } from "@expo/ui/swift-ui";
import {
  accessibilityHint,
  accessibilityLabel,
  background,
  environment,
  foregroundStyle,
  listRowBackground,
  pickerStyle,
  scrollContentBackground,
  tag,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { router, Stack } from "expo-router";
import { Keyboard } from "react-native";
import { useTranslation } from "react-i18next";

import { Typography } from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useColorScheme, useTheme } from "@/hooks/use-theme";
import type { SupportedLanguage } from "@/i18n/resolve-language";
import { swiftUILocaleIdentifier } from "@/i18n/resolve-language";
import {
  defaultOptionRows,
  formSheetCopy,
  fromDefaultOption,
  INHERIT_OPTION,
} from "@/utils/form-sheet-shared";

export type FormSheetChromeProps = {
  namespace: string;
  animalName?: string;
  editing?: boolean;
  saveDisabled: boolean;
  cancelDisabled?: boolean;
  onSave: () => void;
};

export function FormSheetChrome({
  namespace,
  animalName,
  editing = false,
  saveDisabled,
  cancelDisabled = false,
  onSave,
}: FormSheetChromeProps) {
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const { t } = useTranslation();
  const copy = formSheetCopy(t, namespace, editing, animalName);

  const closeAfter = (action: () => void) => () => {
    Keyboard.dismiss();
    action();
  };

  return (
    <>
      <Stack.Title
        style={{ fontFamily: Typography.title.fontFamily, color: theme.text }}
      >
        {copy.title}
      </Stack.Title>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          tintColor={theme.textSecondary}
          accessibilityLabel={copy.cancel}
          accessibilityHint={copy.cancelHint}
          disabled={cancelDisabled}
          onPress={closeAfter(() => router.back())}
        >
          {copy.cancel}
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          tintColor={theme.primary}
          style={{
            color: saveDisabled
              ? theme.textSecondary
              : colorScheme === "dark"
                ? theme.text
                : theme.onPrimary,
          }}
          accessibilityLabel={copy.save}
          accessibilityHint={copy.saveHint}
          variant="done"
          disabled={saveDisabled}
          onPress={closeAfter(onSave)}
        >
          {copy.save}
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}

export function FormSectionHeader({ children }: { children: string }) {
  const theme = useTheme();

  return (
    <Text
      modifiers={[typeFont("heading"), foregroundStyle(theme.textSecondary)]}
    >
      {children}
    </Text>
  );
}

export function FormSectionFooter({
  children,
  color,
}: {
  children: string;
  color?: string;
}) {
  const theme = useTheme();

  return (
    <Text
      modifiers={[
        typeFont("bodyS"),
        foregroundStyle(color ?? theme.textSecondary),
      ]}
    >
      {children}
    </Text>
  );
}

type DefaultPickerProps<T extends string> = {
  label: string;
  hint: string;
  options: readonly T[];
  describe: (value: T) => string;
  inherited?: T;
  value: T | undefined;
  onChange: (value: T | undefined) => void;
};

export function DefaultPicker<T extends string>({
  label,
  hint,
  options,
  describe,
  inherited,
  value,
  onChange,
}: DefaultPickerProps<T>) {
  const theme = useTheme();
  const { t } = useTranslation();

  const { rows } = defaultOptionRows(t, options, describe, inherited, value);

  return (
    <Picker
      label={label}
      selection={value ?? INHERIT_OPTION}
      onSelectionChange={(selected) =>
        onChange(fromDefaultOption<T>(selected as string))
      }
      modifiers={[
        accessibilityLabel(label),
        accessibilityHint(hint),
        pickerStyle("menu"),
        listRowBackground(theme.surface),
      ]}
    >
      {rows.map((row) => (
        <Text key={row.value} modifiers={[tag(row.value)]}>
          {row.label}
        </Text>
      ))}
    </Picker>
  );
}

export function useFormModifiers() {
  const theme = useTheme();
  const { i18n } = useTranslation();

  return {
    form: [
      tint(theme.accentInk),
      scrollContentBackground("hidden"),
      background(theme.bg),
      environment(
        "locale",
        swiftUILocaleIdentifier(i18n.language as SupportedLanguage),
      ),
    ],
    row: [listRowBackground(theme.surface)],
  };
}
