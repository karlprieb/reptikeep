import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { useMountedWhileVisible } from "@/hooks/use-mounted-while-visible";
import i18n from "@/i18n";
import { addSheetCopy } from "@/utils/activity-sheet-layout";
import {
  describeDocumentError,
  stripExtension,
} from "@/utils/animal-document-save";
import {
  DocumentTooLargeError,
  UnsupportedDocumentError,
} from "@/utils/animal-document-storage";
import {
  commitActivity,
  defaultOptionRows,
  formSheetCopy,
  fromDefaultOption,
  type FormSheetCopy,
} from "@/utils/form-sheet-shared";

const t = i18n.t.bind(i18n);

beforeEach(() => jest.clearAllMocks());

describe("commitActivity", () => {
  it("keeps the existing id and createdAt on edit, then closes", () => {
    const add = jest.fn();
    commitActivity(
      { add },
      { id: "new", createdAt: "b", value: 2 },
      { id: "old", createdAt: "a", value: 1 },
    );
    expect(add).toHaveBeenCalledWith({ id: "old", createdAt: "a", value: 2 });
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it("adds a new record unchanged", () => {
    const add = jest.fn();
    commitActivity({ add }, { id: "new", createdAt: "b" }, undefined);
    expect(add).toHaveBeenCalledWith({ id: "new", createdAt: "b" });
  });
});

describe("formSheetCopy", () => {
  it("names the animal in the save hint and switches copy in edit mode", () => {
    const add = formSheetCopy(t, "shedForm", false, "Juno");
    const edit = formSheetCopy(t, "shedForm", true, "Juno");
    expect(add.title).toBe("Log shed");
    expect(add.saveHint).toBe("Adds this shed to Juno's history");
    expect(edit.title).toBe("Edit shed");
    expect(edit.saveHint).toBe("Saves these changes to this shed record");
    expect(add.cancelHint).toBe(t("shedForm.cancelHint"));
  });
});

describe("formSheetCopy namespaces", () => {
  const ALL = ["title", "cancel", "cancelHint", "save", "saveHint"] as const;
  type Usage = [string, boolean, readonly (keyof FormSheetCopy)[]];
  const usages: Usage[] = [
    ...[
      "defecationForm",
      "feedingForm",
      "habitatForm",
      "medicalForm",
      "shedForm",
      "weightForm",
      "documents.form",
    ].flatMap((ns): Usage[] => [
      [ns, false, ALL],
      [ns, true, ALL],
    ]),
    ["newReptile", false, ALL],
    ["editReptile", false, ALL],
    ["timeline.range", false, ALL],
  ];

  describe.each(["en", "pt-BR"])("%s", (lang) => {
    const fixedT = i18n.getFixedT(lang);
    it.each(usages)(
      "%s editing=%s renders resolved copy",
      (ns, editing, keys) => {
        const copy = formSheetCopy(fixedT, ns, editing, "Juno");
        for (const key of keys) {
          expect(copy[key]).not.toContain("{{");
          expect(copy[key].startsWith(`${ns}.`)).toBe(false);
        }
      },
    );
  });
});

describe("defaultOptionRows", () => {
  const describe_ = (value: "g" | "kg") => value.toUpperCase();

  it("offers a follow-global row selected when the value is unset", () => {
    const { rows, summary } = defaultOptionRows(
      t,
      ["g", "kg"] as const,
      describe_,
      "kg",
      undefined,
    );
    expect(rows.map((row) => [row.value, row.selected])).toEqual([
      ["inherit", true],
      ["g", false],
      ["kg", false],
    ]);
    expect(summary).toBe(rows[0].label);
    expect(fromDefaultOption(rows[0].value)).toBeUndefined();
  });

  it("omits the inherit row without an inherited value", () => {
    const { rows, summary } = defaultOptionRows(
      t,
      ["g", "kg"] as const,
      describe_,
      undefined,
      "g",
    );
    expect(rows.map((row) => row.value)).toEqual(["g", "kg"]);
    expect(summary).toBe("G");
    expect(fromDefaultOption<"g" | "kg">("kg")).toBe("kg");
  });
});

describe("addSheetCopy", () => {
  it("uses the health copy on the health step", () => {
    expect(addSheetCopy(t, "health", "Juno").title).toBe(
      t("addRecord.healthTitle"),
    );
    expect(addSheetCopy(t, "activity", "Juno").prompt).toBe(
      t("addRecord.prompt", { animalName: "Juno" }),
    );
  });
});

describe("document errors", () => {
  const keys = {
    tooLarge: "medicalForm.documentTooLarge",
    unsupported: "medicalForm.unsupportedDocument",
    unreadable: "medicalForm.unreadableDocument",
  };

  it("strips only the last extension", () => {
    expect(stripExtension("scan.v2.pdf")).toBe("scan.v2");
    expect(stripExtension("README")).toBe("README");
    expect(stripExtension(".pdf")).toBe(".pdf");
  });

  it("names the size for oversized files", () => {
    expect(
      describeDocumentError(
        t,
        new DocumentTooLargeError(11 * 1024 * 1024),
        keys,
      ),
    ).toMatch(/11 MB/);
  });

  it("tells an unsupported type apart from a file that can't be read", () => {
    expect(
      describeDocumentError(t, new UnsupportedDocumentError("type"), keys),
    ).toBe("That file type isn't supported. Choose a PDF, JPG, PNG, or HEIC.");
    expect(
      describeDocumentError(t, new Error("Document file is unreadable"), keys),
    ).toBe("That file couldn't be read. Try choosing it again.");
  });
});

describe("useMountedWhileVisible", () => {
  it("latches on when shown and only unmounts on request", async () => {
    const { result, rerender } = await renderHook(
      ({ visible }: { visible: boolean }) => useMountedWhileVisible(visible),
      { initialProps: { visible: false } },
    );
    expect(result.current[0]).toBe(false);
    await rerender({ visible: true });
    expect(result.current[0]).toBe(true);
    await rerender({ visible: false });
    expect(result.current[0]).toBe(true);
    await act(() => result.current[1]());
    expect(result.current[0]).toBe(false);
  });
});
