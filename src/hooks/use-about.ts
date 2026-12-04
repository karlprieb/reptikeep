import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { Image } from "react-native";

import { useColorScheme } from "@/hooks/use-theme";

const REPOSITORY_URL = "https://github.com/karlprieb/reptikeep";
const WEBSITE_URL = "https://reptikeep.com/";
const ISSUES_URL = `${REPOSITORY_URL}/issues/new`;
const PRIVACY_URL = `${WEBSITE_URL}privacy-policy.html`;
const TERMS_URL = `${WEBSITE_URL}terms.html`;

export function useAbout() {
  const colorScheme = useColorScheme();
  const version = Constants.expoConfig?.version ?? "Unknown";
  const logoUri = Image.resolveAssetSource(
    colorScheme === "dark"
      ? require("@/assets/splash-icon-dark.png")
      : require("@/assets/splash-icon-light.png"),
  )?.uri;

  const openUrl = (url: string) => {
    void Linking.openURL(url).catch(() => undefined);
  };

  return {
    version,
    logoUri,
    openRepository: () => openUrl(REPOSITORY_URL),
    openWebsite: () => openUrl(WEBSITE_URL),
    openIssues: () => openUrl(ISSUES_URL),
    openPrivacy: () => openUrl(PRIVACY_URL),
    openTerms: () => openUrl(TERMS_URL),
  };
}
