import React from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';

interface ScreenContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  centered?: boolean;
  scroll?: boolean;
}

export function ScreenContainer({ children, style, centered, scroll }: ScreenContainerProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right', 'bottom']}>
      {scroll ? (
        <ScrollView
          style={styles.content}
          contentContainerStyle={[{ padding: theme.spacing.lg }, centered && styles.centered, style]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { padding: theme.spacing.lg }, centered && styles.centered, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
