import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import type { JudgmentGame } from '../models';
import { useAppTheme } from '../hooks/useAppTheme';
import { fonts, letterSpacing } from '../theme';
import { Badge, Button, Card, GameModeBadge } from '.';
import { deleteLocalGame, isLocalGameId } from '../services/localGameStore';

export function GameListCard({ game }: { game: JudgmentGame }) {
  const { colors } = useAppTheme();
  const incomplete =
    isLocalGameId(game.id) && ['lobby', 'active'].includes(game.status);
  const round =
    game.status === 'active'
      ? `Round ${game.currentRoundIndex + 1} of ${game.totalRounds}`
      : game.phase.replaceAll('_', ' ');

  const remove = () =>
    Alert.alert(
      'Delete incomplete game?',
      'This removes the scorecard and saved rounds from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete game',
          style: 'destructive',
          onPress: () => void deleteLocalGame(game.id),
        },
      ],
    );

  return (
    <Card style={{ gap: 14, overflow: 'hidden' }}>
      {/* Gold accent left bar */}
      <View
        style={[
          styles.accentBar,
          {
            backgroundColor: incomplete ? colors.gold : colors.primary,
          },
        ]}
      />
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          alignItems: 'flex-start',
          paddingLeft: 6,
        }}
      >
        <View style={{ flex: 1, gap: 5 }}>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.extraBold,
              fontSize: 18,
              letterSpacing: letterSpacing.tight,
            }}
          >
            {game.name}
          </Text>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
              fontSize: 12,
            }}
          >
            {game.playerCount} players · {game.startingCards} → 1 cards
          </Text>
        </View>
        <GameModeBadge mode={game.mode} />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 9,
          paddingLeft: 6,
        }}
      >
        <View
          style={[
            styles.statusIcon,
            {
              backgroundColor: incomplete
                ? `${colors.gold}15`
                : `${colors.primary}15`,
            },
          ]}
        >
          <Ionicons
            name={incomplete ? 'play' : 'checkmark'}
            size={15}
            color={incomplete ? colors.gold : colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.bold,
              fontSize: 13,
              textTransform: 'capitalize',
            }}
          >
            {round}
          </Text>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
              fontSize: 11,
              marginTop: 1,
            }}
          >
            {incomplete ? 'Saved on this device' : 'Finished scorecard'}
          </Text>
        </View>
        {incomplete && (
          <Badge label="IN PROGRESS" tone="gold" />
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 6 }}>
        <Button
          label={incomplete ? 'Resume' : 'View'}
          variant="secondary"
          icon={incomplete ? 'play-outline' : 'eye-outline'}
          onPress={() => router.push(`/game/${game.id}`)}
          style={{ flex: 1 }}
        />
        {incomplete && (
          <Button
            label="Delete"
            variant="danger"
            icon="trash-outline"
            onPress={remove}
            style={{ flex: 1 }}
          />
        )}
      </View>
    </Card>
  );
}

const styles = {
  accentBar: {
    position: 'absolute' as const,
    width: 3,
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 0,
  },
  statusIcon: {
    width: 31,
    height: 31,
    borderRadius: 11,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
};
