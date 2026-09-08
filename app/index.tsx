import React, { useEffect } from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { Card } from '../src/components/Card';
import { useTheme } from '../src/theme/ThemeContext';
import { useSettings } from '../src/context/SettingsContext';
import { Analytics } from '../src/lib/Analytics';

interface MenuItemProps {
  icon: ImageSourcePropType;
  title: string;
  description: string;
  disabled?: boolean;
  onPress?: () => void;
}

function MenuItem({ icon, title, description, disabled, onPress }: MenuItemProps) {
  const theme = useTheme();

  return (
    <View style={[styles.gridItem, { marginBottom: theme.spacing.md }]}>
      <Card onPress={onPress} disabled={disabled} style={[styles.gridCard, { padding: theme.spacing.md }]}>
        <Image source={icon} style={styles.gridIcon} resizeMode="contain" />
        <Text
          style={{ color: theme.colors.text, fontSize: theme.typography.sizes.md, fontWeight: theme.typography.weights.semibold, textAlign: 'center' }}
        >
          {title}
        </Text>
        <Text
          style={{ color: theme.colors.textMuted, fontSize: theme.typography.sizes.xs, textAlign: 'center', marginTop: 4 }}
          numberOfLines={2}
        >
          {description}
        </Text>
      </Card>
    </View>
  );
}

function selectMode(mode: string, path: '/dice' | '/coin' | '/wheel' | '/globe') {
  Analytics.logEvent('mode_selected', { mode });
  router.push(path);
}

export default function MenuScreen() {
  const theme = useTheme();
  const { t } = useSettings();

  useEffect(() => {
    Analytics.logScreenView('Home');
  }, []);

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View>
          <Text style={{ color: theme.colors.text, fontSize: theme.typography.sizes.xxl, fontWeight: '700' }}>{t('menu_title')}</Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: theme.typography.sizes.md, marginTop: 4 }}>{t('menu_subtitle')}</Text>
        </View>
        <Pressable onPress={() => router.push('/settings')} hitSlop={12}>
          <Text style={{ fontSize: 26 }}>⚙️</Text>
        </Pressable>
      </View>

      <View style={[styles.grid, { marginTop: theme.spacing.xl }]}>
        <MenuItem icon={require('../assets/icons/dice.png')} title={t('menu_dice')} description={t('menu_dice_desc')} onPress={() => selectMode('dice', '/dice')} />
        <MenuItem icon={require('../assets/icons/coin.png')} title={t('menu_coin')} description={t('menu_coin_desc')} onPress={() => selectMode('coin', '/coin')} />
        <MenuItem icon={require('../assets/icons/wheel.png')} title={t('menu_wheel')} description={t('menu_wheel_desc')} onPress={() => selectMode('wheel', '/wheel')} />
        <MenuItem icon={require('../assets/icons/globe.png')} title={t('menu_globe')} description={t('menu_globe_desc')} onPress={() => selectMode('globe', '/globe')} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
  },
  gridCard: {
    alignItems: 'center',
    minHeight: 132,
    justifyContent: 'center',
  },
  gridIcon: {
    width: 36,
    height: 36,
    marginBottom: 8,
  },
});
