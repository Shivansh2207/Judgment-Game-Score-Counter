import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppHeader, Badge, Card, EmptyState, SkeletonRow, SuitIcon } from '../../../src/components';
import { useAppTheme } from '../../../src/hooks/useAppTheme';
import type { GameRound } from '../../../src/models';
import { loadRounds } from '../../../src/services/gameService';

export default function HistoryScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { colors } = useAppTheme();
  const [rounds, setRounds] = useState<GameRound[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void loadRounds(gameId)
      .then(setRounds)
      .finally(() => setLoading(false));
  }, [gameId]);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}
    >
      <AppHeader title="Round History" subtitle="Authoritative committed rounds" back />
      {loading ? (
        <SkeletonRow />
      ) : rounds.length ? (
        rounds.map((round) => (
          <Card key={round.id} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: `${colors.gold}12`,
                  borderWidth: 1,
                  borderColor: `${colors.gold}20`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <SuitIcon suit={round.hukum} size={24} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.cream, fontWeight: '900' }}>Round {round.roundIndex + 1}</Text>
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {round.cardsPerPlayer} cards · judgments {round.totalJudgments}
                </Text>
              </View>
              <Badge label={round.status.toUpperCase()} tone={round.status === 'completed' ? 'success' : 'neutral'} />
            </View>
            {Object.values(round.entries).map((entry) => (
              <View key={entry.playerId} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.secondary }}>
                  {entry.judgment} judgment · {entry.result}
                </Text>
                <Text style={{ color: colors.gold, fontWeight: '900' }}>+{entry.pointsEarned}</Text>
              </View>
            ))}
          </Card>
        ))
      ) : (
        <EmptyState
          title="No committed rounds"
          message="Round history appears after the host successfully commits a round."
        />
      )}
    </ScrollView>
  );
}
