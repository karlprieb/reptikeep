import {
  Box,
  Column,
  Host,
  Icon,
  RNHostView,
  Row,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clip,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  semantics,
  Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import { useState } from "react";
import {
  StyleSheet,
  Text as RNText,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type LayoutChangeEvent,
} from "react-native";

import type { WeightTrendChartProps } from "@/components/weight-trend-chart.types";
import { CategoryColors, Radius, Spacing } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useTheme } from "@/hooks/use-theme";
import { formatAxisDate } from "@/utils/format-date";
import { formatAxisWeight } from "@/utils/format-number";
import { weightChangeColor } from "@/utils/weight-change";
import {
  axisGuides,
  projectSparkline,
  type WeightChartPoint,
} from "@/utils/weight-chart";

import TRENDING_DOWN_ICON from "@/assets/images/icons/trending-down.xml";
import TRENDING_FLAT_ICON from "@/assets/images/icons/trending-flat.xml";
import TRENDING_UP_ICON from "@/assets/images/icons/trending-up.xml";

const PLOT_HEIGHT = 96;
const LINE_WIDTH = 3;
const DOT_RADIUS = 3.5;
const PLOT_PAD = DOT_RADIUS + LINE_WIDTH;
const AXIS_GUTTER = 28;
// SpaceMono-Bold advances 0.6em, so one fontSize-10 character is 6dp wide.
const AXIS_CHAR_WIDTH = 6;
const AXIS_GUTTER_SLACK = 6;
const H_GUIDE_COUNT = 5;
const V_GUIDE_DOT = 1.5;
const V_GUIDE_PERIOD = 6;
const AXIS_FONT_SCALE_CEILING = 1.4;
const AXIS_LINE_HEIGHT = 13;
const DATE_ROW_PAD = 2;

const DIRECTION_ICON: Record<
  WeightTrendChartProps["direction"],
  ImageSourcePropType
> = {
  up: TRENDING_UP_ICON,
  down: TRENDING_DOWN_ICON,
  flat: TRENDING_FLAT_ICON,
};

export function WeightTrendChart({
  title,
  points,
  span,
  change,
  direction,
  window,
  summaryLabel,
}: WeightTrendChartProps) {
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();

  const changeColor = weightChangeColor(direction, theme);
  const guides = axisGuides(points);

  // shortcut: char-count sizing, not native measurement; recheck if the axis font changes
  const axisLabelScale = Math.min(fontScale, AXIS_FONT_SCALE_CEILING);
  const axisGutterWidth = Math.max(
    AXIS_GUTTER,
    (guides
      ? Math.max(
          formatAxisWeight(guides.maxWeight).length,
          formatAxisWeight(guides.minWeight).length,
        )
      : 0) *
      AXIS_CHAR_WIDTH *
      axisLabelScale +
      AXIS_GUTTER_SLACK,
  );
  const dateStripHeight =
    DATE_ROW_PAD + Math.ceil(AXIS_LINE_HEIGHT * axisLabelScale);

  return (
    <Host
      style={styles.host}
      matchContents={{ horizontal: false, vertical: true }}
    >
      <Column
        horizontalAlignment="start"
        verticalArrangement={{ spacedBy: Spacing["2xs"] }}
        modifiers={[
          fillMaxWidth(),
          clip(Shapes.RoundedCorner(Radius.lg)),
          background(theme.surface),
          padding(Spacing.md, Spacing.md, Spacing.md, Spacing.md),
          semantics({
            contentDescription: summaryLabel,
            mergeDescendants: true,
          }),
        ]}
      >
        <Text
          style={{ ...composeTextStyle("label"), letterSpacing: 1.89 }}
          color={theme.textMuted}
        >
          {title.toUpperCase()}
        </Text>

        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: Spacing["2xs"] }}
        >
          <Icon
            source={DIRECTION_ICON[direction]}
            tint={changeColor}
            size={15}
          />
          <Text style={composeTextStyle("data")} color={changeColor}>
            {change}
          </Text>
          {window ? (
            <Text style={composeTextStyle("bodyS")} color={theme.textMuted}>
              {`· ${window}`}
            </Text>
          ) : null}
        </Row>

        <Box
          modifiers={[fillMaxWidth(), height(PLOT_HEIGHT + dateStripHeight)]}
        >
          <RNHostView modifiers={[fillMaxSize()]}>
            <View
              style={styles.sparklineHost}
              importantForAccessibility="no-hide-descendants"
            >
              {guides ? (
                <View style={styles.chartColumn}>
                  <View style={[styles.plotRow, { height: PLOT_HEIGHT }]}>
                    <View style={styles.plotColumn}>
                      <Sparkline
                        points={points}
                        color={CategoryColors.weight}
                        gridColor={theme.border}
                        height={PLOT_HEIGHT}
                      />
                    </View>
                    <View
                      style={[
                        styles.weightAxisColumn,
                        {
                          width: axisGutterWidth,
                          paddingVertical: PLOT_PAD,
                        },
                      ]}
                    >
                      <AxisLabelText>
                        {formatAxisWeight(guides.maxWeight)}
                      </AxisLabelText>
                      {guides.minWeight === guides.maxWeight ? null : (
                        <AxisLabelText>
                          {formatAxisWeight(guides.minWeight)}
                        </AxisLabelText>
                      )}
                    </View>
                  </View>
                  <View
                    style={[styles.dateRow, { marginRight: axisGutterWidth }]}
                  >
                    <AxisLabelText>
                      {formatAxisDate(guides.firstDate)}
                    </AxisLabelText>
                    <AxisLabelText>
                      {formatAxisDate(guides.lastDate)}
                    </AxisLabelText>
                  </View>
                </View>
              ) : null}
            </View>
          </RNHostView>
        </Box>

        <Text style={composeTextStyle("data")} color={theme.textMuted}>
          {span}
        </Text>
      </Column>
    </Host>
  );
}

