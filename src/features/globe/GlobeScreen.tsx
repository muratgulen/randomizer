import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Ball } from './Ball';
import { useTheme } from '../../theme/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { useRandomAnimation } from '../../hooks/useRandomAnimation';
import { HapticManager } from '../../lib/HapticManager';
import { Analytics } from '../../lib/Analytics';

const DRAW_DURATION = 1000;
const MAX_COUNT = 50;

function drawUniqueNumbers(min: number, max: number, count: number): number[] {
  const pool = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).sort((a, b) => a - b);
}

function parseIntSafe(text: string): number | null {
  if (!/^-?\d+$/.test(text.trim())) return null;
  return parseInt(text, 10);
}

export function GlobeScreen() {
  const theme = useTheme();
  const { settings, loaded, setLastGlobeConfig, t } = useSettings();
  const [minText, setMinText] = useState(String(settings.lastGlobeMin));
  const [maxText, setMaxText] = useState(String(settings.lastGlobeMax));
  const [countText, setCountText] = useState(String(settings.lastGlobeCount));
  const initialized = useRef(false);

  useEffect(() => {
    if (loaded && !initialized.current) {
      initialized.current = true;
      setMinText(String(settings.lastGlobeMin));
      setMaxText(String(settings.lastGlobeMax));
      setCountText(String(settings.lastGlobeCount));
    }
  }, [loaded, settings.lastGlobeMin, settings.lastGlobeMax, settings.lastGlobeCount]);

  const min = parseIntSafe(minText);
  const max = parseIntSafe(maxText);
  const count = parseIntSafe(countText);
  const rangeSize = min !== null && max !== null ? max - min + 1 : 0;

  let hint: string | null = null;
  if (min !== null && max !== null && max <= min) {
    hint = t('globe_hint_min_max');
  } else if (count !== null && count > MAX_COUNT) {
    hint = t('globe_hint_max_count');
  } else if (count !== null && rangeSize > 0 && count > rangeSize) {
    hint = t('globe_hint_count_range');
  }

  const isValid = min !== null && max !== null && count !== null && max > min && count >= 1 && count <= rangeSize && count <= MAX_COUNT;

  useEffect(() => {
    Analytics.logScreenView('Globe');
  }, []);

  const { phase, result, isAnimating, trigger, reset } = useRandomAnimation<number[]>({
    duration: DRAW_DURATION,
    generate: () => drawUniqueNumbers(min as number, max as number, count as number),
    onStart: () => {
      HapticManager.trigger('light');
    },
    onResult: () => {
      HapticManager.success();
      Analytics.logEvent('numbers_drawn', { count: count ?? 0, range_size: rangeSize });
    },
  });

  function handleConfigChange(next: { minText?: string; maxText?: string; countText?: string }) {
    const nextMinText = next.minText ?? minText;
    const nextMaxText = next.maxText ?? maxText;
    const nextCountText = next.countText ?? countText;
    setMinText(nextMinText);
    setMaxText(nextMaxText);
    setCountText(nextCountText);
    reset();

    const nextMin = parseIntSafe(nextMinText);
    const nextMax = parseIntSafe(nextMaxText);
    const nextCount = parseIntSafe(nextCountText);
    if (nextMin !== null && nextMax !== null && nextCount !== null) {
      setLastGlobeConfig({ min: nextMin, max: nextMax, count: nextCount });
    }
  }

  const safeCount = count !== null && count > 0 && count <= MAX_COUNT ? count : 0;
  const values: (number | null)[] = result ?? Array.from({ length: safeCount }, () => null);

  return (
    <ScreenContainer scroll>
      <View style={styles.header}>
        <Text
          onPress={() => router.back()}
          style={{ color: theme.colors.primary, fontSize: theme.typography.sizes.md, fontWeight: theme.typography.weights.semibold }}
        >
          {`< ${t('back')}`}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.sizes.xxl }]}>{t('globe_title')}</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('globe_min_label')}</Text>
            <TextInput
              value={minText}
              onChangeText={(text) => handleConfigChange({ minText: text })}
              keyboardType="number-pad"
              editable={!isAnimating}
              style={[
                styles.input,
                { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.sm },
              ]}
            />
          </View>
          <View style={[styles.field, { marginLeft: theme.spacing.md }]}>
            <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('globe_max_label')}</Text>
            <TextInput
              value={maxText}
              onChangeText={(text) => handleConfigChange({ maxText: text })}
              keyboardType="number-pad"
              editable={!isAnimating}
              style={[
                styles.input,
                { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.sm },
              ]}
            />
          </View>
        </View>

        <View style={{ marginTop: theme.spacing.md }}>
          <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('globe_count_label')}</Text>
          <TextInput
            value={countText}
            onChangeText={(text) => handleConfigChange({ countText: text })}
            keyboardType="number-pad"
            editable={!isAnimating}
            style={[
              styles.input,
              { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.sm },
            ]}
          />
        </View>

        {hint && (
          <Text style={{ color: theme.colors.danger, fontSize: theme.typography.sizes.xs, marginTop: theme.spacing.sm }}>{hint}</Text>
        )}
      </Card>

      <View style={styles.ballArea}>
        <View style={styles.ballGrid}>
          {values.map((value, index) => (
            <View key={index} style={{ margin: theme.spacing.xs }}>
              <Ball value={value} isAnimating={isAnimating} />
            </View>
          ))}
        </View>
      </View>

      <PrimaryButton
        title={isAnimating ? t('globe_drawing') : t('globe_draw_button')}
        onPress={trigger}
        disabled={isAnimating || !isValid}
        loading={isAnimating}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 4,
  },
  title: {
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
  },
  field: {
    flex: 1,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  ballArea: {
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  ballGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
