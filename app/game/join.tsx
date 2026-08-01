import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AppHeader, Button, Card, Screen, SuitRow } from '../../src/components';
import { FormField } from '../../src/components/Form';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { joinGame } from '../../src/services/gameService';
import { friendlyError } from '../../src/validation';

export default function JoinGameScreen() {
  const { colors } = useAppTheme();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await joinGame(code);
      router.replace(`/game/${result.gameId}`);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen>
      <AppHeader
        title="Join Game"
        subtitle="Enter the private code shared by the host."
        back
      />
      <Card style={{ gap: 18, alignItems: 'center', paddingVertical: 28 }}>
        <SuitRow />
        <View style={{ width: '100%', gap: 16 }}>
          <FormField
            label="GAME CODE"
            value={code}
            onChangeText={(value) =>
              setCode(
                value
                  .toUpperCase()
                  .replace(/[^A-HJ-KM-NP-Z2-9]/g, '')
                  .slice(0, 8),
              )
            }
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="J7K4QP"
            maxLength={8}
          />
          {error && <Text style={{ color: colors.error }}>{error}</Text>}
          <Button
            label="Join table"
            loading={loading}
            disabled={code.length < 6}
            onPress={submit}
          />
          <Text
            style={{
              color: colors.secondary,
              fontSize: 12,
              textAlign: 'center',
            }}
          >
            Codes are exact and private. The app never lists other games.
          </Text>
        </View>
      </Card>
    </Screen>
  );
}
