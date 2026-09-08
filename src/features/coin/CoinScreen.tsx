import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { CountSelector } from '../../components/CountSelector';
import { Coin, CoinFace } from './Coin';
import { useTheme } from '../../theme/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { useRandomAnimation } from '../../hooks/useRandomAnimation';
import { SoundManager } from '../../lib/SoundManager';
import { HapticManager } from '../../lib/HapticManager';
import { Analytics } from '../../lib/Analytics';

const FLIP_DURATION = 900;

function flipCoins(count: number): CoinFace[] {
  return Array.from({ length: count }, () => (Math.random() < 0.5 ? 'heads' : 'tails'));
}

export function CoinScreen() {
  const theme = useTheme();
  const { settings, loaded, setLastCoinCount, t } = useSettings();
  const [coinCount, setCoinCount] = useState(settings.lastCoinCount);
  const initialized = useRef(false);

  useEffect(() => {
    Analytics.logScreenView('Coin');
  }, []);

  useEffect(() => {
    if (loaded && !initialized.current) {
      initialized.current = true;
      setCoinCount(settings.lastCoinCount);
    }
  }, [loaded, settings.lastCoinCount]);

  const { phase, result, isAnimating, trigger, reset } = useRandomAnimation<CoinFace[]>({
    duration: FLIP_DURATION,
    generate: () => flipCoins(coinCount),
    onStart: () => {
      SoundManager.playSound('coin-flip');
      HapticManager.trigger('light');
    },
    onResult: () => {
      HapticManager.trigger('medium');
      Analytics.logEvent('coin_flip', { count: coinCount });
    },
  });

  function handleCountChange(count: number) {
    setCoinCount(count);
    setLastCoinCount(count);
    reset();
  }

  const faces: (CoinFace | null)[] = result ?? Array.from({ length: coinCount }, () => null);
  const headsLabel = t('coin_heads');
  const tailsLabel = t('coin_tails');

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

      <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.sizes.xxl }]}>{t('coin_title')}</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('coin_count_label')}</Text>
        <CountSelector value={coinCount} onChange={handleCountChange} disabled={isAnimating} />
      </Card>

      <View style={styles.coinArea}>
        <View style={styles.coinGrid}>
          {faces.map((face, index) => (
            <View key={index} style={{ margin: theme.spacing.sm }}>
              <Coin face={face} isAnimating={isAnimating} headsLabel={headsLabel} tailsLabel={tailsLabel} />
            </View>
          ))}
        </View>
      </View>

      <PrimaryButton
        title={isAnimating ? t('coin_flipping') : t('coin_flip_button')}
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
  coinArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
