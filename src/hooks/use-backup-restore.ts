import { useValue } from "@legendapp/state/react";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useTranslation } from "react-i18next";

import { animals$ } from "@/state/animal";
import { resetAppData } from "@/state/reset";
import {
  cleanupBackupArchive,
  createBackup,
  parseBackup,
  restoreBackup,
  shareBackup,
  type RestoredBackup,
} from "@/utils/backup";

type Progress = "export" | "inspect" | "restore";

export type PendingRestore = { file: File; summary: string };

const activityTables = [
  "feedings",
  "weights",
  "sheds",
  "defecations",
  "habitats",
  "medical",
] as const;

function withDocuments(
  sentence: string,
  documentSentence: string,
  documents: number,
): string {
  return documents > 0 ? `${sentence} ${documentSentence}` : sentence;
}

function summarizeBackup(parsed: Awaited<ReturnType<typeof parseBackup>>) {
  return {
    scopes: parsed.manifest.scopes,
    animals: Object.keys(parsed.data.animals ?? {}).length,
    records: activityTables.reduce(
      (count, table) => count + Object.keys(parsed.data[table] ?? {}).length,
      0,
    ),
    documents: Object.keys(parsed.data.documents ?? {}).length,
  };
}

function logBackupError(operation: string, error: unknown) {
  if (__DEV__) console.error(`Backup ${operation} failed`, error);
}

export function useBackupRestore() {
  const { t } = useTranslation();
  const animals = Object.values(useValue(animals$));
  const [exportAll, setExportAll] = useState(true);
  const [animalIds, setAnimalIds] = useState<string[]>([]);
  const [includePreferences, setIncludePreferences] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress>();
  const [success, setSuccess] = useState<RestoredBackup>();
  const [error, setError] = useState<string>();
  const [pendingRestore, setPendingRestore] = useState<PendingRestore>();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [resetPresented, setResetPresented] = useState(false);

  const selectedIds = new Set(animalIds);
  const selectedAnimals = animals.filter((animal) =>
    selectedIds.has(animal.id),
  );
  const customSelection = selectedAnimals.length > 0 || includePreferences;
  const exportDisabled = busy || (!exportAll && !customSelection);

  const toggleAnimal = (id: string, on: boolean) =>
    setAnimalIds((current) =>
      on
        ? [...new Set([...current, id])]
        : current.filter((value) => value !== id),
    );

  const progressCopy = {
    export: {
      title: t("backup.exportingTitle"),
      message: t("backup.exportingMessage"),
    },
    inspect: {
      title: t("backup.inspectingTitle"),
      message: t("backup.inspectingMessage"),
    },
    restore: {
      title: t("backup.restoringTitle"),
      message: t("backup.restoringMessage"),
    },
  }[progress ?? "restore"];

  const animalSelectionLabel = (() => {
    if (selectedAnimals.length === 0) return t("backup.animalsNone");
    if (selectedAnimals.length === 1) {
      return t("backup.animalsOne", { animalName: selectedAnimals[0].name });
    }
    return t("backup.animalsSelected", { count: selectedAnimals.length });
  })();

  const contents = (counts: { animals: number; records: number }) => ({
    animals: t("backup.reptileCount", { count: counts.animals }),
    records: t("backup.recordCount", { count: counts.records }),
  });

  const successMessage = (restored: RestoredBackup) =>
    restored.scopes.husbandry === "absent"
      ? t("backup.preferencesRestored")
      : withDocuments(
          t("backup.success", contents(restored)),
          t("backup.documentsRestored", { count: restored.documents }),
          restored.documents,
        );

  const exportBackup = async () => {
    setBusy(true);
    setError(undefined);
    setSuccess(undefined);
    setProgress("export");
    AccessibilityInfo.announceForAccessibility(t("backup.exportingTitle"));
    const options = exportAll
      ? undefined
      : {
          animalIds: selectedAnimals.map((animal) => animal.id),
          includePreferences,
        };
    let archive: File | undefined;
    try {
      archive = await createBackup(options);
      setProgress(undefined);
      await shareBackup(archive);
    } catch (error) {
      logBackupError("export", error);
      setError(t("backup.error"));
    }
    setProgress(undefined);
    setBusy(false);
    if (archive) cleanupBackupArchive(archive);
  };

  const confirmRestore = async (candidate: File) => {
    setBusy(true);
    setError(undefined);
    setProgress("restore");
    AccessibilityInfo.announceForAccessibility(t("backup.restoringTitle"));
    try {
      const restored = await restoreBackup(candidate);
      setSuccess(restored);
      AccessibilityInfo.announceForAccessibility(successMessage(restored));
    } catch (error) {
      logBackupError("restore", error);
      setError(t("backup.restoreError"));
    }
    setProgress(undefined);
    setBusy(false);
  };

  const chooseBackup = async () => {
    setError(undefined);
    setSuccess(undefined);
    try {
      setBusy(true);
      const result = await DocumentPicker.getDocumentAsync({
        multiple: false,
        copyToCacheDirectory: true,
        type: "application/zip",
      });
      if (!result.canceled) {
        const file = new File(result.assets[0].uri);
        setProgress("inspect");
        AccessibilityInfo.announceForAccessibility(t("backup.inspectingTitle"));
        const summary = summarizeBackup(await parseBackup(file));
        setProgress(undefined);
        setPendingRestore({
          file,
          summary:
            summary.scopes.husbandry === "absent"
              ? t("backup.restorePreferencesMessage")
              : withDocuments(
                  t("backup.restoreMessage", contents(summary)),
                  t("backup.documentsIncluded", { count: summary.documents }),
                  summary.documents,
                ),
        });
      }
    } catch {
      setError(t("backup.error"));
    }
    setProgress(undefined);
    setBusy(false);
  };

  const confirmPendingRestore = () => {
    if (!pendingRestore) return;
    setPendingRestore(undefined);
    void confirmRestore(pendingRestore.file);
  };

  const cancelPendingRestore = () => setPendingRestore(undefined);

  const confirmReset = () => {
    resetAppData();
    setResetPresented(false);
  };

  return {
    animals,
    exportAll,
    setExportAll,
    animalIds,
    includePreferences,
    setIncludePreferences,
    busy,
    progress,
    success,
    error,
    toggleAnimal,
    animalSelectionLabel,
    successMessage,
    exportBackup,
    exportDisabled,
    exportLabel: busy ? t("backup.working") : t("backup.export"),
    restoreLabel: busy ? t("backup.restoring") : t("backup.restore"),
    chooseBackup,
    progressTitle: progressCopy.title,
    progressMessage: progressCopy.message,
    pendingRestore,
    confirmPendingRestore,
    cancelPendingRestore,
    advancedOpen,
    advancedLabel: advancedOpen
      ? t("backup.hideAdvanced")
      : t("backup.advanced"),
    toggleAdvanced: () => setAdvancedOpen((value) => !value),
    resetPresented,
    setResetPresented,
    confirmReset,
  };
}
