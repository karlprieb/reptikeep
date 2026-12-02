import {
  Button,
  Form,
  Host,
  HStack,
  Image,
  Section,
  Spacer,
  SwipeActions,
  Text,
  VStack,
} from "@expo/ui/swift-ui";
import {
  accessibilityHint,
  accessibilityLabel,
  buttonStyle,
  contentShape,
  foregroundStyle,
  frame,
  shapes,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { AnimalNotFound } from "@/components/animal-route";
import { EmptyState } from "@/components/empty-state";
import { FormSectionHeader, useFormModifiers } from "@/components/form-sheet";
import { Spacing, type SFSymbolName, type Theme } from "@/constants/theme";
import { typeFont } from "@/constants/type-font";
import { useAnimalDocuments } from "@/hooks/use-animal-documents";
import { useTheme } from "@/hooks/use-theme";
import { type AnimalDocument, type DocumentKind } from "@/state/document";
import { documentA11yLabel, documentMeta } from "@/utils/document-display";

import DOCUMENT_ICON from "@/assets/images/icons/description.xml";

const KIND_SYMBOLS: Record<DocumentKind, SFSymbolName> = {
  invoice: "doc.text",
  authenticity: "checkmark.seal",
  origin: "globe",
  permit: "signature",
  medical: "cross.case",
  other: "paperclip",
};

type DocumentRowProps = {
  document: AnimalDocument;
  theme: Theme;
  onPreview: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function DocumentRow({
  document,
  theme,
  onPreview,
  onEdit,
  onDelete,
}: DocumentRowProps) {
  const { t } = useTranslation();

  return (
    <SwipeActions>
      <Button
        onPress={onPreview}
        modifiers={[
          buttonStyle("plain"),
          accessibilityLabel(documentA11yLabel(t, document)),
          accessibilityHint(t("a11y.documents.row.hint")),
        ]}
      >
        <HStack
          alignment="center"
          spacing={Spacing.sm}
          modifiers={[
            frame({ maxWidth: Infinity }),
            contentShape(shapes.rectangle()),
          ]}
        >
          <Image
            systemName={KIND_SYMBOLS[document.kind]}
            modifiers={[foregroundStyle(theme.textSecondary)]}
          />
          <VStack alignment="leading" spacing={Spacing["2xs"]}>
            <Text modifiers={[typeFont("body"), foregroundStyle(theme.text)]}>
              {document.title}
            </Text>
            <Text
              modifiers={[typeFont("data"), foregroundStyle(theme.textMuted)]}
            >
              {documentMeta(document)}
            </Text>
          </VStack>
          <Spacer />
          <Image
            systemName="chevron.right"
            modifiers={[foregroundStyle(theme.textMuted)]}
          />
        </HStack>
      </Button>

      <SwipeActions.Actions edge="leading">
        <Button
          label={t("documents.swipe.edit")}
          systemImage="square.and.pencil"
          onPress={onEdit}
          modifiers={[tint(theme.primary)]}
        />
      </SwipeActions.Actions>

      <SwipeActions.Actions edge="trailing">
        <Button
          label={t("documents.swipe.delete")}
          systemImage="trash"
          onPress={onDelete}
          modifiers={[tint(theme.danger)]}
        />
      </SwipeActions.Actions>
    </SwipeActions>
  );
}

export default function AnimalDocumentsScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const modifiers = useFormModifiers();
  const {
    animal,
    sections,
    isEmpty,
    openAdd,
    openPreview,
    openEdit,
    confirmDelete,
  } = useAnimalDocuments();

  if (!animal) return <AnimalNotFound />;

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="plus"
          tintColor={theme.text}
          accessibilityLabel={t("documents.add")}
          accessibilityHint={t("a11y.documents.add.hint")}
          onPress={openAdd}
        />
      </Stack.Toolbar>

      {isEmpty ? (
        <View style={[styles.empty, { backgroundColor: theme.bg }]}>
          <EmptyState
            icon={DOCUMENT_ICON}
            title={t("documents.empty.title")}
            description={t("documents.empty.description")}
            systemImage="doc.text"
            action={{
              label: t("documents.add"),
              accessibilityHint: t("a11y.documents.add.hint"),
              onPress: openAdd,
            }}
          />
        </View>
      ) : (
        <Host style={styles.host} useViewportSizeMeasurement>
          <Form modifiers={modifiers.form}>
            {sections.map((section) => (
              <Section
                key={section.kind}
                header={<FormSectionHeader>{section.title}</FormSectionHeader>}
                modifiers={modifiers.row}
              >
                {section.items.map((document) => (
                  <DocumentRow
                    key={document.id}
                    document={document}
                    theme={theme}
                    onPreview={() => openPreview(document)}
                    onEdit={() => openEdit(document)}
                    onDelete={() => confirmDelete(document)}
                  />
                ))}
              </Section>
            ))}
          </Form>
        </Host>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    padding: Spacing.lg,
  },
});
