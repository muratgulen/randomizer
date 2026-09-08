import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { CountSelector } from '../../components/CountSelector';
import { Die } from './Die';
import { useTheme } from '../../theme/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { useRandomAnimation } from '../../hooks/useRandomAnimation';
import { SoundManager } from '../../lib/SoundManager';
import { HapticManager } from '../../lib/HapticManager';
import { Analytics } from '../../lib/Analytics';

const ROLL_DURATION = 700;

function rollDice(count: number): number[] {
  return Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 6));
}

export function DiceScreen() {
  const theme = useTheme();
  const { settings, loaded, setLastDiceCount, t } = useSettings();
  const [diceCount, setDiceCount] = useState(settings.lastDiceCount);
  const initialized = useRef(false);

  useEffect(() => {
    Analytics.logScreenView('Dice');
  }, []);

  useEffect(() => {
    if (loaded && !initialized.current) {
      initialized.current = true;
      setDiceCount(settings.lastDiceCount);
    }
  }, [loaded, settings.lastDiceCount]);

  const { phase, result, isAnimating, trigger, reset } = useRandomAnimation<number[]>({
    duration: ROLL_DURATION,
    generate: () => rollDice(diceCount),
    onStart: () => {
      SoundManager.playSound('dice-roll');
      HapticManager.trigger('light');
    },
    onResult: () => {
      HapticManager.trigger('medium');
      Analytics.logEvent('dice_roll', { count: diceCount });
    },
  });

  function handleCountChange(count: number) {
    setDiceCount(count);
    setLastDiceCount(count);
    reset();
  }

  const total = result?.reduce((sum, v) => sum + v, 0) ?? 0;
  const values: (number | null)[] = result ?? Array.from({ length: diceCount }, () => null);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text
          onPress={() => router.back()}
          style={{ color: theme.colors.primary, fontSize: theme.typography.sizes.md, fontWeight: theme.typography.weights.semibold }}
        >
          {`< ${t('back')}`}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.sizes.xxl }]}>{t('dice_title')}</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('dice_count_label')}</Text>
        <CountSelector value={diceCount} onChange={handleCountChange} disabled={isAnimating} />
      </Card>

      <View style={styles.diceArea}>
        <View style={styles.diceGrid}>
          {values.map((value, index) => (
            <View key={index} style={{ margin: theme.spacing.sm }}>
              <Die value={value} isAnimating={isAnimating} />
            </View>
          ))}
        </View>

        {phase === 'result' && diceCount > 1 && (
          <Text style={{ color: theme.colors.textMuted, marginTop: theme.spacing.md, fontSize: theme.typography.sizes.md }}>
            {t('dice_total')}: {total}
          </Text>
        )}
      </View>

      <PrimaryButton
        title={isAnimating ? t('dice_rolling') : t('dice_roll_button')}
        onPress={trigger}
        disabled={isAnimating}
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
  diceArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
