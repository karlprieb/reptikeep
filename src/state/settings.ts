import { observable } from "@legendapp/state";
import { syncObservable } from "@legendapp/state/sync";
import * as Localization from "expo-localization";

import i18n, { resolveLanguage, type SupportedLanguage } from "@/i18n";
import type { LabelSize, LabelTarget, PaperSize } from "@/utils/animal-label";
import type { AnimalSort } from "@/utils/animal-sort";
import { persistPlugin } from "./persist";

export type LanguageSetting = "system" | SupportedLanguage;

export type ReptileViewMode = "cards" | "grid" | "list";

export const VIEW_MODES: readonly ReptileViewMode[] = ["cards", "grid", "list"];

export const LANGUAGE_OPTIONS: readonly {
  value: LanguageSetting;
  labelKey: string;
}[] = [
  { value: "system", labelKey: "settings.followDevice" },
  { value: "en", labelKey: "settings.english" },
  { value: "pt-BR", labelKey: "settings.portuguese" },
];

export interface LabelDefaults {
  size: LabelSize;
  target: LabelTarget;
  paper: PaperSize;
  customWidthMm: number;
}

const DEFAULT_REPTILE_SORT: AnimalSort = { field: "name", direction: "asc" };

export const DEFAULT_LABEL_DEFAULTS: LabelDefaults = {
  size: "card",
  target: "profile",
  paper: "a4",
  customWidthMm: 122,
};

export const settings$ = observable({
  language: "system" as LanguageSetting,
  reptileSort: DEFAULT_REPTILE_SORT,
  reptileView: "cards" as ReptileViewMode,
  labelDefaults: DEFAULT_LABEL_DEFAULTS,
});

export function setLanguage(lang: LanguageSetting): void {
  settings$.language.set(lang);
  applyLanguage(lang);
}

export function setReptileSort(sort: AnimalSort): void {
  settings$.reptileSort.set(sort);
}

export function setReptileView(view: ReptileViewMode): void {
  settings$.reptileView.set(view);
}

export function setLabelDefaults(patch: Partial<LabelDefaults>): void {
  settings$.labelDefaults.set({ ...settings$.labelDefaults.peek(), ...patch });
}

function applyLanguage(lang: LanguageSetting): void {
  const deviceLocales = Localization.getLocales();
  const override = lang === "system" ? undefined : lang;
  const resolved = resolveLanguage(override, deviceLocales);
  i18n.changeLanguage(resolved);
}

syncObservable(settings$, {
  persist: {
    name: "settings",
    plugin: persistPlugin,
  },
});

const currentOverride = settings$.language.peek();
applyLanguage(currentOverride);
