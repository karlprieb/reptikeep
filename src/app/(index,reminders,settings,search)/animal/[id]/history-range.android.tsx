import { useTranslation } from "react-i18next";

import { AnimalNotFound } from "@/components/animal-route";
import { DateField, Section, FormScaffold } from "@/components/form-sheet";
import { useActionIconSize } from "@/utils/form-sheet-shared";
import { useHistoryRange } from "@/hooks/use-history-range";
import { useTheme } from "@/hooks/use-theme";

export default function HistoryRangeScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const iconSize = useActionIconSize();
  const { animal, draft, updateDraft, earliestDate, today, save } =
    useHistoryRange();

  if (!animal) return <AnimalNotFound />;

  return (
    <FormScaffold
      keyboardAvoiding={false}
      topBar={{
        namespace: "timeline.range",
        title: t("timeline.range.customTitle"),
        saveLabel: t("timeline.range.apply"),
        cancelLabel: t("timeline.range.cancel"),
        saveDisabled: false,
        onSave: save,
      }}
    >
      <Section footer={t("timeline.range.customPrompt")}>
        <DateField
          label={t("timeline.range.from")}
          date={draft.from}
          onSelect={(value) => updateDraft({ from: value })}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={t("timeline.range.apply")}
          dismissLabel={t("timeline.range.cancel")}
          minDate={earliestDate}
          maxDate={draft.to}
        />
        <DateField
          label={t("timeline.range.to")}
          date={draft.to}
          onSelect={(value) => updateDraft({ to: value })}
          theme={theme}
          iconSize={iconSize}
          confirmLabel={t("timeline.range.apply")}
          dismissLabel={t("timeline.range.cancel")}
          minDate={draft.from}
          maxDate={today}
        />
      </Section>
    </FormScaffold>
  );
}