function AxisLabelText({ children }: { children: string }) {
  const theme = useTheme();

  return (
    <RNText
      maxFontSizeMultiplier={AXIS_FONT_SCALE_CEILING}
      style={[styles.axisLabel, { color: theme.textMuted }]}
    >
      {children}
    </RNText>
  );
}

function Sparkline({
  points,
  color,
  gridColor,
  height,
}: {
  points: WeightChartPoint[];
  color: string;
  gridColor?: string;
  height: number;
}) {
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) =>
    setWidth(event.nativeEvent.layout.width);

  if (points.length < 2) {
    return <View style={{ height }} onLayout={onLayout} />;
  }

  const coords = projectSparkline(
    points.map((point) => point.y),
    width,
    height,
    PLOT_PAD,
  );

  const gridlines = gridColor
    ? Array.from(
        { length: H_GUIDE_COUNT },
        (_, index) =>
          PLOT_PAD + ((height - PLOT_PAD * 2) * index) / (H_GUIDE_COUNT - 1),
      ).map((top) => (
        <View
          key={`grid-${top}`}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top,
            height: StyleSheet.hairlineWidth,
            backgroundColor: gridColor,
          }}
        />
      ))
    : null;

  const verticalGuides = gridColor
    ? coords.flatMap((point) => {
        // shortcut: Android ignores borderStyle "dotted", so the dots are drawn by hand
        const span = height - PLOT_PAD * 2;
        const dotCount = Math.round(span / V_GUIDE_PERIOD) + 1;

        return Array.from({ length: dotCount }, (_, index) => (
          <View
            key={`vgrid-${point.x}-${index}`}
            style={{
              position: "absolute",
              left: point.x - V_GUIDE_DOT / 2,
              top: PLOT_PAD + (span * index) / (dotCount - 1),
              width: V_GUIDE_DOT,
              height: V_GUIDE_DOT,
              borderRadius: V_GUIDE_DOT / 2,
              backgroundColor: gridColor,
            }}
          />
        ));
      })
    : null;

  return (
    <View style={{ width: "100%", height }} onLayout={onLayout}>
      {width > 0 ? gridlines : null}
      {width > 0 ? verticalGuides : null}
      {width > 0
        ? coords.slice(1).map((point, index) => {
            const prev = coords[index];
            const dx = point.x - prev.x;
            const dy = point.y - prev.y;
            const length = Math.sqrt(dx * dx + dy * dy);
            const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

            return (
              <View
                key={index}
                style={{
                  position: "absolute",
                  left: (prev.x + point.x) / 2 - length / 2,
                  top: (prev.y + point.y) / 2 - LINE_WIDTH / 2,
                  width: length,
                  height: LINE_WIDTH,
                  borderRadius: LINE_WIDTH / 2,
                  backgroundColor: color,
                  transform: [{ rotate: `${angle}deg` }],
                }}
              />
            );
          })
        : null}
      {width > 0
        ? coords.map((point, index) => (
            <View
              key={`dot-${index}`}
              style={{
                position: "absolute",
                left: point.x - DOT_RADIUS,
                top: point.y - DOT_RADIUS,
                width: DOT_RADIUS * 2,
                height: DOT_RADIUS * 2,
                borderRadius: DOT_RADIUS,
                backgroundColor: color,
              }}
            />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    width: "100%",
  },
  sparklineHost: {
    width: "100%",
    height: "100%",
  },
  chartColumn: {
    width: "100%",
  },
  plotRow: {
    flexDirection: "row",
    width: "100%",
  },
  weightAxisColumn: {
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  plotColumn: {
    flex: 1,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: PLOT_PAD,
    paddingTop: 2,
  },
  axisLabel: {
    fontFamily: "SpaceMono-Bold",
    fontSize: 10,
    lineHeight: AXIS_LINE_HEIGHT,
  },
});
