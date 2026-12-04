import type { WeightActivity } from "@/state/weight";

import { gramsToUnit, type WeightUnit } from "./weight-unit";

const WEIGHT_TREND_LIMIT = 8;

export type WeightChartPoint = {
  x: string;
  y: number;
};

export type WeightChartData = {
  points: WeightChartPoint[];
  count: number;
  total: number;
  first: WeightActivity | null;
  last: WeightActivity | null;
  deltaGrams: number;
};

function timestamp(value: string): number {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

function byOccurred(a: WeightActivity, b: WeightActivity): number {
  const byOccurred = timestamp(a.occurredAt) - timestamp(b.occurredAt);
  if (byOccurred !== 0) return byOccurred;

  const byCreated = timestamp(a.createdAt) - timestamp(b.createdAt);
  if (byCreated !== 0) return byCreated;

  return a.id.localeCompare(b.id);
}

// Evenly spaced by index to match the iOS chart, whose x axis is categorical.
export function projectSparkline(
  ys: number[],
  width: number,
  height: number,
  pad: number,
): { x: number; y: number }[] {
  if (ys.length === 0) return [];

  const minY = Math.min(...ys);
  const rangeY = Math.max(...ys) - minY;
  const plotWidth = width - pad * 2;
  const plotHeight = height - pad * 2;

  return ys.map((y, index) => ({
    x:
      ys.length === 1 ? width / 2 : pad + (index / (ys.length - 1)) * plotWidth,
    y:
      pad +
      plotHeight -
      (rangeY === 0 ? 0.5 : (y - minY) / rangeY) * plotHeight,
  }));
}

export type WeightAxisGuides = {
  minWeight: number;
  maxWeight: number;
  firstDate: string;
  lastDate: string;
};

export function axisGuides(
  points: WeightChartPoint[],
): WeightAxisGuides | null {
  if (points.length < 2) return null;

  const ys = points.map((point) => point.y);

  return {
    minWeight: Math.min(...ys),
    maxWeight: Math.max(...ys),
    firstDate: points[0].x,
    lastDate: points[points.length - 1].x,
  };
}

export function weightChartData(
  records: Record<string, WeightActivity>,
  animalId: string,
  unit: WeightUnit,
  limit = WEIGHT_TREND_LIMIT,
): WeightChartData {
  const sorted = Object.values(records)
    .filter((record) => record.animalId === animalId)
    .sort(byOccurred);

  const window = sorted.slice(-limit);
  const first = window[0] ?? null;
  const last = window[window.length - 1] ?? null;

  return {
    points: window.map((record) => ({
      x: record.occurredAt,
      y: gramsToUnit(record.weight, unit),
    })),
    count: window.length,
    total: sorted.length,
    first,
    last,
    deltaGrams:
      first && last ? Math.round(last.weight) - Math.round(first.weight) : 0,
  };
}
