import { act, renderHook } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";

import { useBackupRestore } from "@/hooks/use-backup-restore";
import { addAnimal, clearAnimals } from "@/state/animal";
import { resetAppData } from "@/state/reset";
import {
  parseBackup,
  restoreBackup,
  type RestoredBackup,
} from "@/utils/backup";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("@/state/reset", () => ({ resetAppData: jest.fn() }));
jest.mock("@/utils/backup", () => ({
  cleanupBackupArchive: jest.fn(),
  createBackup: jest.fn(),
  parseBackup: jest.fn(),
  restoreBackup: jest.fn(),
  shareBackup: jest.fn(),
}));

const restored: RestoredBackup = {
  scopes: { husbandry: "all", preferences: "absent" },
  animals: 1,
  records: 2,
  documents: 0,
};

async function pickBackup(scopes = restored.scopes) {
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
    canceled: false,
    assets: [{ uri: "file:///backup.zip" }],
  } as never);
  jest.mocked(parseBackup).mockResolvedValue({
    manifest: { scopes },
    data:
      scopes.husbandry === "absent"
        ? {}
        : { animals: { a1: {} }, feedings: { f1: {}, f2: {} } },
  } as never);

  const hook = await renderHook(() => useBackupRestore());
  await act(() => hook.result.current.chooseBackup());
  return hook;
}

describe("useBackupRestore", () => {
  beforeEach(async () => {
    await act(() => {
      clearAnimals();
      addAnimal({
        id: "a1",
        name: "Buddy",
        sex: "unknown",
        createdAt: "2020-01-01T00:00:00.000Z",
      });
    });
  });

  it("toggles animals and disables a custom export with nothing selected", async () => {
    const { result } = await renderHook(() => useBackupRestore());

    expect(result.current.exportDisabled).toBe(false);
    await act(() => result.current.setExportAll(false));
    expect(result.current.exportDisabled).toBe(true);

    await act(() => result.current.toggleAnimal("a1", true));
    await act(() => result.current.toggleAnimal("a1", true));
    expect(result.current.animalIds).toEqual(["a1"]);
    expect(result.current.animalSelectionLabel).toBe("Animals: Buddy");
    expect(result.current.exportDisabled).toBe(false);

    await act(() => result.current.toggleAnimal("a1", false));
    expect(result.current.animalIds).toEqual([]);
  });

  it("holds an inspected backup until the keeper confirms", async () => {
    jest.mocked(restoreBackup).mockResolvedValue(restored);
    const { result } = await pickBackup();

    expect(result.current.pendingRestore?.summary).toBe(
      "This backup has 1 reptile and 2 records. It will replace your current reptiles and records.",
    );
    expect(restoreBackup).not.toHaveBeenCalled();

    await act(async () => result.current.confirmPendingRestore());

    expect(restoreBackup).toHaveBeenCalledTimes(1);
    expect(result.current.pendingRestore).toBeUndefined();
    expect(result.current.success).toEqual(restored);
    expect(result.current.successMessage(restored)).toBe(
      "Restored 1 reptile and 2 records.",
    );
    expect(result.current.progress).toBeUndefined();
    expect(result.current.busy).toBe(false);
  });

  it("tells the keeper a preferences-only backup keeps reptiles and records", async () => {
    const scopes = { husbandry: "absent", preferences: "present" } as const;
    const { result } = await pickBackup(scopes);

    expect(result.current.pendingRestore?.summary).toBe(
      "This backup has only preferences. It will replace your current preferences and keep your reptiles and records.",
    );
    expect(
      result.current.successMessage({
        scopes,
        animals: 0,
        records: 0,
        documents: 0,
      }),
    ).toBe("Restored your preferences.");
  });

  it("drops the pending backup on cancel without restoring", async () => {
    const { result } = await pickBackup();

    await act(() => result.current.cancelPendingRestore());

    expect(result.current.pendingRestore).toBeUndefined();
    expect(restoreBackup).not.toHaveBeenCalled();
  });

  it("reports a failed restore", async () => {
    jest.mocked(restoreBackup).mockRejectedValue(new Error("boom"));
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = await pickBackup();

    await act(async () => result.current.confirmPendingRestore());

    expect(result.current.error).toBe(
      "Could not restore this backup. Please try again.",
    );
    expect(result.current.success).toBeUndefined();
    expect(result.current.busy).toBe(false);
  });

  it("resets app data and closes the confirmation", async () => {
    const { result } = await renderHook(() => useBackupRestore());

    await act(() => result.current.setResetPresented(true));
    await act(() => result.current.confirmReset());

    expect(resetAppData).toHaveBeenCalled();
    expect(result.current.resetPresented).toBe(false);
  });
});
