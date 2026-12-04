import { fireEvent, render } from "@testing-library/react-native";
import * as Linking from "expo-linking";
import { router } from "expo-router";

import AboutScreen from "@/app/(index,reminders,settings,search)/about";
import SettingsScreen from "@/app/(index,reminders,settings,search)/settings";

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: { expoConfig: { version: "0.1.0" } },
}));

jest.mock("expo-linking", () => ({
  openURL: jest.fn(async () => true),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("About", () => {
  it("opens from Settings", async () => {
    const screen = await render(<SettingsScreen />);

    await fireEvent.press(screen.getByLabelText("About"));

    expect(router.push).toHaveBeenCalledWith("/about");
  });

  it("shows the app identity and configured version", async () => {
    const screen = await render(<AboutScreen />);

    expect(screen.getByText("ReptiKeep")).toBeTruthy();
    expect(screen.getByText("Feed. Shed. Repeat.")).toBeTruthy();
    expect(screen.getByText("Version 0.1.0")).toBeTruthy();
    expect(screen.getByLabelText("ReptiKeep app logo")).toBeTruthy();
  });

  it("shows the link groups and the license footer", async () => {
    const screen = await render(<AboutScreen />);

    expect(screen.getByText("Links")).toBeTruthy();
    expect(screen.getByText("Legal")).toBeTruthy();
    expect(screen.getByText("Open source · MIT License")).toBeTruthy();
  });

  it.each([
    ["Website", "https://reptikeep.com/"],
    ["Report an issue", "https://github.com/karlprieb/reptikeep/issues/new"],
    ["GitHub repository", "https://github.com/karlprieb/reptikeep"],
    ["Privacy Policy", "https://reptikeep.com/privacy-policy.html"],
    ["Terms of Service", "https://reptikeep.com/terms.html"],
  ])("opens %s with the system URL handler", async (label, url) => {
    const screen = await render(<AboutScreen />);

    await fireEvent.press(screen.getByLabelText(label));

    expect(Linking.openURL).toHaveBeenCalledWith(url);
  });
});
