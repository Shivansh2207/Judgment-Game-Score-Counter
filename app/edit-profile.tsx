import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { AppHeader, Button, Card, PlayerAvatar, Screen } from '../src/components';
import { FormField } from '../src/components/Form';
import { callFunction } from '../src/firebase/calls';
import { useAppTheme } from '../src/hooks/useAppTheme';
import { useAuthStore } from '../src/stores/authStore';
import { friendlyError } from '../src/validation';

const presets = ['violet', 'teal', 'coral', 'navy'];

export default function EditProfileScreen() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((state) => state.profile);
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [avatarValue, setAvatarValue] = useState(profile?.avatarValue ?? profile?.displayName ?? 'Player');
  const [avatarType, setAvatarType] = useState<'initials' | 'preset'>(profile?.avatarType === 'preset' ? 'preset' : 'initials');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) setDisplayName(profile.displayName);
  }, [profile]);

  const save = async () => {
    if (displayName.trim().length < 2 || displayName.trim().length > 30)
      return Alert.alert('Check display name', 'Use 2–30 characters.');
    setLoading(true);
    try {
      await callFunction('updatePublicProfile', {
        displayName: displayName.trim(),
        avatarType,
        avatarValue: avatarType === 'initials' ? displayName.trim() : avatarValue,
      });
      router.back();
    } catch (error) {
      Alert.alert('Could not save', friendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Edit Profile"
        subtitle="Changes update your sanitized public identity, never competitive stats."
        back
      />
      <Card style={{ alignItems: 'center', gap: 16, paddingVertical: 24 }}>
        <PlayerAvatar name={displayName || 'Player'} size={84} />
        <View style={{ width: '100%', gap: 14 }}>
          <FormField label="Display name" value={displayName} onChangeText={setDisplayName} maxLength={30} />
          <Text style={{ color: colors.secondary, alignSelf: 'flex-start' }}>
            Username @{profile?.username} cannot be changed here.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {presets.map((preset) => (
              <Button
                key={preset}
                label={preset}
                variant={avatarType === 'preset' && avatarValue === preset ? 'primary' : 'secondary'}
                onPress={() => {
                  setAvatarType('preset');
                  setAvatarValue(preset);
                }}
              />
            ))}
          </View>
          <Button
            label="Use initials"
            variant={avatarType === 'initials' ? 'primary' : 'secondary'}
            onPress={() => setAvatarType('initials')}
          />
          <Button label="Save profile" loading={loading} onPress={save} />
        </View>
      </Card>
    </Screen>
  );
}
