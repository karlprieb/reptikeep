import { router } from "expo-router";
import type { TFunction } from "i18next";
import { useState } from "react";
import { Animated, useWindowDimensions } from "react-native";

export function useDraft<T extends object>(
  initial: () => T,
): [T, (patch: Partial<T>) => void] {
  const [draft, setDraft] = useState(initial);

  return [draft, (patch) => setDraft((current) => ({ ...current, ...patch }))];
}

export function optionalText(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function asEditOf<T extends { id: string; createdAt: string }>(
  record: T,
  existing: T,
): T {
  return { ...record, id: existing.id, createdAt: existing.createdAt };
}

export function commitActivity<T extends { id: string; createdAt: string }>(
  store: { add: (record: T) => void },
  record: T,
  existing: T | undefined,
): void {
  store.add(existing ? asEditOf(record, existing) : record);
  router.back();
}

export type FormSheetCopy = {
  title: string;
  cancel: string;
  cancelHint: string;
  save: string;
  saveHint: string;
};

export function formSheetCopy(
  t: TFunction,
  namespace: string,
  editing: boolean,
  animalName?: string,
): FormSheetCopy {
  return {
    title: t(`${namespace}.${editing ? "editTitle" : "title"}`),
    cancel: t(`${namespace}.cancel`),
    cancelHint: t(`${namespace}.cancelHint`),
    save: t(`${namespace}.save`),
    saveHint: t(`${namespace}.${editing ? "editSaveHint" : "saveHint"}`, {
      animalName,
    }),
  };
}

export type OptionRow<T extends string> = {
  value: T;
  label: string;
  selected: boolean;
};

export const INHERIT_OPTION = "inherit" as const;

export function defaultOptionRows<T extends string>(
  t: TFunction,
  options: readonly T[],
  describe: (value: T) => string,
  inherited: T | undefined,
  value: T | undefined,
): { rows: OptionRow<T | typeof INHERIT_OPTION>[]; summary: string } {
  const followGlobal =
    inherited === undefined
      ? undefined
      : t("defaults.followGlobal", { value: describe(inherited) });
  const rows: OptionRow<T | typeof INHERIT_OPTION>[] = [
    ...(followGlobal === undefined
      ? []
      : [
          {
            value: INHERIT_OPTION,
            label: followGlobal,
            selected: value === undefined,
          },
        ]),
    ...options.map((option) => ({
      value: option,
      label: describe(option),
      selected: value === option,
    })),
  ];
  const summary = value === undefined ? (followGlobal ?? "") : describe(value);
  return { rows, summary };
}

export function fromDefaultOption<T extends string>(
  selected: string,
): T | undefined {
  return selected === INHERIT_OPTION ? undefined : (selected as T);
}

export const TOP_BAR_HEIGHT = 64;
export const ACTION_ICON_SIZE = 24;

export const MAX_ICON_FONT_SCALE = 2;
export const MAX_TOP_BAR_FONT_SCALE = 1.5;

export function actionIconSize(fontScale: number) {
  return ACTION_ICON_SIZE * Math.min(fontScale, MAX_ICON_FONT_SCALE);
}

export function useActionIconSize() {
  const { fontScale } = useWindowDimensions();
  return actionIconSize(fontScale);
}

export const TITLE_LARGE = {
  fontFamily: "Solway-Bold",
  fontSize: 22,
  lineHeight: 28,
} as const;

const LIFT_RANGE = 8;

export function useScrollLift() {
  const [scrollY] = useState(() => new Animated.Value(0));
  const lifted = scrollY.interpolate({
    inputRange: [0, LIFT_RANGE],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true },
  );

  return { scrollY, lifted, onScroll };
}
