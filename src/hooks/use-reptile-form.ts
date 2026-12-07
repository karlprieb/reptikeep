import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useValue } from "@legendapp/state/react";
import type { SupportedLanguage } from "@/i18n/resolve-language";
import type {
  CareRoutineSectionProps,
  DefaultField,
  DefaultFieldInput,
  SpeciesSuggestion,
} from "@/components/reptile-form-sheet.types";
import {
  careScheduleFromFields,
  describeSchedule,
  isScheduleValid,
  SCHEDULE_INHERIT,
  type ScheduleSelection,
  scheduleCustomDays,
  scheduleFromFields,
  scheduleSelection,
} from "@/utils/schedule";
import {
  careSchedules$,
  type AnimalSchedule,
  type CareRoutine,
  type CareSchedule,
} from "@/state/care-schedule";
import { DEFECATION_TYPES } from "@/state/defecation";
import { WEIGHT_UNITS } from "@/utils/weight-unit";
import { defaultOptionRows } from "@/utils/form-sheet-shared";
import {
  type ReptileSpecies,
  searchReptileCommonName,
  searchScientificName,
} from "@/constants/reptile-species";
import {
  defaults$,
  FEEDING_MEASURES,
  type AnimalLoggingDefaults,
} from "@/state/logging-defaults";
import {
  deleteManagedAnimalPhoto,
  getAnimalPhotoUri,
  importAnimalPhoto,
  isManagedAnimalPhoto,
  type AnimalPhotoSource,
} from "@/utils/animal-photo-storage";
import {
  formatClockTime,
  fromCalendarDate,
  toCalendarDate,
} from "@/utils/format-date";
import { addAnimal, createAnimal, type Animal } from "@/state/animal";
import { reminders$ } from "@/state/reminders";
import {
  askForReminderPermission,
  requestReminderPermission,
} from "@/state/notifications";

const SEX_VALUES: Animal["sex"][] = ["unknown", "male", "female"];

const FROZEN_TAGS = ["true", "false"] as const;
type FrozenTag = (typeof FROZEN_TAGS)[number];
const frozenTag = (frozen: boolean | undefined): FrozenTag | undefined => {
  if (frozen === undefined) return undefined;
  return frozen ? "true" : "false";
};

const SPECIES_SUGGESTION_LIMIT = 5;

type ReptileFormFields = {
  name: string;
  commonName?: string;
  scientificName?: string;
  sex: Animal["sex"];
  birthDate?: string;
  acquiredDate?: string;
  defaults?: AnimalLoggingDefaults;
  feedingSchedule?: CareSchedule;
  waterSchedule?: AnimalSchedule;
  cleaningSchedule?: AnimalSchedule;
  reminders?: Animal["reminders"];
};

function toDate(stored?: string): Date {
  return (stored ? fromCalendarDate(stored) : null) ?? new Date();
}

function addAnimalOrDiscardPhoto(record: Animal, managedPhoto?: string) {
  try {
    addAnimal(record);
  } catch (error) {
    deleteManagedAnimalPhoto(managedPhoto);
    throw error;
  }
}

type Translate = ReturnType<typeof useTranslation>["t"];
type ClockTime = { hour: number; minute: number };

function defaultField<T extends string>(
  t: Translate,
  input: DefaultFieldInput<T>,
): DefaultField<T> {
  return {
    ...input,
    ...defaultOptionRows(
      t,
      input.options,
      input.describe,
      input.inherited,
      input.value,
    ),
  };
}

