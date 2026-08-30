import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

const SEGMENT_COLORS = ['#6C5CE7', '#00B894', '#F5A623', '#E74C3C', '#1FA8DC', '#E67E22', '#9B59B6', '#2ECC71'];

interface WheelProps {
  items: string[];
  rotation: SharedValue<number>;
  size?: number;
}

/**
 * Angle 0 = top (12 o'clock), increasing clockwise, to match the fixed
 * pointer above the wheel. This differs from SVG's default 3-o'clock/0deg
 * convention, so x/y below are derived from sin/cos with the axes swapped.
 */
function pointOnCircle(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = pointOnCircle(cx, cy, r, endAngle);
  const end = pointOnCircle(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export function Wheel({ items, rotation, size = 280 }: WheelProps) {
  const theme = useTheme();
  const radius = size / 2;
  const segmentAngle = 360 / items.length;

  const slices = useMemo(
    () =>
      items.map((label, index) => {
        const startAngle = index * segmentAngle;
        const endAngle = startAngle + segmentAngle;
        const midAngle = startAngle + segmentAngle / 2;
        const labelPoint = pointOnCircle(radius, radius, radius * 0.62, midAngle);
        return {
          key: index,
          path: describeSlice(radius, radius, radius, startAngle, endAngle),
          color: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
          label,
          labelPoint,
          labelRotation: midAngle > 90 && midAngle < 270 ? midAngle + 180 : midAngle,
        };
      }),
    [items, segmentAngle, radius],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const fontSize = items.length > 12 ? 10 : items.length > 6 ? 13 : 16;

  return (
    <View style={[styles.wrapper, { width: size, height: size + 24 }]}>
      <View style={styles.pointerRow}>
        <View
          style={[
            styles.pointer,
            { borderTopColor: theme.colors.text, borderLeftWidth: 10, borderRightWidth: 10, borderTopWidth: 16 },
          ]}
        />
      </View>
      <Animated.View style={animatedStyle}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {slices.map((slice) => (
            <G key={slice.key}>
              <Path d={slice.path} fill={slice.color} stroke={theme.colors.background} strokeWidth={2} />
              <SvgText
                x={slice.labelPoint.x}
                y={slice.labelPoint.y}
                fill="#FFFFFF"
                fontSize={fontSize}
                fontWeight="600"
                textAnchor="middle"
                transform={`rotate(${slice.labelRotation} ${slice.labelPoint.x} ${slice.labelPoint.y})`}
              >
                {slice.label}
              </SvgText>
            </G>
          ))}
          <Circle cx={radius} cy={radius} r={radius} fill="none" stroke={theme.colors.border} strokeWidth={2} />
        </Svg>
      </Animated.View>
      <View
        style={[
          styles.hub,
          {
            top: 24 + radius - 14,
            left: radius - 14,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  pointerRow: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  hub: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
