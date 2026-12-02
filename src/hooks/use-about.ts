import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { Image } from "react-native";

import { useColorScheme } from "@/hooks/use-theme";

const REPOSITORY_URL = "https://github.com/karlprieb/reptikeep";

export function useAbout() {
  const colorScheme = useColorScheme();
  const version = Constants.expoConfig?.version ?? "Unknown";
  const logoUri = Image.resolveAssetSource(
    colorScheme === "dark"
      ? require("@/assets/splash-icon-dark.png")
      : require("@/assets/splash-icon-light.png"),
  )?.uri;

  const openRepository = () => {
    void Linking.openURL(REPOSITORY_URL).catch(() => undefined);
  };

  return { version, logoUri, openRepository };
}
