import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface CountSelectorProps {
  value: number;
  onChange: (value: number) => void;
  options?: number[];
  disabled?: boolean;
}

export function CountSelector({ value, onChange, options = [1, 2, 3, 4], disabled }: CountSelectorProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            disabled={disabled}
            style={({ pressed }) => [
              styles.pill,
              {
                backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceAlt,
                borderRadius: theme.radius.pill,
                marginRight: theme.spacing.sm,
              },
              pressed && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            <Text
              style={{
                color: selected ? theme.colors.primaryText : theme.colors.text,
                fontSize: theme.typography.sizes.md,
                fontWeight: theme.typography.weights.semibold,
              }}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  pill: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
});
