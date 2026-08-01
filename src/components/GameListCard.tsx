import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import type { JudgmentGame } from '../models';
import { useAppTheme } from '../hooks/useAppTheme';
import { fonts } from '../theme';
import { Badge, Button, Card, GameModeBadge } from '.';
import { deleteLocalGame, isLocalGameId } from '../services/localGameStore';

export function GameListCard({ game }: { game: JudgmentGame }) {
  const { colors } = useAppTheme();
  const incomplete = isLocalGameId(game.id) && ['lobby', 'active'].includes(game.status);
  const round = game.status === 'active' ? `Round ${game.currentRoundIndex + 1} of ${game.totalRounds}` : game.phase.replaceAll('_', ' ');
  const remove = () => Alert.alert('Delete incomplete game?', 'This removes the scorecard and saved rounds from this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete game', style: 'destructive', onPress: () => void deleteLocalGame(game.id) }]);
  return <Card style={{ gap: 14, overflow: 'hidden' }}>
    <View style={{ position: 'absolute', width: 8, top: 0, bottom: 0, left: 0, backgroundColor: incomplete ? colors.accent : colors.primary }} />
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingLeft: 4 }}><View style={{ flex: 1, gap: 5 }}><Text style={{ color: colors.text, fontFamily: fonts.extraBold, fontSize: 18 }}>{game.name}</Text><Text style={{ color: colors.secondary, fontFamily: fonts.medium, fontSize: 12 }}>{game.playerCount} players · {game.startingCards} → 1 cards</Text></View><GameModeBadge mode={game.mode} /></View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 4 }}><View style={{ width: 31, height: 31, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: incomplete ? `${colors.accent}19` : colors.primarySoft }}><Ionicons name={incomplete ? 'play' : 'checkmark'} size={15} color={incomplete ? colors.accent : colors.primary} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 13, textTransform: 'capitalize' }}>{round}</Text><Text style={{ color: colors.secondary, fontFamily: fonts.medium, fontSize: 11, marginTop: 1 }}>{incomplete ? 'Saved on this device' : 'Finished scorecard'}</Text></View>{incomplete && <Badge label="IN PROGRESS" tone="warning" />}</View>
    <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 4 }}><Button label={incomplete ? 'Resume' : 'View'} variant="secondary" icon={incomplete ? 'play-outline' : 'eye-outline'} onPress={() => router.push(`/game/${game.id}`)} style={{ flex: 1 }} />{incomplete && <Button label="Delete" variant="danger" icon="trash-outline" onPress={remove} style={{ flex: 1 }} />}</View>
  </Card>;
}
