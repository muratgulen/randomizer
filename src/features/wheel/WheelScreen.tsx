import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Easing, runOnJS, useSharedValue, withTiming } from 'react-native-reanimated';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Wheel } from './Wheel';
import { useTheme } from '../../theme/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { HapticManager } from '../../lib/HapticManager';
import { Analytics } from '../../lib/Analytics';

const SPIN_DURATION = 3400;
const MIN_ITEMS = 2;
const MAX_ITEMS = 20;
const EXTRA_TURNS = 5;

function computeSpinTarget(currentRotation: number, itemCount: number, winnerIndex: number): number {
  const segmentAngle = 360 / itemCount;
  const winnerMidAngle = winnerIndex * segmentAngle + segmentAngle / 2;
  const baseTarget = (360 - winnerMidAngle) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  const deltaToTarget = ((baseTarget - currentMod) + 360) % 360;
  return currentRotation + EXTRA_TURNS * 360 + deltaToTarget;
}

export function WheelScreen() {
  const theme = useTheme();
  const { settings, loaded, setLastWheelItems, t } = useSettings();
  const [items, setItems] = useState<string[]>(settings.lastWheelItems);
  const [phase, setPhase] = useState<'idle' | 'spinning' | 'result'>('idle');
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const rotation = useSharedValue(0);
  const initialized = useRef(false);

  useEffect(() => {
    Analytics.logScreenView('Wheel');
  }, []);

  useEffect(() => {
    if (loaded && !initialized.current) {
      initialized.current = true;
      setItems(settings.lastWheelItems);
    }
  }, [loaded, settings.lastWheelItems]);

  function persistItems(next: string[]) {
    setItems(next);
    setLastWheelItems(next);
    setPhase('idle');
    setWinnerIndex(null);
  }

  function handleItemChange(index: number, text: string) {
    const next = items.slice();
    next[index] = text;
    persistItems(next);
  }

  function handleAddItem() {
    if (items.length >= MAX_ITEMS) return;
    persistItems([...items, '']);
  }

  function handleRemoveItem(index: number) {
    if (items.length <= MIN_ITEMS) return;
    persistItems(items.filter((_, i) => i !== index));
  }

  const trimmedItems = items.map((item) => item.trim());
  const isValid = trimmedItems.length >= MIN_ITEMS && trimmedItems.every((item) => item.length > 0);
  const isSpinning = phase === 'spinning';

  function handleSpin() {
    if (isSpinning || !isValid) return;
    const winner = Math.floor(Math.random() * trimmedItems.length);
    const target = computeSpinTarget(rotation.value, trimmedItems.length, winner);

    setPhase('spinning');
    setWinnerIndex(null);
    HapticManager.trigger('light');

    rotation.value = withTiming(target, { duration: SPIN_DURATION, easing: Easing.out(Easing.cubic) }, (finished) => {
      if (finished) {
        runOnJS(onSpinEnd)(winner);
      }
    });
  }

  function onSpinEnd(winner: number) {
    setPhase('result');
    setWinnerIndex(winner);
    HapticManager.success();
    Analytics.logEvent('wheel_spin', { item_count: trimmedItems.length });
  }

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

      <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.sizes.xxl }]}>{t('wheel_title')}</Text>

      <View style={styles.wheelArea}>
        <Wheel items={trimmedItems.length >= MIN_ITEMS ? trimmedItems : ['?', '?']} rotation={rotation} />
        <View style={styles.resultSlot}>
          {phase === 'result' && winnerIndex !== null && (
            <Text style={{ color: theme.colors.text, fontSize: theme.typography.sizes.lg, fontWeight: theme.typography.weights.bold }}>
              {t('wheel_winner_label')}: {trimmedItems[winnerIndex]}
            </Text>
          )}
        </View>
      </View>

      <PrimaryButton
        title={isSpinning ? t('wheel_spinning') : t('wheel_spin_button')}
        onPress={handleSpin}
        disabled={isSpinning || !isValid}
        loading={isSpinning}
      />

      <Card style={{ marginTop: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('wheel_items_label')}</Text>

        {items.map((item, index) => (
          <View key={index} style={[styles.itemRow, { marginBottom: theme.spacing.sm }]}>
            <TextInput
              value={item}
              onChangeText={(text) => handleItemChange(index, text)}
              placeholder={`${t('wheel_item_placeholder')} ${index + 1}`}
              placeholderTextColor={theme.colors.textMuted}
              editable={!isSpinning}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surfaceAlt,
                  borderRadius: theme.radius.sm,
                },
              ]}
            />
            <Pressable
              onPress={() => handleRemoveItem(index)}
              disabled={isSpinning || items.length <= MIN_ITEMS}
              hitSlop={8}
              style={[styles.removeButton, (isSpinning || items.length <= MIN_ITEMS) && styles.disabled]}
            >
              <Text style={{ color: theme.colors.danger, fontSize: theme.typography.sizes.md }}>{t('wheel_remove_item')}</Text>
            </Pressable>
          </View>
        ))}

        <Pressable
          onPress={handleAddItem}
          disabled={isSpinning || items.length >= MAX_ITEMS}
          style={[styles.addButton, { borderColor: theme.colors.primary }, (isSpinning || items.length >= MAX_ITEMS) && styles.disabled]}
        >
          <Text style={{ color: theme.colors.primary, fontWeight: theme.typography.weights.semibold }}>{`+ ${t('wheel_add_item')}`}</Text>
        </Pressable>

        <Text style={{ color: theme.colors.textMuted, fontSize: theme.typography.sizes.xs, marginTop: theme.spacing.sm }}>
          {items.length >= MAX_ITEMS ? t('wheel_max_items_hint') : t('wheel_min_items_hint')}
        </Text>
      </Card>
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
  wheelArea: {
    alignItems: 'center',
    marginTop: 8,
  },
  resultSlot: {
    height: 32,
    justifyContent: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addButton: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
});
