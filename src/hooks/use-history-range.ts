import { router, useLocalSearchParams } from "expo-router";

import { useAnimalRoute } from "@/components/animal-route";
import { historyRangeHref } from "@/utils/activity-filter";
import { useDraft } from "@/utils/form-sheet-shared";
import { fromCalendarDate, toCalendarDate } from "@/utils/format-date";

type RangeDraft = {
  from: Date;
  to: Date;
};

export function useHistoryRange() {
  const { id, animal } = useAnimalRoute();
  const { from, to, earliest, type } = useLocalSearchParams<{
    from?: string;
    to?: string;
    earliest?: string;
    type?: string;
  }>();

  const today = new Date();
  const earliestDate = fromCalendarDate(earliest ?? "") ?? today;
  const [draft, updateDraft] = useDraft<RangeDraft>(() => ({
    from: fromCalendarDate(from ?? "") ?? earliestDate,
    to: fromCalendarDate(to ?? "") ?? today,
  }));

  const save = () =>
    router.dismissTo(
      historyRangeHref(
        id,
        toCalendarDate(draft.from),
        toCalendarDate(draft.to),
        type,
      ),
    );

  return { animal, draft, updateDraft, earliestDate, today, save };
}
