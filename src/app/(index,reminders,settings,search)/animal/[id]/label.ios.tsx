import {
  Form,
  Host,
  LabeledContent,
  Picker,
  Section,
  Text,
  TextField,
  Toggle,
  useNativeState,
} from "@expo/ui/swift-ui";
import {
  accessibilityHint,
  accessibilityLabel,
  foregroundStyle,
  keyboardType,
  listRowBackground,
  multilineTextAlignment,
  pickerStyle,
  scrollDismissesKeyboard,
  tag,
} from "@expo/ui/swift-ui/modifiers";
import { Stack } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { Alert, StyleSheet, View } from "react-native";
import PdfRendererView from "react-native-pdf-renderer";
import { useTranslation } from "react-i18next";

import { AnimalNotFound, useAnimalRoute } from "@/components/animal-route";
import { useFormModifiers } from "@/components/form-sheet";
import { ThemedText } from "@/components/themed-text";
import { Radius, Spacing, Typography } from "@/constants/theme";
import { useLabelEditor } from "@/hooks/use-label-editor";
import { useTheme } from "@/hooks/use-theme";
import { CUSTOM_LABEL_WIDTH, labelPageGeometry } from "@/utils/animal-label";
import type { OptionRow } from "@/utils/form-sheet-shared";

const PREVIEW = labelPageGeometry("tag");

type OptionPickerProps<T extends string> = {
  label: string;
  hint: string;
  options: OptionRow<T>[];
  onChange: (value: T) => void;
};

function OptionPicker<T extends string>({
  label,
  hint,
  options,
  onChange,
}: OptionPickerProps<T>) {
  const theme = useTheme();

  return (
    <Picker
      label={label}
      selection={options.find((option) => option.selected)?.value}
      onSelectionChange={(selected) => onChange(selected as T)}
      modifiers={[
        accessibilityLabel(label),
        accessibilityHint(hint),
        pickerStyle("menu"),
        listRowBackground(theme.surface),
      ]}
    >
      {options.map((option) => (
        <Text key={option.value} modifiers={[tag(option.value)]}>
          {option.label}
        </Text>
      ))}
    </Picker>
  );
}

export default function AnimalLabelScreen() {
  const theme = useTheme();
  const headerHeight = useHeaderHeight();
  const { t } = useTranslation();
  const { animal } = useAnimalRoute();
  const formModifiers = useFormModifiers();
  const label = useLabelEditor(animal, () => Alert.alert(t("label.error")));

  const widthText = useNativeState(String(label.customWidthMm));
  const heightText = useNativeState(String(label.customHeightMm));

  if (!animal) return <AnimalNotFound />;

  const customField = (dimension: "width" | "height") => (
    <LabeledContent
      label={t(`label.size.${dimension}`)}
      modifiers={[listRowBackground(theme.surface)]}
    >
      <TextField
        text={dimension === "width" ? widthText : heightText}
        onTextChange={(value) =>
          label.onCustomDimensionText(
            dimension,
            value,
            dimension === "width" ? heightText : widthText,
          )
        }
        modifiers={[
          accessibilityLabel(t(`label.size.${dimension}`)),
          accessibilityHint(t("a11y.label.customSize.hint")),
          keyboardType("numeric"),
          multilineTextAlignment("trailing"),
        ]}
      />
    </LabeledContent>
  );

  return (
    <>
      <Stack.Title
        style={{ fontFamily: Typography.title.fontFamily, color: theme.text }}
      >
        {t("label.title")}
      </Stack.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="printer"
          tintColor={theme.text}
          disabled={!label.hasContent}
          accessibilityLabel={t("label.print")}
          accessibilityHint={t("a11y.label.print.hint")}
          onPress={() => void label.print()}
        />
        <Stack.Toolbar.Button
          icon="square.and.arrow.up"
          tintColor={theme.text}
          disabled={!label.hasContent}
          accessibilityLabel={t("label.share")}
          accessibilityHint={t("a11y.label.share.hint")}
          onPress={() => void label.share()}
        />
      </Stack.Toolbar>

      <View
        style={[
          styles.container,
          { backgroundColor: theme.bg, paddingTop: headerHeight },
        ]}
      >
        <View
          style={[
            styles.previewWrap,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {label.hasContent ? (
            <View
              style={[
                styles.previewPaper,
                { aspectRatio: PREVIEW.widthPt / PREVIEW.heightPt },
              ]}
            >
              {label.previewUri ? (
                <PdfRendererView
                  source={label.previewUri}
                  singlePage
                  style={styles.pdf}
                />
              ) : null}
            </View>
          ) : (
            <View
              style={[
                styles.empty,
                { aspectRatio: PREVIEW.widthPt / PREVIEW.heightPt },
              ]}
            >
              <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                {t("label.empty")}
              </ThemedText>
            </View>
          )}
        </View>

        <Host style={styles.host} useViewportSizeMeasurement>
          <Form
            modifiers={[
              ...formModifiers.form,
              scrollDismissesKeyboard("immediately"),
            ]}
          >
            <Section
              footer={
                label.size === "custom" ? (
                  <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                    {t("label.size.customRange", CUSTOM_LABEL_WIDTH)}
                  </Text>
                ) : undefined
              }
            >
              <OptionPicker
                label={t("label.size.label")}
                hint={t("a11y.label.size.hint")}
                options={label.sizeOptions}
                onChange={label.changeSize}
              />
              {label.size === "custom" ? customField("width") : null}
              {label.size === "custom" ? customField("height") : null}
              <OptionPicker
                label={t("label.target.label")}
                hint={t("a11y.label.target.hint")}
                options={label.targetOptions}
                onChange={label.changeTarget}
              />
              <OptionPicker
                label={t("label.paper.label")}
                hint={t("a11y.label.paper.hint")}
                options={label.paperOptions}
                onChange={label.changePaper}
              />
            </Section>
            <Section
              header={
                <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                  {t("label.fields.section")}
                </Text>
              }
              footer={
                <Text modifiers={[foregroundStyle(theme.textSecondary)]}>
                  {t(`label.footer.${label.target}`, {
                    animalName: animal.name,
                  })}
                </Text>
              }
            >
              {label.fieldKeys.map((key) => (
                <Toggle
                  key={key}
                  label={t(`label.fields.${key}`)}
                  isOn={label.fields[key]}
                  onIsOnChange={(value) => label.toggleField(key, value)}
                  modifiers={[listRowBackground(theme.surface)]}
                />
              ))}
            </Section>
          </Form>
        </Host>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  previewWrap: {
    padding: Spacing.md,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  previewPaper: {
    width: "100%",
    borderRadius: Radius.sm,
    overflow: "hidden",
  },
  pdf: { flex: 1 },
  empty: { width: "100%", justifyContent: "center" },
  emptyText: { textAlign: "center" },
  host: { flex: 1 },
});
