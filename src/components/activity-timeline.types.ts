import type { AnimalActivity } from "@/utils/animal-activity";

export const VISIBLE_LIMIT = 20;

export type ActivityHistoryListProps = {
  entries: AnimalActivity[];
  animalId: string;
  background?: string;
};

export type ActivityPanelProps = {
  entries: AnimalActivity[];
  animalId: string;
  animalName: string;
  onAddActivity: () => void;
  limit?: number;
  onSeeAll?: () => void;
};
