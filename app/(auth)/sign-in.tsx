import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppHeader, Button, Card, Screen } from '../../src/components';
import { FormField } from '../../src/components/Form';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { login } from '../../src/services/authService';
import { friendlyError } from '../../src/validation';

export default function SignInScreen() {
  const { colors } = useAppTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      await login(email, password);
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
        title="Welcome back"
        eyebrow="PRIVATE SCORECARDS"
        subtitle="Sign in to your private games and score history."
        back
      />
      <Card style={{ gap: 18 }}>
        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          onSubmitEditing={submit}
        />
        {error && (
          <Text style={{ color: colors.error, fontFamily: 'PlusJakartaSans_500Medium' }}>
            {error}
          </Text>
        )}
        <Button
          label="Sign in"
          loading={loading}
          disabled={!email || !password}
          onPress={submit}
        />
        <Pressable onPress={() => router.push('/(auth)/forgot-password')}>
          <Text
            style={{
              color: colors.gold,
              fontWeight: '800',
              textAlign: 'center',
            }}
          >
            Forgot password?
          </Text>
        </Pressable>
      </Card>
    </Screen>
  );
}