function useSpeciesFields(
  animal: Animal | undefined,
  language: SupportedLanguage,
) {
  const [commonName, setCommonName] = useState(animal?.commonName ?? "");
  const [scientificName, setScientificName] = useState(
    animal?.scientificName ?? "",
  );
  const [commonSuggestionsDismissed, setCommonSuggestionsDismissed] =
    useState(true);
  const [scientificSuggestionsDismissed, setScientificSuggestionsDismissed] =
    useState(true);
  const commonSuggestions = commonSuggestionsDismissed
    ? []
    : searchReptileCommonName(commonName, language).slice(
        0,
        SPECIES_SUGGESTION_LIMIT,
      );
  const scientificSuggestions = scientificSuggestionsDismissed
    ? []
    : searchScientificName(scientificName).slice(0, SPECIES_SUGGESTION_LIMIT);

  const handleSelectSpecies = (species: ReptileSpecies) => {
    const picked = {
      commonName: species.commonNames[language],
      scientificName: species.scientificName,
    };
    setCommonName(picked.commonName);
    setScientificName(picked.scientificName);
    setCommonSuggestionsDismissed(true);
    setScientificSuggestionsDismissed(true);
    return picked;
  };

  return {
    commonName,
    setCommonName,
    scientificName,
    setScientificName,
    commonSuggestions,
    scientificSuggestions,
    setCommonSuggestionsDismissed,
    setScientificSuggestionsDismissed,
    handleSelectSpecies,
  };
}

function usePhotoField(
  existingPhoto: string | undefined,
  setSaveError: (message: string | undefined) => void,
  t: Translate,
) {
  const [photo, setPhoto] = useState<AnimalPhotoSource | undefined>(
    existingPhoto ? { uri: existingPhoto } : undefined,
  );

  const handlePickPhoto = async () => {
    setSaveError(undefined);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      if (asset) {
        setPhoto({ uri: asset.uri });
        setSaveError(undefined);
      }
    } catch {
      setSaveError(t("reptileForm.photoPickError"));
    }
  };

  const handleRemovePhoto = () => {
    setPhoto(undefined);
    setSaveError(undefined);
  };

  return { photo, handlePickPhoto, handleRemovePhoto };
}

function useRoutineFields(
  schedule: AnimalSchedule | CareSchedule | undefined,
  defaultSelection: ScheduleSelection,
  initialReminder: boolean,
) {
  const [selection, setSelection] = useState<ScheduleSelection>(() =>
    scheduleSelection(schedule, defaultSelection),
  );
  const [days, setDays] = useState(() => scheduleCustomDays(schedule));
  const [reminder, setReminder] = useState(initialReminder);

  const handleReminder = (on: boolean) => {
    setReminder(on);
    if (on) void requestReminderPermission();
  };

  return {
    selection,
    setSelection,
    days,
    setDays,
    reminder,
    handleReminder,
    valid: isScheduleValid(selection, days),
  };
}

type RoutineFields = ReturnType<typeof useRoutineFields>;

function isRoutineScheduled(
  selection: ScheduleSelection,
  collectionSchedule: unknown,
) {
  return selection === SCHEDULE_INHERIT
    ? Boolean(collectionSchedule)
    : selection !== "off";
}

function joinFooter(parts: (string | null)[]) {
  return parts.filter((part): part is string => Boolean(part)).join(" ");
}

function reminderTimeFooter(t: Translate, time: ClockTime) {
  return t("reminders.timeFooter", {
    time: formatClockTime(time.hour, time.minute),
  });
}

type RoutineFooterInput = {
  scheduleKey: "waterSchedule" | "cleaningSchedule";
  animal: Animal | undefined;
  valid: boolean;
  scheduled: boolean;
  reminder: boolean;
  time: ClockTime;
  t: Translate;
};

function routineFooter({
  scheduleKey,
  animal,
  valid,
  scheduled,
  reminder,
  time,
  t,
}: RoutineFooterInput) {
  if (!valid) return t("schedule.invalidDays");

  return joinFooter([
    animal
      ? t(`${scheduleKey}.animalFooter`, { animalName: animal.name })
      : t(`${scheduleKey}.animalFooterNew`),
    scheduled && reminder ? reminderTimeFooter(t, time) : null,
  ]);
}

