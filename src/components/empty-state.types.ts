import type { ImageSourcePropType } from "react-native";

import type { SFSymbolName } from "@/constants/theme";

export type EmptyStateProps = {
  title: string;
  description: string;
  systemImage?: SFSymbolName;
  icon?: ImageSourcePropType;
  action?: {
    label: string;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    onPress: () => void;
  };
};
