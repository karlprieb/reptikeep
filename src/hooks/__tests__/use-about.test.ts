import { act, renderHook } from "@testing-library/react-native";
import * as Linking from "expo-linking";

import { useAbout } from "@/hooks/use-about";

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: { expoConfig: { version: "1.2.3" } },
}));

jest.mock("expo-linking", () => ({
  openURL: jest.fn(async () => true),
}));

describe("useAbout", () => {
  it("returns the configured version", async () => {
    const { result } = await renderHook(() => useAbout());

    expect(result.current.version).toBe("1.2.3");
  });

  it("opens the repository and swallows a failed open", async () => {
    jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error("no app"));
    const { result } = await renderHook(() => useAbout());

    await act(async () => result.current.openRepository());

    expect(Linking.openURL).toHaveBeenCalledWith(
      "https://github.com/karlprieb/reptikeep",
    );
  });
});
