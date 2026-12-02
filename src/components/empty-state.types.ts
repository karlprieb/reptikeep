import type { ImageSourcePropType } from "react-native";

import type { SFSymbolName } from "@/constants/theme";

// Icons come in pairs: iOS draws the SF Symbol, Android the Material drawable.
type EmptyStateIcon =
  | { systemImage: SFSymbolName; icon: ImageSourcePropType }
  | { systemImage?: undefined; icon?: undefined };

export type EmptyStateProps = EmptyStateIcon & {
  title: string;
  description: string;
  action?: {
    label: string;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    onPress: () => void;
  };
};
