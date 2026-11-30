import type { Animal } from "@/state/animal";

export type ReptileRowsProps = {
  animals: Animal[];
  lastFed?: Record<string, string>;
};
