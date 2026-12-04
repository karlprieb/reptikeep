import type { WeightActivity } from "@/state/weight";
import {
  axisGuides,
  projectSparkline,
  weightChartData,
} from "@/utils/weight-chart";

function record(
  id: string,
  occurredAt: string,
  weight: number,
  createdAt = occurredAt,
): WeightActivity {
  return {
    id,
    animalId: "kaa",
    createdAt,
    occurredAt,
    weight,
  };
}

describe("weightChartData", () => {
  it("filters to one animal and sorts oldest to newest", () => {
    const weights: Record<string, WeightActivity> = {
      a: record("a", "2026-01-10T09:00:00.000Z", 400),
      c: record("c", "2026-05-20T09:00:00.000Z", 460),
      b: record("b", "2026-03-01T09:00:00.000Z", 430),
      other: {
        ...record("other", "2026-05-25T09:00:00.000Z", 900),
        animalId: "nagini",
      },
    };

    const data = weightChartData(weights, "kaa", "g");
    expect(data.count).toBe(3);
    expect(data.points.map((p) => p.y)).toEqual([400, 430, 460]);
    expect(data.first?.id).toBe("a");
    expect(data.last?.id).toBe("c");
  });

  it("keeps raw timestamps on the points so the axis can follow the language", () => {
    const weights: Record<string, WeightActivity> = {
      a: record("a", "2026-01-01T12:00:00.000Z", 400),
      b: record("b", "2026-04-17T12:00:00.000Z", 460),
    };

    const data = weightChartData(weights, "kaa", "g");
    expect(data.points.map((p) => p.x)).toEqual([
      "2026-01-01T12:00:00.000Z",
      "2026-04-17T12:00:00.000Z",
    ]);
  });

  it("keeps only the most recent weigh-ins and reports the total", () => {
    const weights = Object.fromEntries(
      Array.from({ length: 14 }, (_, index) => [
        `w${index}`,
        record(
          `w${index}`,
          `2026-01-${String(index + 1).padStart(2, "0")}T00:00:00.000Z`,
          400 + index,
        ),
      ]),
    );

    const data = weightChartData(weights, "kaa", "g", 10);
    expect(data.total).toBe(14);
    expect(data.count).toBe(10);
    expect(data.points[0].y).toBe(404);
    expect(data.points[9].y).toBe(413);
    expect(data.first?.id).toBe("w4");
    expect(data.last?.id).toBe("w13");
  });

  it("measures the change across the shown window, not all time", () => {
    const weights = {
      old: record("old", "2026-01-01T00:00:00.000Z", 100),
      a: record("a", "2026-02-01T00:00:00.000Z", 400),
      b: record("b", "2026-03-01T00:00:00.000Z", 460),
    };

    expect(weightChartData(weights, "kaa", "g", 2).deltaGrams).toBe(60);
  });

  it("converts grams to the requested unit", () => {
    const weights: Record<string, WeightActivity> = {
      a: record("a", "2026-01-01T00:00:00.000Z", 1000),
    };

    const data = weightChartData(weights, "kaa", "kg");
    expect(data.points[0].y).toBe(1);
  });

  it("breaks occurredAt ties by createdAt then id", () => {
    const weights: Record<string, WeightActivity> = {
      x: record("x", "2026-01-01T00:00:00.000Z", 100),
      y: record(
        "y",
        "2026-01-01T00:00:00.000Z",
        200,
        "2026-01-01T01:00:00.000Z",
      ),
    };

    const data = weightChartData(weights, "kaa", "g");
    expect(data.points.map((p) => p.y)).toEqual([100, 200]);
  });

  it("reports the change from the first to the last weigh-in", () => {
    const weights: Record<string, WeightActivity> = {
      a: record("a", "2026-01-10T00:00:00.000Z", 400),
      b: record("b", "2026-03-01T00:00:00.000Z", 460),
    };

    expect(weightChartData(weights, "kaa", "g").deltaGrams).toBe(60);
  });

  it("is empty for an animal with no weigh-ins", () => {
    const data = weightChartData({}, "kaa", "g");
    expect(data).toEqual({
      points: [],
      count: 0,
      total: 0,
      first: null,
      last: null,
      deltaGrams: 0,
    });
  });
});

describe("projectSparkline", () => {
  it("spaces points evenly by index", () => {
    const coords = projectSparkline([100, 110, 120], 110, 50, 5);

    expect(coords.map((point) => point.x)).toEqual([5, 55, 105]);
    expect(coords[0].y).toBe(45);
    expect(coords[2].y).toBe(5);
  });

  it("centres a flat series vertically", () => {
    const coords = projectSparkline([100, 100], 100, 50, 0);

    expect(coords.map((point) => point.y)).toEqual([25, 25]);
  });

  it("centres a single point", () => {
    expect(projectSparkline([100], 100, 50, 5)).toEqual([{ x: 50, y: 25 }]);
  });
});

describe("axisGuides", () => {
  it("reports the weight range and end dates of the window", () => {
    const guides = axisGuides([
      { x: "2026-01-10T00:00:00.000Z", y: 430 },
      { x: "2026-02-01T00:00:00.000Z", y: 400 },
      { x: "2026-03-01T00:00:00.000Z", y: 460 },
    ]);

    expect(guides).toEqual({
      minWeight: 400,
      maxWeight: 460,
      firstDate: "2026-01-10T00:00:00.000Z",
      lastDate: "2026-03-01T00:00:00.000Z",
    });
  });

  it("reads a flat series as equal min and max", () => {
    const guides = axisGuides([
      { x: "2026-01-10T00:00:00.000Z", y: 400 },
      { x: "2026-02-01T00:00:00.000Z", y: 400 },
    ]);

    expect(guides).toMatchObject({ minWeight: 400, maxWeight: 400 });
  });

  it("returns nothing below two weigh-ins, matching the hidden chart", () => {
    expect(axisGuides([{ x: "2026-01-10T00:00:00.000Z", y: 400 }])).toBeNull();
    expect(axisGuides([])).toBeNull();
  });
});
