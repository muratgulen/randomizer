import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { Card } from '../src/components/Card';
import { useTheme } from '../src/theme/ThemeContext';
import { useSettings } from '../src/context/SettingsContext';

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
    <Card onPress={onPress} disabled={disabled} style={{ marginBottom: theme.spacing.md }}>
      <View style={styles.menuItemRow}>
        <Image source={icon} style={styles.icon} resizeMode="contain" />
        <View style={styles.menuItemText}>
          <Text style={{ color: theme.colors.text, fontSize: theme.typography.sizes.lg, fontWeight: theme.typography.weights.semibold }}>
            {title}
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: theme.typography.sizes.sm, marginTop: 2 }}>{description}</Text>
        </View>
      </View>
    </Card>
  );
}

export default function MenuScreen() {
  const theme = useTheme();
  const { t } = useSettings();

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

      <View style={{ marginTop: theme.spacing.xl }}>
        <MenuItem icon={require('../assets/icons/dice.png')} title={t('menu_dice')} description={t('menu_dice_desc')} onPress={() => router.push('/dice')} />
        <MenuItem icon={require('../assets/icons/coin.png')} title={t('menu_coin')} description={t('menu_coin_desc')} onPress={() => router.push('/coin')} />
        <MenuItem icon={require('../assets/icons/wheel.png')} title={t('menu_wheel')} description={t('menu_soon')} disabled />
        <MenuItem icon={require('../assets/icons/globe.png')} title={t('menu_globe')} description={t('menu_soon')} disabled />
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
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: 40,
    height: 40,
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
  },
});
