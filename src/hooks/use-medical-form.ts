import { useValue } from "@legendapp/state/react";
import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { useFeedingLink } from "@/hooks/use-feeding-link";
import { documents$, documentsForActivity } from "@/state/document";
import {
  createMedicalActivity,
  saveMedicalActivity,
  type MedicalActivity,
  type MedicalKind,
  type PendingMedicalDocument,
} from "@/state/medical";
import {
  describeDocumentError,
  stripExtension,
  tryInspectDocumentSource,
} from "@/utils/animal-document-save";
import { asEditOf, optionalText, useDraft } from "@/utils/form-sheet-shared";
import { joinA11y } from "@/utils/a11y";

type MedicalDraft = { occurredAt: Date; summary: string; notes: string };

// The picker copies every pick to a fresh cache path, so name and size identify a file across picks.
type PickedDocument = PendingMedicalDocument & { key: string };

export type MedicalDocumentRow = {
  key: string;
  title: string;
  removeLabel: string;
  onRemove: () => void;
};

export function useMedicalForm({
  animalId,
  activity,
  kind = "general",
  feedingId,
}: {
  animalId: string;
  activity?: MedicalActivity;
  kind?: MedicalKind;
  feedingId?: string;
}) {
  const { t } = useTranslation();
  const [draft, updateDraft] = useDraft<MedicalDraft>(() => ({
    occurredAt: activity ? new Date(activity.occurredAt) : new Date(),
    summary:
      activity?.summary ??
      (kind === "regurgitation" ? t("medicalForm.kind.regurgitation") : ""),
    notes: activity?.notes ?? "",
  }));
  const feeding = useFeedingLink(
    animalId,
    draft.occurredAt,
    feedingId,
    !activity && kind === "regurgitation",
    activity?.id,
  );
  const allDocuments = useValue(documents$);
  const linked = activity
    ? documentsForActivity("medical", activity.id, allDocuments)
    : [];
  const [pending, setPending] = useState<PickedDocument[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [documentError, setDocumentError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const canSave = draft.summary.trim().length > 0 && !saving;

  const handlePickFiles = async () => {
    setDocumentError(undefined);
    let result: DocumentPicker.DocumentPickerResult;
    try {
      result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
        multiple: true,
      });
    } catch {
      setDocumentError(t("medicalForm.pickError"));
      return;
    }
    if (result.canceled) return;

    const additions: PickedDocument[] = [];
    let firstError: unknown;
    for (const asset of result.assets) {
      const inspected = tryInspectDocumentSource(asset.uri);
      if ("error" in inspected) {
        firstError ??= inspected.error;
        continue;
      }
      additions.push({
        key: `${asset.name}:${inspected.source.size}`,
        uri: asset.uri,
        title: stripExtension(asset.name),
        extension: inspected.source.extension,
      });
    }
    setPending((current) => [
      ...current,
      ...additions.filter(
        (addition, index) =>
          !current.some((item) => item.key === addition.key) &&
          additions.findIndex((item) => item.key === addition.key) === index,
      ),
    ]);
    if (firstError !== undefined) {
      setDocumentError(
        describeDocumentError(t, firstError, {
          tooLarge: "medicalForm.documentTooLarge",
          unsupported: "medicalForm.unsupportedDocument",
          unreadable: "medicalForm.unreadableDocument",
        }),
      );
    }
  };

  const handleSave = async () => {
    if (!canSave || savingRef.current) return;
    const record = createMedicalActivity({
      animalId,
      occurredAt: draft.occurredAt.toISOString(),
      summary: draft.summary,
      notes: optionalText(draft.notes),
      kind,
      feedingId: feeding.feedingId,
    });
    savingRef.current = true;
    setSaving(true);
    setSaveError(undefined);
    const saved = saveMedicalActivity(
      activity ? asEditOf(record, activity) : record,
      pending,
      removedIds,
    );
    try {
      await saved;
      router.back();
    } catch {
      setSaveError(t("medicalForm.saveError"));
    }
    savingRef.current = false;
    setSaving(false);
  };

  const confirmRemoveLinked = (id: string, title: string) =>
    Alert.alert(
      t("medicalForm.removeDocumentTitle", { title }),
      t("medicalForm.removeDocumentMessage"),
      [
        { text: t("medicalForm.cancel"), style: "cancel" },
        {
          text: t("medicalForm.removeDocumentConfirm"),
          style: "destructive",
          onPress: () => setRemovedIds((ids) => [...ids, id]),
        },
      ],
    );

  const removePending = (index: number) =>
    setPending((items) => items.filter((_, itemIndex) => itemIndex !== index));

  const removeLabel = (title: string) =>
    joinA11y([title, t("medicalForm.removeDocument")]);

  const documents: MedicalDocumentRow[] = [
    ...linked
      .filter((document) => !removedIds.includes(document.id))
      .map((document) => ({
        key: document.id,
        title: document.title,
        removeLabel: removeLabel(document.title),
        onRemove: () => confirmRemoveLinked(document.id, document.title),
      })),
    ...pending.map((document, index) => ({
      key: document.key,
      title: document.title,
      removeLabel: removeLabel(document.title),
      onRemove: () => removePending(index),
    })),
  ];

  return {
    draft,
    updateDraft,
    editing: Boolean(activity),
    feeding,
    documents,
    error: documentError ?? saveError,
    canSave,
    handlePickFiles,
    handleSave,
  };
}