async function saveNew(fields: ReptileFormFields, photo?: AnimalPhotoSource) {
  const created = createAnimal(fields);
  const managedPhoto = photo
    ? await importAnimalPhoto(photo, created.id)
    : undefined;

  addAnimalOrDiscardPhoto(
    managedPhoto ? { ...created, photo: managedPhoto } : created,
    managedPhoto,
  );
}

async function saveEdit(
  current: Animal,
  fields: ReptileFormFields,
  photo: AnimalPhotoSource | undefined,
  existingPhoto: string | undefined,
) {
  let nextPhoto: string | undefined;
  if (photo) {
    nextPhoto = isManagedAnimalPhoto(photo.uri)
      ? existingPhoto
      : await importAnimalPhoto(photo, current.id);
  }

  addAnimal({ ...current, ...fields, photo: nextPhoto });

  if (existingPhoto && existingPhoto !== nextPhoto) {
    deleteManagedAnimalPhoto(existingPhoto);
  }
}

export function useReptileForm(animal?: Animal) {
  const { t, i18n } = useTranslation();
  const language = i18n.language as SupportedLanguage;

  const existingPhoto = animal?.photo
    ? getAnimalPhotoUri(animal.photo)
    : undefined;

  const [name, setName] = useState(animal?.name ?? "");
  const [nameDirty, setNameDirty] = useState(false);
  const species = useSpeciesFields(animal, language);
  const [sex, setSex] = useState<Animal["sex"]>(animal?.sex ?? "unknown");
  const [knownBirthDate, setKnownBirthDate] = useState(
    Boolean(animal?.birthDate),
  );
  const [birthDate, setBirthDate] = useState(() => toDate(animal?.birthDate));
  const [acquiredDate, setAcquiredDate] = useState(() =>
    toDate(animal?.acquiredDate),
  );
  const [knowsAcquired, setKnowsAcquired] = useState(
    !animal || Boolean(animal.acquiredDate),
  );
  const [defaults, setDefaults] = useState<AnimalLoggingDefaults>(
    animal?.defaults ?? {},
  );
  const [usesFeedingSchedule, setUsesFeedingSchedule] = useState(
    Boolean(animal?.feedingSchedule),
  );
  const feeding = useRoutineFields(
    animal?.feedingSchedule,
    "weekly",
    animal ? animal.reminders?.feed === true : true,
  );
  const water = useRoutineFields(
    animal?.waterSchedule,
    SCHEDULE_INHERIT,
    animal?.reminders?.water !== false,
  );
  const cleaning = useRoutineFields(
    animal?.cleaningSchedule,
    SCHEDULE_INHERIT,
    animal?.reminders?.cleaning !== false,
  );
  const globalDefaults = useValue(defaults$);
  const collectionWater = useValue(careSchedules$.water);
  const collectionCleaning = useValue(careSchedules$.cleaning);
  const reminderTime = useValue(reminders$);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const savingRef = useRef(false);
  const { photo, handlePickPhoto, handleRemovePhoto } = usePhotoField(
    existingPhoto,
    setSaveError,
    t,
  );

  const feedingValid = !usesFeedingSchedule || feeding.valid;
  const waterScheduled = isRoutineScheduled(water.selection, collectionWater);
  const cleaningScheduled = isRoutineScheduled(
    cleaning.selection,
    collectionCleaning,
  );
  const canSave =
    name.trim().length > 0 &&
    feedingValid &&
    water.valid &&
    cleaning.valid &&
    !isSaving;

  const buildFields = (): ReptileFormFields => ({
    name: name.trim(),
    commonName: species.commonName.trim() || undefined,
    scientificName: species.scientificName.trim() || undefined,
    sex,
    acquiredDate: knowsAcquired ? toCalendarDate(acquiredDate) : undefined,
    birthDate: knownBirthDate ? toCalendarDate(birthDate) : undefined,
    defaults,
    feedingSchedule: usesFeedingSchedule
      ? careScheduleFromFields(feeding.selection, feeding.days)
      : undefined,
    waterSchedule: scheduleFromFields(water.selection, water.days),
    cleaningSchedule: scheduleFromFields(cleaning.selection, cleaning.days),
    reminders: {
      feed: feeding.reminder,
      water: water.reminder,
      cleaning: cleaning.reminder,
    },
  });

  const handleConfirm = async () => {
    if (!canSave || savingRef.current) return;

    const fields = buildFields();
    savingRef.current = true;
    setIsSaving(true);
    setSaveError(undefined);

    const saved = animal
      ? saveEdit(animal, fields, photo, existingPhoto)
      : saveNew(fields, photo);
    try {
      await saved;
      void askForReminderPermission();
      router.back();
    } catch {
      setSaveError(t("reptileForm.photoSaveError"));
    }
    savingRef.current = false;
    setIsSaving(false);
  };

  const feedingFooter = feedingValid
    ? joinFooter([
        t("feedingSchedule.footer"),
        usesFeedingSchedule && feeding.reminder
          ? reminderTimeFooter(t, reminderTime)
          : null,
      ])
    : t("schedule.invalidDays");

  const routineSection = (
    routine: CareRoutine,
    fields: RoutineFields,
    collectionSchedule: CareSchedule | undefined,
    scheduled: boolean,
  ): CareRoutineSectionProps => {
    const scheduleKey = `${routine}Schedule` as const;
    const title = t(`${scheduleKey}.section`);
    return {
      title,
      hint: t(`a11y.${scheduleKey}.frequency.hint`),
      daysHint: t(`a11y.${scheduleKey}.customDays.hint`),
      inheritedLabel: t("defaults.followGlobal", {
        value: describeSchedule(collectionSchedule, t),
      }),
      offLabel: t("schedule.off"),
      selection: fields.selection,
      onSelectionChange: fields.setSelection,
      days: fields.days,
      onDaysChange: fields.setDays,
      valid: fields.valid,
      footer: routineFooter({
        scheduleKey,
        animal,
        valid: fields.valid,
        scheduled,
        reminder: fields.reminder,
        time: reminderTime,
        t,
      }),
      scheduled,
      reminder: fields.reminder,
      onReminderChange: fields.handleReminder,
      reminderLabel: t("reminders.enabled"),
      reminderA11yLabel: `${title}: ${t("reminders.enabled")}`,
      reminderHint: t(`a11y.reminders.${routine}.hint`),
    };
  };

  const setDefault =
    <K extends keyof AnimalLoggingDefaults>(key: K) =>
    (value: AnimalLoggingDefaults[K]) =>
      setDefaults((current) => ({ ...current, [key]: value }));

  const defaultFields = {
    mealMeasure: defaultField(t, {
      label: t("defaults.mealMeasure"),
      hint: t("a11y.defaults.mealMeasure.hint"),
      options: FEEDING_MEASURES,
      describe: (value) => t(`feedingForm.measure.${value}`),
      inherited: globalDefaults.mealMeasure,
      value: defaults.mealMeasure,
      onChange: setDefault("mealMeasure"),
    }),
    frozen: defaultField(t, {
      label: t("defaults.frozen"),
      hint: t("a11y.defaults.frozen.hint"),
      options: FROZEN_TAGS,
      describe: (value) =>
        t(value === "true" ? "defaults.frozenYes" : "defaults.frozenNo"),
      inherited: frozenTag(globalDefaults.frozen),
      value: frozenTag(defaults.frozen),
      onChange: (value) =>
        setDefault("frozen")(
          value === undefined ? undefined : value === "true",
        ),
    }),
    weightUnit: defaultField(t, {
      label: t("defaults.weightUnit"),
      hint: t("a11y.defaults.weightUnit.hint"),
      options: WEIGHT_UNITS,
      describe: (value) => t(`feedingForm.units.${value}`),
      inherited: globalDefaults.weightUnit,
      value: defaults.weightUnit,
      onChange: setDefault("weightUnit"),
    }),
    poopType: defaultField(t, {
      label: t("defaults.poopType"),
      hint: t("a11y.defaults.poopType.hint"),
      options: DEFECATION_TYPES,
      describe: (value) => t(`timeline.poop.${value}`),
      inherited: globalDefaults.poopType,
      value: defaults.poopType,
      onChange: setDefault("poopType"),
    }),
  };

  const sexLabels: Record<Animal["sex"], string> = {
    unknown: t("sex.unknown"),
    male: t("sex.male"),
    female: t("sex.female"),
  };

  const commonNameOf = (entry: ReptileSpecies) => entry.commonNames[language];
  const commonSuggestion = (entry: ReptileSpecies): SpeciesSuggestion => ({
    species: entry,
    primary: commonNameOf(entry),
    secondary: entry.scientificName,
  });
  const scientificSuggestion = (entry: ReptileSpecies): SpeciesSuggestion => ({
    species: entry,
    primary: entry.scientificName,
    secondary: commonNameOf(entry),
  });

  const namespace = animal ? "editReptile" : "newReptile";

  return {
    namespace,
    title: t(`${namespace}.title`),
    saveLabel: t(`${namespace}.save`),
    cancelLabel: t(`${namespace}.cancel`),
    name,
    handleNameChange: (value: string) => {
      setNameDirty(true);
      setName(value);
    },
    nameDirty,
    nameError:
      nameDirty && name.trim().length === 0
        ? t("reptileForm.nameRequired")
        : undefined,
    commonName: species.commonName,
    handleCommonNameChange: (value: string) => {
      species.setCommonName(value);
      species.setCommonSuggestionsDismissed(false);
    },
    scientificName: species.scientificName,
    handleScientificNameChange: (value: string) => {
      species.setScientificName(value);
      species.setScientificSuggestionsDismissed(false);
    },
    suggestions: {
      common: species.commonSuggestions.map(commonSuggestion),
      scientific: species.scientificSuggestions.map(scientificSuggestion),
    },
    handleSelectSpecies: species.handleSelectSpecies,
    sex,
    sexLabel: sexLabels[sex],
    sexOptions: SEX_VALUES.map((value) => ({
      value,
      label: sexLabels[value],
      selected: value === sex,
    })),
    handleSexChange: (value: string) => setSex(value as Animal["sex"]),
    knownBirthDate,
    setKnownBirthDate,
    birthDate,
    setBirthDate,
    acquiredDate,
    handleAcquiredDateChange: (value: Date) => {
      setAcquiredDate(value);
      setKnowsAcquired(true);
    },
    photoUri: photo?.uri,
    usesFeedingSchedule,
    setUsesFeedingSchedule,
    feedingSelection: feeding.selection,
    setFeedingSelection: feeding.setSelection,
    feedingDays: feeding.days,
    setFeedingDays: feeding.setDays,
    feedingValid,
    feedingReminder: feeding.reminder,
    feedingReminderA11yLabel: `${t("feedingSchedule.section")}: ${t("reminders.enabled")}`,
    feedingFooter,
    handleFeedingReminder: feeding.handleReminder,
    routines: {
      water: routineSection("water", water, collectionWater, waterScheduled),
      cleaning: routineSection(
        "cleaning",
        cleaning,
        collectionCleaning,
        cleaningScheduled,
      ),
    },
    defaultFields,
    defaultsFooter: animal
      ? t("defaults.animalFooter", { animalName: animal.name })
      : t("defaults.animalFooterNew"),
    canSave,
    isSaving,
    saveError,
    handleConfirm,
    handlePickPhoto,
    handleRemovePhoto,
  };
}

export type ReptileFormController = ReturnType<typeof useReptileForm>;
