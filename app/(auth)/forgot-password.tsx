import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppHeader, Button, Card, Screen } from '../../src/components';
import { FormField } from '../../src/components/Form';
import { sendReset } from '../../src/services/authService';
import { isValidEmail } from '../../src/validation';
import { useAppTheme } from '../../src/hooks/useAppTheme';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async () => {
    if (!isValidEmail(email)) return;
    setLoading(true);
    try {
      await sendReset(email).catch(() => undefined);
      setSent(true);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen>
      <AppHeader
        title="Reset password"
        eyebrow="ACCOUNT HELP"
        subtitle="We'll send instructions if an account matches that email."
        back
      />
      <Card>
        <View style={{ gap: 16 }}>
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Button
            label="Send reset email"
            loading={loading}
            disabled={!isValidEmail(email)}
            onPress={submit}
          />
          {sent && (
            <Text style={{ color: colors.success, lineHeight: 21 }}>
              Check your inbox and spam folder. For privacy, we show the same
              message for every email.
            </Text>
          )}
        </View>
      </Card>
    </Screen>
  );
}
