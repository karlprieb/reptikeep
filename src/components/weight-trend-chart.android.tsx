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
  View,
  type ImageSourcePropType,
  type LayoutChangeEvent,
} from "react-native";

import type { WeightTrendChartProps } from "@/components/weight-trend-chart.types";
import { CategoryColors, Radius, Spacing } from "@/constants/theme";
import { composeTextStyle } from "@/constants/type-font-compose";
import { useTheme } from "@/hooks/use-theme";
import { weightChangeColor } from "@/utils/weight-change";
import { projectSparkline, type WeightChartPoint } from "@/utils/weight-chart";

import TRENDING_DOWN_ICON from "@/assets/images/icons/trending-down.xml";
import TRENDING_FLAT_ICON from "@/assets/images/icons/trending-flat.xml";
import TRENDING_UP_ICON from "@/assets/images/icons/trending-up.xml";

const PLOT_HEIGHT = 96;
const LINE_WIDTH = 3;
const DOT_RADIUS = 3.5;

export type { WeightTrendChartProps };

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

  const changeColor = weightChangeColor(direction, theme);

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

        <Box modifiers={[fillMaxWidth(), height(PLOT_HEIGHT)]}>
          <RNHostView modifiers={[fillMaxSize()]}>
            <View
              style={styles.sparklineHost}
              importantForAccessibility="no-hide-descendants"
            >
              <Sparkline
                points={points}
                color={CategoryColors.weight}
                height={PLOT_HEIGHT}
              />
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

function Sparkline({
  points,
  color,
  height,
}: {
  points: WeightChartPoint[];
  color: string;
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
    DOT_RADIUS + LINE_WIDTH,
  );

  return (
    <View style={{ width: "100%", height }} onLayout={onLayout}>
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
});
