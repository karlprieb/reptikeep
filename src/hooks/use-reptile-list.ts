import { useValue } from "@legendapp/state/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { animals$ } from "@/state/animal";
import {
  setReptileSort,
  setReptileView,
  settings$,
  VIEW_MODES,
} from "@/state/settings";
import { summaries$, summaryLookups } from "@/state/summary";
import {
  SORT_DIRECTIONS,
  SORT_FIELDS,
  sortAnimals,
  type AnimalSortField,
  type SortDirection,
} from "@/utils/animal-sort";

const DIRECTION_LABEL_KEYS = {
  asc: "reptiles.sort.ascending",
  desc: "reptiles.sort.descending",
} as const satisfies Record<SortDirection, string>;

export function useReptileList() {
  const { t } = useTranslation();
  const animalsRecord = useValue(animals$);
  const summaries = useValue(summaries$);
  const sort = useValue(settings$.reptileSort);
  const view = useValue(settings$.reptileView);

  const { lastFed, lastWater, lastClean, lastActivity } = useMemo(
    () => summaryLookups(summaries),
    [summaries],
  );
  const animals = useMemo(
    () => sortAnimals(Object.values(animalsRecord), sort, lastActivity),
    [animalsRecord, sort, lastActivity],
  );

  const setSortField = (field: AnimalSortField) =>
    setReptileSort({ ...sort, field });
  const setSortDirection = (direction: SortDirection) =>
    setReptileSort({ ...sort, direction });

  const fieldRows = SORT_FIELDS.map((field) => ({
    value: field,
    label: t(`reptiles.sort.${field}`),
    selected: sort.field === field,
  }));
  const directionRows = SORT_DIRECTIONS.map((direction) => ({
    value: direction,
    label: t(DIRECTION_LABEL_KEYS[direction]),
    selected: sort.direction === direction,
  }));
  const viewRows = VIEW_MODES.map((mode) => ({
    value: mode,
    label: t(`reptiles.view.${mode}`),
    selected: view === mode,
  }));

  return {
    animals,
    lastFed,
    lastWater,
    lastClean,
    view,
    fieldRows,
    directionRows,
    viewRows,
    setSortField,
    setSortDirection,
    setView: setReptileView,
  };
}
