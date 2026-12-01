import type { WeightChangeDirection } from "@/utils/weight-change";
import type { WeightChartPoint } from "@/utils/weight-chart";

export type WeightTrendChartProps = {
  title: string;
  points: WeightChartPoint[];
  span: string;
  change: string;
  direction: WeightChangeDirection;
  window: string | null;
  summaryLabel: string;
};
