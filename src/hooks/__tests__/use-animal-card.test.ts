import { renderHook } from "@testing-library/react-native";

import { Colors } from "@/constants/theme";
import { useAnimalCard } from "@/hooks/use-animal-card";
import type { Animal } from "@/state/animal";

jest.mock("@/utils/animal-photo-storage", () => ({
  useAnimalPhotoUri: (photo: string) => (photo ? `file:///${photo}?v=2` : ""),
}));

const theme = Colors.light;

function animal(patch: Partial<Animal> = {}): Animal {
  return {
    id: "a1",
    createdAt: "2026-01-01T00:00:00.000Z",
    name: "Juno",
    sex: "female",
    ...patch,
  };
}

describe("useAnimalCard", () => {
  it("uses theme colors and a monogram for a card without a photo", async () => {
    const { result } = await renderHook(() =>
      useAnimalCard({ animal: animal() }, theme),
    );

    expect(result.current.isPlaceholder).toBe(true);
    expect(result.current.monogram).toBe("J");
    expect(result.current.symbol).toBe("♀");
    expect(result.current.titleColor).toBe(theme.text);
    expect(result.current.subtitleColor).toBe(theme.textSecondary);
    expect(result.current.hint).toContain("Juno");
  });

  it("uses on-photo colors and the revisioned uri for a card with a photo", async () => {
    const { result } = await renderHook(() =>
      useAnimalCard({ animal: animal({ photo: "juno.webp" }) }, theme),
    );

    expect(result.current.isPlaceholder).toBe(false);
    expect(result.current.photoUri).toBe("file:///juno.webp?v=2");
    expect(result.current.titleColor).toBe("#FFFFFF");
    expect(result.current.subtitleColor).toBe("rgba(255, 255, 255, 0.82)");
  });

  it("colors the feeding line as danger only when feeding is overdue", async () => {
    const { result } = await renderHook(() =>
      useAnimalCard(
        {
          animal: animal({
            feedingSchedule: { frequency: "weekly" },
          } as Partial<Animal>),
          lastFedAt: "2020-01-01T00:00:00.000Z",
        },
        theme,
      ),
    );

    expect(result.current.feeding.overdue).toBe(true);
    expect(result.current.feedingColor).toBe(theme.danger);
  });
});
