import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';

const PIP_PATTERNS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

interface DieProps {
  value: number | null;
  isAnimating: boolean;
  size?: number;
}

export function Die({ value, isAnimating, size = 72 }: DieProps) {
  const theme = useTheme();
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isAnimating) {
      rotation.value = withRepeat(
        withSequence(
          withTiming(-12, { duration: 90, easing: Easing.linear }),
          withTiming(12, { duration: 90, easing: Easing.linear }),
        ),
        -1,
        true,
      );
      scale.value = withRepeat(withSequence(withTiming(0.92, { duration: 90 }), withTiming(1.05, { duration: 90 })), -1, true);
    } else {
      cancelAnimation(rotation);
      cancelAnimation(scale);
      rotation.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(1, { duration: 150, easing: Easing.out(Easing.back(1.5)) });
    }
  }, [isAnimating]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${rotation.value}deg` }, { scale: scale.value }],
  }));

  const displayValue = value ?? 1;
  const pips = PIP_PATTERNS[displayValue] ?? PIP_PATTERNS[1];
  const cellSize = size / 3;
  const pipSize = size / 6.5;

  return (
    <Animated.View
      style={[
        styles.die,
        {
          width: size,
          height: size,
          borderRadius: size / 5,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        animatedStyle,
      ]}
    >
      {!isAnimating &&
        pips.map((index) => {
          const row = Math.floor(index / 3);
          const col = index % 3;
          return (
            <View
              key={index}
              style={{
                position: 'absolute',
                width: pipSize,
                height: pipSize,
                borderRadius: pipSize / 2,
                backgroundColor: theme.colors.text,
                left: col * cellSize + (cellSize - pipSize) / 2,
                top: row * cellSize + (cellSize - pipSize) / 2,
              }}
            />
          );
        })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  die: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
});
