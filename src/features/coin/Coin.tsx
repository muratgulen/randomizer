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

export type CoinFace = 'heads' | 'tails';

interface CoinProps {
  face: CoinFace | null;
  isAnimating: boolean;
  headsLabel: string;
  tailsLabel: string;
  size?: number;
}

export function Coin({ face, isAnimating, headsLabel, tailsLabel, size = 96 }: CoinProps) {
  const theme = useTheme();
  const rotateY = useSharedValue(0);
  const hop = useSharedValue(0);

  useEffect(() => {
    if (isAnimating) {
      rotateY.value = withRepeat(withTiming(rotateY.value + 360, { duration: 300, easing: Easing.linear }), -1, false);
      hop.value = withRepeat(
        withSequence(withTiming(-16, { duration: 300, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) })),
        -1,
        false,
      );
    } else {
      cancelAnimation(rotateY);
      cancelAnimation(hop);
      const nextMultiple = Math.ceil((rotateY.value + 1) / 360) * 360;
      rotateY.value = withTiming(nextMultiple, { duration: 250, easing: Easing.out(Easing.cubic) });
      hop.value = withTiming(0, { duration: 200 });
    }
  }, [isAnimating]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 600 }, { translateY: hop.value }, { rotateY: `${rotateY.value}deg` }],
  }));

  const label = face === 'tails' ? tailsLabel : headsLabel;
  const backgroundColor = face === 'tails' ? theme.colors.surfaceAlt : theme.colors.primary;
  const textColor = face === 'tails' ? theme.colors.text : theme.colors.primaryText;

  return (
    <Animated.View
      style={[
        styles.coin,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          borderColor: theme.colors.border,
        },
        animatedStyle,
      ]}
    >
      {!isAnimating && (
        <Text style={{ color: textColor, fontSize: theme.typography.sizes.sm, fontWeight: theme.typography.weights.bold }}>
          {label}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  coin: {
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
