import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { AppHeader, Badge, Button, Card, PlayerAvatar, SkeletonRow } from '../../../src/components';
import { rankWithTies } from '../../../src/domain/ranking';
import { useAppTheme } from '../../../src/hooks/useAppTheme';
import { useGame } from '../../../src/hooks/useGame';
import { fonts, letterSpacing } from '../../../src/theme';

export default function ScoreboardScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { colors } = useAppTheme();
  const { game, players, loading } = useGame(gameId);
  const ranked = rankWithTies(players, (player) => player.score);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}
    >
      <AppHeader title={game?.name ?? 'Scoreboard'} subtitle="Live standings · ties share a rank" back />
      {loading ? (
        <SkeletonRow />
      ) : (
        ranked.map(({ item, rank, score }) => (
          <Card
            key={item.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              ...(rank === 1 && { borderColor: `${colors.gold}40`, backgroundColor: `${colors.gold}08` }),
            }}
          >
            <Text
              style={{
                color: rank === 1 ? colors.gold : colors.secondary,
                fontWeight: '900',
                width: 32,
                fontSize: 16,
                letterSpacing: letterSpacing.wide,
              }}
            >
              #{rank}
            </Text>
            <PlayerAvatar name={item.displayName} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.cream, fontWeight: '900' }}>{item.displayName}</Text>
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                {item.exactJudgments} exact · {item.bustedRounds} busted · {item.successfulZeroJudgments} zero wins
              </Text>
            </View>
            <Text style={{ color: colors.gold, fontSize: 26, fontWeight: '900' }}>{score}</Text>
          </Card>
        ))
      )}
      <Button label="Round history" variant="secondary" onPress={() => router.push(`/game/${gameId}/history`)} />
    </ScrollView>
  );
}
