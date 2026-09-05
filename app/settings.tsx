import React from 'react';
import { Linking, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { Card } from '../src/components/Card';
import { useTheme } from '../src/theme/ThemeContext';
import { useSettings } from '../src/context/SettingsContext';
import { Language, ThemeMode } from '../src/lib/storage';

const PRIVACY_POLICY_URL = 'https://muratgulen.github.io/randomizer/privacy-policy.html';

function SettingsRow({ label, right }: { label: string; right: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={{ color: theme.colors.text, fontSize: theme.typography.sizes.md }}>{label}</Text>
      {right}
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const { settings, setSoundEnabled, setHapticEnabled, setLanguage, setThemeMode, t } = useSettings();

  const languages: { key: Language; label: string }[] = [
    { key: 'tr', label: t('settings_language_tr') },
    { key: 'en', label: t('settings_language_en') },
  ];

  const themeModes: { key: ThemeMode; label: string }[] = [
    { key: 'system', label: t('settings_theme_system') },
    { key: 'light', label: t('settings_theme_light') },
    { key: 'dark', label: t('settings_theme_dark') },
  ];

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

      <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.sizes.xxl }]}>{t('settings_title')}</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <SettingsRow
          label={t('settings_sound')}
          right={
            <Switch
              value={settings.soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ true: theme.colors.primary }}
            />
          }
        />
        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
        <SettingsRow
          label={t('settings_haptic')}
          right={
            <Switch
              value={settings.hapticEnabled}
              onValueChange={setHapticEnabled}
              trackColor={{ true: theme.colors.primary }}
            />
          }
        />
      </Card>

      <Card style={{ marginTop: theme.spacing.md }}>
        <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('settings_theme')}</Text>
        <View style={styles.languageRow}>
          {themeModes.map(({ key, label }) => {
            const selected = settings.themeMode === key;
            return (
              <Pressable
                key={key}
                onPress={() => setThemeMode(key)}
                style={[
                  styles.languagePill,
                  {
                    backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                    marginRight: theme.spacing.sm,
                  },
                ]}
              >
                <Text style={{ color: selected ? theme.colors.primaryText : theme.colors.text, fontWeight: '600' }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={{ marginTop: theme.spacing.md }}>
        <Text style={{ color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>{t('settings_language')}</Text>
        <View style={styles.languageRow}>
          {languages.map(({ key, label }) => {
            const selected = settings.language === key;
            return (
              <Pressable
                key={key}
                onPress={() => setLanguage(key)}
                style={[
                  styles.languagePill,
                  {
                    backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                    marginRight: theme.spacing.sm,
                  },
                ]}
              >
                <Text style={{ color: selected ? theme.colors.primaryText : theme.colors.text, fontWeight: '600' }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={{ marginTop: theme.spacing.md }}>
        <SettingsRow
          label={t('settings_about')}
          right={
            <Text style={{ color: theme.colors.textMuted }}>
              {t('settings_version')} {Constants.expoConfig?.version ?? '1.0.0'}
            </Text>
          }
        />
        <Text style={{ color: theme.colors.textMuted, marginTop: theme.spacing.sm, lineHeight: 20 }}>
          {t('settings_about_text')}
        </Text>
        <Pressable onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} style={{ marginTop: theme.spacing.md }}>
          <Text style={{ color: theme.colors.primary, fontWeight: theme.typography.weights.semibold }}>
            {t('settings_privacy_policy')}
          </Text>
        </Pressable>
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
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  languageRow: {
    flexDirection: 'row',
  },
  languagePill: {
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
});
