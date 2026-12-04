import {
  Button,
  Form,
  Host,
  Image,
  Section,
  Text,
  VStack,
} from "@expo/ui/swift-ui";
import {
  accessibilityAddTraits,
  accessibilityHint,
  accessibilityLabel,
  foregroundStyle,
  frame,
  listRowBackground,
  padding,
  resizable,
} from "@expo/ui/swift-ui/modifiers";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import { FormSectionHeader, useFormModifiers } from "@/components/form-sheet";
import { Spacing } from "@/constants/theme";
import { typeStyle } from "@/constants/type-font";
import { useAbout } from "@/hooks/use-about";
import { useTheme } from "@/hooks/use-theme";

export default function AboutScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const formModifiers = useFormModifiers();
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
    <Host style={styles.host} useViewportSizeMeasurement>
      <Form modifiers={formModifiers.form}>
        <Section>
          <VStack
            spacing={Spacing.xs}
            modifiers={[
              frame({ maxWidth: Infinity }),
              padding({ vertical: Spacing.lg }),
              listRowBackground(theme.surface),
            ]}
          >
            <Image
              uiImage={logoUri}
              modifiers={[
                resizable(),
                frame({ width: 176, height: 176 }),
                accessibilityLabel(t("about.logoLabel")),
                accessibilityAddTraits(["isImage"]),
              ]}
            />
            <Text
              modifiers={[...typeStyle("title"), foregroundStyle(theme.text)]}
            >
              ReptiKeep
            </Text>
            <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
              {t("about.tagline")}
            </Text>
            <Text
              modifiers={[
                ...typeStyle("data"),
                foregroundStyle(theme.textSecondary),
              ]}
            >
              {t("about.version", { version })}
            </Text>
          </VStack>
        </Section>

        <Section
          header={
            <FormSectionHeader>{t("about.linksSection")}</FormSectionHeader>
          }
        >
          <Button
            label={t("about.website")}
            systemImage="globe"
            onPress={openWebsite}
            modifiers={[
              listRowBackground(theme.surface),
              accessibilityHint(t("a11y.about.websiteHint")),
              accessibilityAddTraits(["isLink"]),
            ]}
          />
          <Button
            label={t("about.reportIssue")}
            systemImage="ant"
            onPress={openIssues}
            modifiers={[
              listRowBackground(theme.surface),
              accessibilityHint(t("a11y.about.reportIssueHint")),
              accessibilityAddTraits(["isLink"]),
            ]}
          />
          <Button
            label={t("about.repository")}
            systemImage="chevron.left.forwardslash.chevron.right"
            onPress={openRepository}
            modifiers={[
              listRowBackground(theme.surface),
              accessibilityHint(t("a11y.about.repositoryHint")),
              accessibilityAddTraits(["isLink"]),
            ]}
          />
        </Section>

        <Section
          header={
            <FormSectionHeader>{t("about.legalSection")}</FormSectionHeader>
          }
        >
          <Button
            label={t("about.privacyPolicy")}
            systemImage="doc.text"
            onPress={openPrivacy}
            modifiers={[
              listRowBackground(theme.surface),
              accessibilityHint(t("a11y.about.privacyHint")),
              accessibilityAddTraits(["isLink"]),
            ]}
          />
          <Button
            label={t("about.terms")}
            systemImage="doc.text"
            onPress={openTerms}
            modifiers={[
              listRowBackground(theme.surface),
              accessibilityHint(t("a11y.about.termsHint")),
              accessibilityAddTraits(["isLink"]),
            ]}
          />
        </Section>

        <VStack
          modifiers={[
            frame({ maxWidth: Infinity }),
            padding({ vertical: Spacing.lg }),
            listRowBackground(theme.bg),
          ]}
        >
          <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
            {t("about.licenseFooter")}
          </Text>
        </VStack>
      </Form>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
});
