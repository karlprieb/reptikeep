import i18n from "@/i18n";
import type { Animal } from "@/state/animal";
import {
  animalMonogram,
  buildAnimalCardModel,
  buildAnimalRowModel,
} from "@/utils/animal-card-model";

const t = i18n.getFixedT("en");

const animal: Animal = {
  id: "a1",
  name: "Mimosa",
  commonName: "Ball python",
  scientificName: "Python regius",
  sex: "female",
  createdAt: "2026-01-01T00:00:00.000Z",
  feedingSchedule: { frequency: "weekly" },
};

describe("buildAnimalCardModel", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date("2026-03-10T12:00:00.000Z"));
  });
  afterEach(() => jest.useRealTimers());

  it("lists overdue tasks in feed, water, cleaning order", () => {
    const { overdueTasks } = buildAnimalCardModel(t, {
      animal,
      lastFedAt: "2026-03-01T12:00:00.000Z",
      waterSchedule: { frequency: "weekly" },
      lastWaterChangeAt: "2026-02-01T12:00:00.000Z",
      cleaningSchedule: { frequency: "weekly" },
      lastCleanAt: "2026-02-01T12:00:00.000Z",
    });

    expect(overdueTasks.map((task) => task.id)).toEqual([
      "feed",
      "water",
      "cleaning",
    ]);
  });

  it("puts identity, sex and overdue labels in the accessibility label", () => {
    const { label } = buildAnimalCardModel(t, {
      animal,
      lastFedAt: "2026-03-01T12:00:00.000Z",
    });

    expect(label).toBe(
      "Mimosa, Ball python, Python regius, Female, 2 days overdue",
    );
  });

  it("falls back to the last fed line when nothing is overdue", () => {
    const { overdueTasks, label } = buildAnimalCardModel(t, {
      animal,
      lastFedAt: "2026-03-08T12:00:00.000Z",
    });

    expect(overdueTasks).toEqual([]);
    expect(label.endsWith("Last fed 2 days ago")).toBe(true);
  });

  it("omits the sex when it is unknown", () => {
    const { label } = buildAnimalCardModel(t, {
      animal: { ...animal, sex: "unknown", commonName: undefined },
    });

    expect(label.startsWith("Mimosa, Python regius, ")).toBe(true);
  });
});

describe("animalMonogram", () => {
  it("uppercases the first letter after trimming", () => {
    expect(animalMonogram("  mimosa")).toBe("M");
    expect(animalMonogram("")).toBe("");
  });
});

describe("buildAnimalRowModel", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date("2026-03-10T12:00:00.000Z"));
  });
  afterEach(() => jest.useRealTimers());

  it("prefixes a recent feeding with Last fed, like the card", () => {
    const row = buildAnimalRowModel(t, animal, "2026-03-07T12:00:00.000Z");
    const card = buildAnimalCardModel(t, {
      animal,
      lastFedAt: "2026-03-07T12:00:00.000Z",
    });

    expect(row.label).toBe(card.label);
    expect(row.label).toContain("Last fed 3 days ago");
    expect(row.href).toBe("/animal/a1");
    expect(row.monogram).toBe("M");
    expect(row.symbol).toBe("♀");
  });

  it("drops the prefix when the feeding is overdue or missing", () => {
    expect(
      buildAnimalRowModel(t, animal, "2026-02-01T12:00:00.000Z").label,
    ).not.toContain("Last fed");
    expect(
      buildAnimalRowModel(t, {
        ...animal,
        createdAt: "2026-03-08T12:00:00.000Z",
      }).label,
    ).toContain("Never fed");
  });

  it("counts a never-fed animal as overdue from when it was added", () => {
    const row = buildAnimalRowModel(t, animal);

    expect(row.feeding.overdue).toBe(true);
    expect(row.label).toContain("62 days overdue");
    expect(
      buildAnimalCardModel(t, { animal }).overdueTasks.map((task) => task.id),
    ).toEqual(["feed"]);
  });
});
