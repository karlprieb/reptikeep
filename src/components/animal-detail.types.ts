import type { Animal } from "@/state/animal";

export type AnimalDetailProps = {
  animal: Animal;
  onAddActivity: () => void;
};
