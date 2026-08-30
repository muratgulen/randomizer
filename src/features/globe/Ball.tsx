import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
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

interface BallProps {
  value: number | null;
  isAnimating: boolean;
  size?: number;
}

export function Ball({ value, isAnimating, size = 56 }: BallProps) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (isAnimating) {
      scale.value = withRepeat(withSequence(withTiming(0.85, { duration: 120 }), withTiming(1.05, { duration: 120 })), -1, true);
      rotation.value = withRepeat(
        withSequence(withTiming(-8, { duration: 120, easing: Easing.linear }), withTiming(8, { duration: 120, easing: Easing.linear })),
        -1,
        true,
      );
    } else {
      cancelAnimation(scale);
      cancelAnimation(rotation);
      scale.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.back(1.5)) });
      rotation.value = withTiming(0, { duration: 150 });
    }
  }, [isAnimating]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotateZ: `${rotation.value}deg` }],
  }));

  const fontSize = value !== null && value >= 100 ? size / 3.2 : size / 2.6;

  return (
    <Animated.View
      style={[
        styles.ball,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.border,
        },
        animatedStyle,
      ]}
    >
      {!isAnimating && value !== null && (
        <Text style={{ color: theme.colors.primaryText, fontSize, fontWeight: theme.typography.weights.bold }}>{value}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ball: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
});
