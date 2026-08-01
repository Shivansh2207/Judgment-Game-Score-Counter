import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { AppHeader, Button, Card, SectionTitle } from '../../../src/components';
import { FormField } from '../../../src/components/Form';
import { rankWithTies } from '../../../src/domain/ranking';
import { useAppTheme } from '../../../src/hooks/useAppTheme';
import { useGame } from '../../../src/hooks/useGame';
import { submitConfirmation } from '../../../src/services/gameService';
import { friendlyError } from '../../../src/validation';

export default function ConfirmationScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { colors } = useAppTheme();
  const { players } = useGame(gameId);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const send = async (decision: 'confirmed' | 'disputed') => {
    if (decision === 'disputed' && reason.trim().length < 5)
      return Alert.alert('Add a reason', 'Explain what should be reviewed.');
    setLoading(true);
    try {
      await submitConfirmation(gameId, decision, reason.trim() || undefined);
      router.replace(`/game/${gameId}`);
    } catch (error) {
      Alert.alert('Could not submit', friendlyError(error));
    } finally {
      setLoading(false);
    }
  };
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' }}
    >
      <AppHeader title="Confirm Final Result" subtitle="Confirm only if the physical table result below is accurate." back />
      <SectionTitle>Final standings</SectionTitle>
      {rankWithTies(players, (player) => player.score).map(({ item, rank }) => (
        <Card
          key={item.id}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            ...(rank === 1 && { borderColor: `${colors.gold}40`, backgroundColor: `${colors.gold}08` }),
          }}
        >
          <Text style={{ color: rank === 1 ? colors.gold : colors.cream, fontWeight: '900' }}>
            #{rank} · {item.displayName}
          </Text>
          <Text style={{ color: colors.gold, fontWeight: '900' }}>{item.score}</Text>
        </Card>
      ))}
      <Card style={{ gap: 14 }}>
        <FormField label="Dispute reason (required only for dispute)" value={reason} onChangeText={setReason} multiline maxLength={500} />
        <Button label="Confirm result" loading={loading} onPress={() => send('confirmed')} />
        <Button label="Dispute result" variant="danger" loading={loading} onPress={() => send('disputed')} />
        <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18 }}>
          A dispute blocks universal rating processing. The game remains in the audit history.
        </Text>
      </Card>
    </ScrollView>
  );
}
