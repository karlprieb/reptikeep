import type { WeightChartPoint } from "@/utils/weight-chart";

export type WeightTrendChartProps = {
  title: string;
  points: WeightChartPoint[];
  span: string;
  change: string;
  direction: "up" | "down" | "flat";
  window: string | null;
  summaryLabel: string;
};
