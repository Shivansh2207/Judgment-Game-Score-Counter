import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppHeader, Button, Card, Screen } from '../../src/components';
import { FormField } from '../../src/components/Form';
import { registerAccount } from '../../src/services/authService';
import {
  friendlyError,
  normalizeUsername,
  validateSignUp,
} from '../../src/validation';
import { useAppTheme } from '../../src/hooks/useAppTheme';

export default function SignUpScreen() {
  const { colors } = useAppTheme();
  const [form, setForm] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const update =
    (key: keyof typeof form) => (value: string) =>
      setForm((current) => ({
        ...current,
        [key]: key === 'username' ? normalizeUsername(value) : value,
      }));
  const submit = async () => {
    const validation = validateSignUp(form);
    if (validation) return setError(validation);
    setLoading(true);
    setError('');
    try {
      await registerAccount(form);
      // Email confirmation is intentionally disabled for this local-first
      // experience. Go straight to the signed-in app after Auth succeeds.
      router.replace('/(tabs)');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen>
      <AppHeader
        title="Create your account"
        eyebrow="SET UP YOUR TABLE"
        subtitle="Your games, drafts, and rating stay separate and secure."
        back
      />
      <Card style={{ gap: 16 }}>
        <FormField
          label="Full display name"
          value={form.displayName}
          onChangeText={update('displayName')}
          maxLength={30}
          autoComplete="name"
        />
        <FormField
          label="Username"
          value={form.username}
          onChangeText={update('username')}
          autoCapitalize="none"
          maxLength={20}
          placeholder="shivansh_7"
        />
        <FormField
          label="Email"
          value={form.email}
          onChangeText={update('email')}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <FormField
          label="Password"
          value={form.password}
          onChangeText={update('password')}
          secureTextEntry
          autoComplete="new-password"
        />
        <FormField
          label="Confirm password"
          value={form.confirmPassword}
          onChangeText={update('confirmPassword')}
          secureTextEntry
          onSubmitEditing={submit}
        />
        {error && (
          <Text
            style={{
              color: colors.error,
              fontFamily: 'PlusJakartaSans_500Medium',
            }}
          >
            {error}
          </Text>
        )}
        <Button
          label="Create account"
          loading={loading}
          onPress={submit}
        />
        <Text
          style={{
            color: colors.secondary,
            fontSize: 12,
            lineHeight: 18,
            textAlign: 'center',
          }}
        >
          By continuing, you agree to play fairly and keep physical-game
          results accurate.
        </Text>
      </Card>
    </Screen>
  );
}
