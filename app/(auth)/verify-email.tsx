import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppHeader, Button, Card, Screen, SuitIcon } from '../../src/components';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import {
  logout,
  refreshVerification,
  resendVerification,
} from '../../src/services/authService';

export default function VerifyEmailScreen() {
  const { colors } = useAppTheme();
  const [message, setMessage] = useState('');
  const refresh = async () => {
    const verified = await refreshVerification();
    if (verified) router.replace('/(tabs)');
    else setMessage('Not verified yet. Open the email link, then try again.');
  };
  return (
    <Screen>
      <AppHeader
        title="Verify your email"
        subtitle="Verification unlocks rated games and the universal leaderboard."
      />
      <Card style={{ alignItems: 'center', gap: 16, paddingVertical: 28 }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 24,
            backgroundColor: `${colors.gold}12`,
            borderWidth: 1.5,
            borderColor: `${colors.gold}25`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SuitIcon suit="diamond" size={44} color={colors.gold} />
        </View>
        <Text
          style={{
            color: colors.secondary,
            textAlign: 'center',
            lineHeight: 21,
          }}
        >
          We sent a verification link to your email address. Casual games are
          still available while you wait.
        </Text>
        {message && <Text style={{ color: colors.warning }}>{message}</Text>}
        <View style={{ width: '100%', gap: 10 }}>
          <Button label="I've verified my email" onPress={refresh} />
          <Button
            label="Resend email"
            variant="secondary"
            onPress={async () => {
              await resendVerification();
              setMessage('Verification email sent.');
            }}
          />
          <Button label="Sign out" variant="ghost" onPress={logout} />
        </View>
      </Card>
    </Screen>
  );
}
