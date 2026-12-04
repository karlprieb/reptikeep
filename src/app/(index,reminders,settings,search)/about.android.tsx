import {
  Box,
  Column,
  Host,
  Icon,
  ListItem,
  RNHostView,
  Shape,
  Surface,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  fillMaxWidth,
  padding,
  semantics,
  size,
} from "@expo/ui/jetpack-compose/modifiers";
import {
  Image,
  ScrollView,
  StyleSheet,
  type ImageSourcePropType,
} from "react-native";
import { useTranslation } from "react-i18next";

import { Radius, Spacing, type Theme } from "@/constants/theme";
import { composeTextStyle, SECTION_LABEL } from "@/constants/type-font-compose";
import { useAbout } from "@/hooks/use-about";
import { useTheme } from "@/hooks/use-theme";

import BUG_REPORT_ICON from "@/assets/images/icons/bug-report.xml";
import CODE_ICON from "@/assets/images/icons/code.xml";
import DESCRIPTION_ICON from "@/assets/images/icons/description.xml";
import PUBLIC_ICON from "@/assets/images/icons/public.xml";

const LOGO_SIZE = 176;
const ACTION_ICON_SIZE = 24;

export default function AboutScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const {
    version,
    logoUri,
    openWebsite,
    openIssues,
    openRepository,
    openPrivacy,
    openTerms,
  } = useAbout();

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
    >
      <Host
        style={styles.host}
        matchContents={{ horizontal: false, vertical: true }}
        seedColor={theme.primary}
      >
        <Column modifiers={[fillMaxWidth()]}>
          <Column
            horizontalAlignment="center"
            verticalArrangement={{ spacedBy: Spacing.xs }}
            modifiers={[
              fillMaxWidth(),
              padding(
                Spacing["2xl"],
                Spacing["2xl"],
                Spacing["2xl"],
                Spacing.lg,
              ),
            ]}
          >
            <Box modifiers={[size(LOGO_SIZE, LOGO_SIZE)]}>
              <RNHostView modifiers={[fillMaxSize()]}>
                <Image
                  source={{ uri: logoUri }}
                  style={styles.logo}
                  resizeMode="contain"
                  accessibilityIgnoresInvertColors
                  accessibilityLabel={t("about.logoLabel")}
                />
              </RNHostView>
            </Box>
            <Text style={composeTextStyle("title")} color={theme.text}>
              ReptiKeep
            </Text>
            <Text style={composeTextStyle("body")} color={theme.textSecondary}>
              {t("about.tagline")}
            </Text>
            <Text style={composeTextStyle("data")} color={theme.textSecondary}>
              {t("about.version", { version })}
            </Text>
          </Column>

          <Column
            modifiers={[fillMaxWidth(), padding(Spacing.lg, 0, Spacing.lg, 0)]}
          >
            <SectionHeader theme={theme} title={t("about.linksSection")} />
            <Column
              verticalArrangement={{ spacedBy: Spacing["2xs"] }}
              modifiers={[fillMaxWidth()]}
            >
              <LinkRow
                theme={theme}
                label={t("about.website")}
                hint={t("a11y.about.websiteHint")}
                icon={PUBLIC_ICON}
                onPress={openWebsite}
              />
              <LinkRow
                theme={theme}
                label={t("about.reportIssue")}
                hint={t("a11y.about.reportIssueHint")}
                icon={BUG_REPORT_ICON}
                onPress={openIssues}
              />
              <LinkRow
                theme={theme}
                label={t("about.repository")}
                hint={t("a11y.about.repositoryHint")}
                icon={CODE_ICON}
                onPress={openRepository}
              />
            </Column>

            <SectionHeader theme={theme} title={t("about.legalSection")} />
            <Column
              verticalArrangement={{ spacedBy: Spacing["2xs"] }}
              modifiers={[fillMaxWidth()]}
            >
              <LinkRow
                theme={theme}
                label={t("about.privacyPolicy")}
                hint={t("a11y.about.privacyHint")}
                icon={DESCRIPTION_ICON}
                onPress={openPrivacy}
              />
              <LinkRow
                theme={theme}
                label={t("about.terms")}
                hint={t("a11y.about.termsHint")}
                icon={DESCRIPTION_ICON}
                onPress={openTerms}
              />
            </Column>

            <Column
              horizontalAlignment="center"
              modifiers={[
                fillMaxWidth(),
                padding(0, Spacing["2xl"], 0, Spacing.lg),
              ]}
            >
              <Text
                style={composeTextStyle("body")}
                color={theme.textSecondary}
              >
                {t("about.licenseFooter")}
              </Text>
            </Column>
          </Column>
        </Column>
      </Host>
    </ScrollView>
  );
}

function SectionHeader({ theme, title }: { theme: Theme; title: string }) {
  return (
    <Text
      style={SECTION_LABEL}
      color={theme.textSecondary}
      modifiers={[padding(Spacing.lg, Spacing.lg, Spacing.lg, Spacing.xs)]}
    >
      {title}
    </Text>
  );
}

function LinkRow({
  theme,
  label,
  hint,
  icon,
  onPress,
}: {
  theme: Theme;
  label: string;
  hint: string;
  icon: ImageSourcePropType;
  onPress: () => void;
}) {
  return (
    <Surface
      onClick={onPress}
      color={theme.surface}
      shape={Shape.RoundedCorner({
        cornerRadii: {
          topStart: Radius.md,
          topEnd: Radius.md,
          bottomStart: Radius.md,
          bottomEnd: Radius.md,
        },
      })}
      border={{ width: 1, color: theme.border }}
      modifiers={[
        fillMaxWidth(),
        semantics({
          contentDescription: `${label}, ${hint}`,
          role: "button",
          mergeDescendants: true,
        }),
      ]}
    >
      <ListItem
        colors={{
          containerColor: theme.surface,
          contentColor: theme.text,
          leadingContentColor: theme.accentInk,
        }}
      >
        <ListItem.LeadingContent>
          <Icon source={icon} tint={theme.accentInk} size={ACTION_ICON_SIZE} />
        </ListItem.LeadingContent>
        <ListItem.HeadlineContent>
          <Text style={composeTextStyle("bodyL")} color={theme.text}>
            {label}
          </Text>
        </ListItem.HeadlineContent>
      </ListItem>
    </Surface>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: "100%",
  },
  content: {
    paddingBottom: Spacing["2xl"],
  },
  host: {
    width: "100%",
  },
  logo: {
    width: "100%",
    height: "100%",
  },
});
