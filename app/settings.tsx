import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { AppHeader, Button, Card, SectionTitle } from '../src/components';
import { callFunction } from '../src/firebase/calls';
import { useAppTheme } from '../src/hooks/useAppTheme';
import { logout } from '../src/services/authService';
import { useThemeStore } from '../src/stores/themeStore';
import { themeOptions } from '../src/theme';
import { fonts, letterSpacing } from '../src/theme';

export default function SettingsScreen() {
  const { colors } = useAppTheme();
  const settings = useThemeStore();
  const remove = () =>
    Alert.alert(
      'Delete account?',
      'This permanently removes sign-in access and hides your public profile. Authoritative rated-game audit records are retained.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: async () => {
            await callFunction('deleteUserAccountData', {});
            router.replace('/(auth)/welcome');
          },
        },
      ],
    );
  const toggles = [
    { key: 'haptics', label: 'Haptic feedback' },
    { key: 'sounds', label: 'Sound effects' },
    { key: 'confirmRound', label: 'Confirm before completing round' },
    { key: 'reduceMotion', label: 'Reduce animations' },
  ] as const;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        gap: 18,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <AppHeader title="Settings" subtitle="Appearance, feedback, privacy, and account controls." back />

      {/* Theme */}
      <SectionTitle>Theme</SectionTitle>
      <Card style={{ gap: 8 }}>
        {themeOptions.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => settings.setPreference(option.value)}
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 12,
              paddingHorizontal: 4,
            }}
          >
            <Text
              style={{
                color: colors.cream,
                fontWeight: '800',
                fontFamily: fonts.bold,
              }}
            >
              {option.label}
            </Text>
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 2,
                borderColor:
                  settings.preference === option.value ? colors.gold : colors.border,
                backgroundColor:
                  settings.preference === option.value ? colors.gold : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {settings.preference === option.value && (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#0F0B1A',
                  }}
                />
              )}
            </View>
          </Pressable>
        ))}
      </Card>

      {/* Game Experience */}
      <SectionTitle>Game experience</SectionTitle>
      <Card>
        {toggles.map((item, index) => (
          <View
            key={item.key}
            style={{
              minHeight: 56,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottomWidth: index === toggles.length - 1 ? 0 : 1,
              borderBottomColor: colors.border,
            }}
          >
            <Text style={{ color: colors.cream, flex: 1, fontWeight: '700' }}>{item.label}</Text>
            <Switch
              value={settings[item.key]}
              onValueChange={() => settings.toggle(item.key)}
              trackColor={{ true: colors.gold, false: colors.border }}
              thumbColor={settings[item.key] ? '#F5F0FF' : colors.secondary}
            />
          </View>
        ))}
      </Card>

      {/* Privacy & Account */}
      <SectionTitle>Privacy & account</SectionTitle>
      <Card style={{ gap: 14 }}>
        <Text style={{ color: colors.secondary, lineHeight: 20 }}>
          Only sanitized names, usernames, avatars, and competitive statistics are public to signed-in users. Email and private settings are never placed on leaderboard documents.
        </Text>
        <Button label="Sign out" variant="secondary" onPress={logout} />
        <Button label="Delete account" variant="danger" onPress={remove} />
      </Card>

      <Text style={{ color: colors.secondary, textAlign: 'center', fontSize: 11, letterSpacing: letterSpacing.wide }}>
        JUDGMENT SCOREKEEPER v{Constants.expoConfig?.version ?? '1.0.0'}
      </Text>
    </ScrollView>
  );
}
