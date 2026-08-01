import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ErrorState,
  GameModeBadge,
  OfflineDraftBanner,
  PlayerAvatar,
  SectionTitle,
  SkeletonRow,
  SuitIcon,
} from '../../../src/components';
import {
  cardsForRound,
  forbiddenJudgment,
  hukumForRound,
  orderedFromStarter,
} from '../../../src/domain/gameRules';
import { scoreJudgment } from '../../../src/domain/scoring';
import { useAppTheme } from '../../../src/hooks/useAppTheme';
import { useGame } from '../../../src/hooks/useGame';
import type { GamePlayer } from '../../../src/models';
import { commitRound, startGame } from '../../../src/services/gameService';
import { deleteLocalGame, isLocalGameId } from '../../../src/services/localGameStore';
import { useAuthStore } from '../../../src/stores/authStore';
import { useGameDraftStore } from '../../../src/stores/gameDraftStore';
import { useNetworkStore } from '../../../src/stores/networkStore';
import { friendlyError } from '../../../src/validation';
import { fonts, letterSpacing } from '../../../src/theme';

type LoadedGame = NonNullable<ReturnType<typeof useGame>['game']>;

export default function GameScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { colors } = useAppTheme();
  const { game, players, loading } = useGame(gameId);
  if (loading)
    return (
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 16, gap: 12 }}
      >
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </ScrollView>
    );
  if (!game)
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
        <ErrorState message="This game is unavailable or you are not a member." />
      </View>
    );
  return game.status === 'lobby' ? (
    <Lobby gameId={gameId} game={game} players={players} />
  ) : (
    <ActiveGame gameId={gameId} game={game} players={players} />
  );
}

function Lobby({ gameId, game, players }: { gameId: string; game: LoadedGame; players: GamePlayer[] }) {
  const { colors } = useAppTheme();
  const uid = useAuthStore((state) => state.user?.uid);
  const isHost = game.hostUid === uid;
  const [ace, setAce] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const missing = players.filter((player) => player.type === 'registered' && !player.joined);
  const ready = game.mode === 'casual' || (game.ratedEligible && missing.length === 0);
  const launch = async () => {
    if (!ace) return;
    setLoading(true);
    try {
      await startGame(gameId, ace, game.version);
    } catch (error) {
      Alert.alert('Could not start', friendlyError(error));
    } finally {
      setLoading(false);
    }
  };
  const invitation = `Join my Judgment game!\n\nGame code: ${game.joinCode}\nOpen Judgment Scorekeeper and choose "Join Game."`;
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 56,
        gap: 15,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <AppHeader
        title={game.name}
        subtitle="Private game lobby"
        back
        right={<GameModeBadge mode={game.mode} />}
      />
      {/* Game Code Card */}
      <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 24, backgroundColor: colors.primarySoft, borderColor: `${colors.gold}25` }}>
        <Text style={{ color: colors.gold, fontWeight: '800', letterSpacing: letterSpacing.ultraWide, fontSize: 11 }}>
          GAME CODE
        </Text>
        <Text selectable style={{ color: colors.cream, fontSize: 40, letterSpacing: 8, fontWeight: '900' }}>
          {game.joinCode}
        </Text>
        <View style={{ flexDirection: 'row', gap: 9 }}>
          <Button label="Copy" variant="secondary" icon="copy-outline" onPress={() => void Clipboard.setStringAsync(game.joinCode ?? '')} />
          <Button label="Share" variant="secondary" icon="share-outline" onPress={() => void Share.share({ message: invitation })} />
        </View>
      </Card>
      <SectionTitle>Players</SectionTitle>
      {players.map((player, index) => (
        <Card key={player.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
          <Badge label={`${index + 1}`} tone="gold" />
          <PlayerAvatar name={player.displayName} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.cream, fontWeight: '900' }}>{player.displayName}</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>{player.type === 'guest' ? 'Guest player' : `@${player.usernameSnapshot}`}</Text>
          </View>
          <Badge label={player.type === 'guest' || player.joined ? 'READY' : 'MISSING'} tone={player.type === 'guest' || player.joined ? 'success' : 'warning'} />
        </Card>
      ))}
      {game.mode === 'rated' && !ready && (
        <Card style={{ borderColor: colors.warning }}>
          <Text style={{ color: colors.warning, fontWeight: '900' }}>Rated game not ready</Text>
          <Text style={{ color: colors.secondary, marginTop: 5 }}>Waiting for {missing.map((item) => item.displayName).join(', ') || game.ratedEligibilityIssues.join(', ')}.</Text>
        </Card>
      )}
      {isHost && ready && (
        <>
          <SectionTitle>Who has the Ace of Spades?</SectionTitle>
          <Card style={{ gap: 14 }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: 88, height: 88, borderRadius: 24, backgroundColor: `${colors.gold}12`, borderWidth: 1.5, borderColor: `${colors.gold}25`, alignItems: 'center', justifyContent: 'center' }}>
                <SuitIcon suit="spade" size={48} color={colors.gold} />
              </View>
            </View>
            <Text style={{ color: colors.secondary, textAlign: 'center' }}>Select once. This player starts the first judgment order.</Text>
            {players.map((player) => (
              <Pressable
                key={player.id}
                onPress={() => setAce(player.id)}
                style={{
                  padding: 13,
                  borderRadius: 14,
                  borderWidth: 2,
                  borderColor: ace === player.id ? colors.gold : colors.border,
                  backgroundColor: ace === player.id ? `${colors.gold}10` : colors.surface,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <PlayerAvatar name={player.displayName} size={38} />
                <Text style={{ color: colors.cream, fontWeight: '900', flex: 1 }}>{player.displayName}</Text>
                {ace === player.id && <Ionicons name="checkmark-circle" size={22} color={colors.gold} />}
              </Pressable>
            ))}
            <Button label="Start Game" loading={loading} disabled={!ace} onPress={launch} />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function ActiveGame({ gameId, game, players }: { gameId: string; game: LoadedGame; players: GamePlayer[] }) {
  const { colors } = useAppTheme();
  const uid = useAuthStore((state) => state.user?.uid);
  const localGame = isLocalGameId(gameId);
  const isHost = localGame || game.hostUid === uid;
  const online = useNetworkStore((state) => state.online);
  const cloudOffline = !online && !localGame;
  const draft = useGameDraftStore();
  const [stage, setStage] = useState<'judgments' | 'results'>('judgments');
  const [activePosition, setActivePosition] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const cards = cardsForRound(game.startingCards, Math.min(game.currentRoundIndex, game.startingCards - 1));
  const hukum = hukumForRound(Math.min(game.currentRoundIndex, game.startingCards - 1));
  const starterIndex = Math.max(0, game.seatOrder.indexOf(game.currentStarterPlayerId ?? game.firstStarterPlayerId ?? game.seatOrder[0]!));
  const order = orderedFromStarter(game.seatOrder, starterIndex);
  const byId = Object.fromEntries(players.map((player) => [player.id, player]));

  useEffect(() => {
    if (draft.gameId !== gameId || draft.gameVersion !== game.version) {
      draft.begin(gameId, game.version, 'judgment_entry');
      setStage('judgments');
      setActivePosition(0);
    }
  }, [gameId, game.version]);
  useEffect(() => {
    if (cloudOffline || !draft.queued || !draft.operationId || draft.gameId !== gameId || draft.gameVersion !== game.version || Object.keys(draft.results).length !== players.length) return;
    setSubmitting(true);
    void commitRound({ gameId, operationId: draft.operationId, expectedGameVersion: game.version, roundIndex: game.currentRoundIndex, judgments: draft.judgments, results: draft.results })
      .then(() => { draft.clear(); setStage('judgments'); setActivePosition(0); })
      .catch((retryError) => setError(friendlyError(retryError)))
      .finally(() => setSubmitting(false));
  }, [cloudOffline, draft.queued, draft.operationId, draft.gameVersion, game.version, game.currentRoundIndex, gameId, players.length]);
  if (['awaiting_confirmation', 'confirmed', 'completed_casual', 'disputed'].includes(game.status) || game.phase === 'confirmation' || game.phase === 'complete')
    return <FinalState gameId={gameId} game={game} players={players} />;

  const activeId = order[activePosition]!;
  const previous = order.slice(0, activePosition).map((id) => draft.judgments[id]).filter((value): value is number => value !== undefined);
  const forbidden = activePosition === order.length - 1 ? forbiddenJudgment(cards, previous) : null;
  const allJudged = order.every((id) => Number.isInteger(draft.judgments[id]));
  const allResults = order.every((id) => draft.results[id]);
  const total = order.reduce((sum, id) => sum + (draft.judgments[id] ?? 0), 0);
  const selectJudgment = (value: number) => {
    if (value === forbidden) return;
    draft.setJudgment(activeId, value);
    if (activePosition < order.length - 1) setActivePosition((position) => position + 1);
  };
  const submit = async () => {
    const operationId = draft.operationId ?? Crypto.randomUUID();
    if (cloudOffline) {
      draft.queue(operationId);
      setError('Saved as an offline draft. Reconnect before committing this round.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await commitRound({ gameId, operationId, expectedGameVersion: game.version, roundIndex: game.currentRoundIndex, judgments: draft.judgments, results: draft.results });
      draft.clear();
      setStage('judgments');
      setActivePosition(0);
    } catch (commitError) {
      setError(friendlyError(commitError));
    } finally {
      setSubmitting(false);
    }
  };
  const deleteGame = () =>
    Alert.alert('Delete incomplete game?', 'This removes the scorecard and any saved rounds from this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void deleteLocalGame(gameId).then(() => router.back()); } },
    ]);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 64, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' }}
    >
      <AppHeader title={game.name} subtitle={`Round ${game.currentRoundIndex + 1} of ${game.totalRounds}`} back right={<GameModeBadge mode={game.mode} />} />
      {cloudOffline && <OfflineDraftBanner />}

      {/* Responsive round summary */}
      <Card style={{ gap: 16, paddingVertical: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.gold, fontFamily: fonts.bold, fontSize: 10, letterSpacing: letterSpacing.ultraWide }}>CARDS THIS ROUND</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 5 }}>
              <Text style={{ color: colors.cream, fontFamily: fonts.extraBold, fontSize: 42, lineHeight: 46 }}>{cards}</Text>
              <Text style={{ color: colors.secondary, fontFamily: fonts.medium, fontSize: 12 }}>cards per player</Text>
            </View>
          </View>
          <View style={{ alignItems: 'center', minWidth: 82 }}>
            <View style={{ width: 62, height: 62, borderRadius: 20, backgroundColor: `${colors.gold}12`, borderWidth: 1.5, borderColor: `${colors.gold}45`, alignItems: 'center', justifyContent: 'center' }}>
              <SuitIcon suit={hukum} size={34} color={colors.gold} />
            </View>
            <Text style={{ color: colors.secondary, fontFamily: fonts.medium, fontSize: 11, textTransform: 'capitalize', marginTop: 6 }}>{hukum} hukum</Text>
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.secondary, fontFamily: fonts.bold, fontSize: 10, letterSpacing: letterSpacing.wide }}>JUDGMENTS CALLED</Text>
            <View style={{ height: 6, borderRadius: 99, backgroundColor: colors.elevated, marginTop: 8, overflow: 'hidden' }}>
              <View style={{ width: `${Math.min(100, cards ? (total / cards) * 100 : 0)}%`, height: '100%', backgroundColor: total === cards ? colors.error : colors.gold, borderRadius: 99 }} />
            </View>
          </View>
          <Text style={{ color: total === cards ? colors.error : colors.cream, fontFamily: fonts.extraBold, fontSize: 24 }}>{total}<Text style={{ color: colors.secondary, fontSize: 14 }}> / {cards}</Text></Text>
        </View>
      </Card>

      {!isHost ? (
        <>
          <Card>
            <Text style={{ color: colors.cream, fontWeight: '900', textAlign: 'center' }}>Live table view</Text>
            <Text style={{ color: colors.secondary, textAlign: 'center', marginTop: 6 }}>Only the host can enter judgments and results.</Text>
          </Card>
          <Button label="Open scoreboard" onPress={() => router.push(`/game/${gameId}/scoreboard`)} />
        </>
      ) : stage === 'judgments' ? (
        <PremiumJudgmentEntry
          colors={colors}
          order={order}
          activeId={activeId}
          playerName={byId[activeId]?.displayName ?? 'Player'}
          activePosition={activePosition}
          cards={cards}
          forbidden={forbidden}
          judgments={draft.judgments}
          total={total}
          onSelect={selectJudgment}
          onPrevious={() => setActivePosition((position) => position - 1)}
          onReview={() => setStage('results')}
          allJudged={allJudged}
        />
      ) : (
        <ResultEntry
          colors={colors}
          order={order}
          players={byId}
          judgments={draft.judgments}
          results={draft.results}
          onResult={draft.setResult}
          onEdit={() => { setStage('judgments'); setActivePosition(order.length - 1); }}
          onSubmit={submit}
          allResults={allResults}
          submitting={submitting}
          localGame={localGame}
          online={online}
        />
      )}
      {error && <Text style={{ color: cloudOffline ? colors.warning : colors.error, textAlign: 'center' }}>{error}</Text>}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 2 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Open scoreboard" onPress={() => router.push(`/game/${gameId}/scoreboard`)} style={{ flex: 1, minHeight: 52, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <Ionicons name="podium-outline" size={17} color={colors.primary} />
          <Text style={{ color: colors.cream, fontFamily: fonts.semibold, fontSize: 12 }}>Scoreboard</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Open round history" onPress={() => router.push(`/game/${gameId}/history`)} style={{ flex: 1, minHeight: 52, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <Ionicons name="time-outline" size={17} color={colors.primary} />
          <Text style={{ color: colors.cream, fontFamily: fonts.semibold, fontSize: 12 }}>Round history</Text>
        </Pressable>
      </View>
      {localGame && <Button label="Delete incomplete game" variant="danger" onPress={deleteGame} />}
    </ScrollView>
  );
}

function PremiumJudgmentEntry({ colors, order, activeId, playerName, activePosition, cards, forbidden, judgments, total, onSelect, onPrevious, onReview, allJudged }: { colors: ReturnType<typeof useAppTheme>['colors']; order: string[]; activeId: string; playerName: string; activePosition: number; cards: number; forbidden: number | null; judgments: Record<string, number>; total: number; onSelect: (value: number) => void; onPrevious: () => void; onReview: () => void; allJudged: boolean }) {
  return (
    <>
      {/* Progress bar */}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {order.map((id, index) => (
            <View
              key={id}
              style={{
                height: 6,
                flex: 1,
                borderRadius: 99,
                backgroundColor: judgments[id] !== undefined ? colors.gold : index === activePosition ? colors.primary : colors.border,
              }}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colors.gold, fontFamily: fonts.bold, fontSize: 11, letterSpacing: letterSpacing.ultraWide }}>CALLING JUDGMENTS</Text>
          <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 11 }}>SEAT {activePosition + 1} / {order.length}</Text>
        </View>
      </View>

      {/* Player Card */}
      <Card style={{ alignItems: 'center', gap: 11, overflow: 'hidden', borderColor: `${colors.gold}30`, paddingVertical: 24, paddingHorizontal: 20 }}>
        <View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: `${colors.gold}10`, top: -60, right: -40 }} />
        <PlayerAvatar name={playerName} size={72} />
        <Text style={{ color: colors.cream, fontFamily: fonts.extraBold, fontSize: 27, lineHeight: 33, textAlign: 'center' }}>{playerName}</Text>
        <Text style={{ color: colors.secondary, fontFamily: fonts.medium, fontSize: 14 }}>How many tricks are you calling?</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 3 }}>
          <View style={{ paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: `${colors.gold}15`, borderWidth: 1, borderColor: `${colors.gold}25` }}>
            <Text style={{ color: colors.gold, fontFamily: fonts.bold, fontSize: 11 }}>{cards} cards</Text>
          </View>
          <View style={{ paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.elevated }}>
            <Text style={{ color: total === cards ? colors.error : colors.cream, fontFamily: fonts.bold, fontSize: 11 }}>table total {total}</Text>
          </View>
        </View>
      </Card>

      {/* Judgment Buttons */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
        {Array.from({ length: cards + 1 }, (_, value) => {
          const disabled = value === forbidden;
          const selected = judgments[activeId] === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ disabled }}
              accessibilityLabel={disabled ? `${value} is forbidden` : `Choose judgment ${value}`}
              disabled={disabled}
              onPress={() => onSelect(value)}
              style={{
                width: '22%',
                height: 64,
                minWidth: 58,
                maxWidth: 78,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1.5,
                borderColor: selected ? colors.gold : disabled ? `${colors.error}55` : colors.border,
                backgroundColor: selected ? colors.gold : disabled ? `${colors.error}12` : colors.surface,
                opacity: disabled ? 0.5 : 1,
                shadowColor: colors.gold,
                shadowOpacity: selected ? 0.3 : 0,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
                elevation: selected ? 4 : 0,
              }}
            >
              <View style={{ height: 30, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: selected ? '#0F0B1A' : disabled ? colors.error : colors.cream, fontFamily: fonts.extraBold, fontSize: disabled ? 17 : 22 }}>{disabled ? '×' : value}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Forbidden warning */}
      {forbidden !== null && (
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 13, borderRadius: 16, borderWidth: 1, borderColor: `${colors.error}55`, backgroundColor: `${colors.error}10` }}>
          <Ionicons name="lock-closed-outline" size={19} color={colors.error} />
          <Text style={{ color: colors.error, flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 }}>{playerName} cannot choose {forbidden}; that would make the total equal {cards} cards.</Text>
        </View>
      )}
      {activePosition > 0 && <Button label="Back to previous player" variant="secondary" icon="arrow-back" onPress={onPrevious} />}
      {allJudged && total !== cards && <Button label="Lock in judgments" icon="checkmark-circle-outline" onPress={onReview} />}
    </>
  );
}

function ResultEntry({ colors, order, players, judgments, results, onResult, onEdit, onSubmit, allResults, submitting, localGame, online }: { colors: ReturnType<typeof useAppTheme>['colors']; order: string[]; players: Record<string, GamePlayer>; judgments: Record<string, number>; results: Record<string, 'made' | 'busted'>; onResult: (id: string, result: 'made' | 'busted') => void; onEdit: () => void; onSubmit: () => void; allResults: boolean; submitting: boolean; localGame: boolean; online: boolean }) {
  return (
    <>
      <SectionTitle>Round results</SectionTitle>
      <Card style={{ gap: 0, paddingVertical: 8 }}>
        {order.map((id, index) => {
          const player = players[id]!;
          const result = results[id];
          return (
            <View key={id} style={{ gap: 11, paddingVertical: 15, borderBottomWidth: index === order.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <PlayerAvatar name={player.displayName} size={42} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.cream, fontWeight: '900' }}>{player.displayName}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 12 }}>Judgment {judgments[id]} · {result ? `${scoreJudgment(judgments[id]!, result)} points` : 'Choose result'}</Text>
                </View>
                {result && <Badge label={result === 'made' ? 'MADE' : 'BUSTED'} tone={result === 'made' ? 'success' : 'error'} />}
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable onPress={() => onResult(id, 'made')} style={{ flex: 1, minHeight: 58, borderRadius: 16, paddingHorizontal: 12, borderWidth: 1.5, borderColor: result === 'made' ? colors.success : colors.border, backgroundColor: result === 'made' ? `${colors.success}15` : colors.elevated, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                  <Ionicons name="checkmark-circle-outline" size={20} color={result === 'made' ? colors.success : colors.secondary} />
                  <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: result === 'made' ? colors.success : colors.cream, fontFamily: fonts.bold, fontSize: 13 }}>Made it</Text>
                </Pressable>
                <Pressable onPress={() => onResult(id, 'busted')} style={{ flex: 1, minHeight: 58, borderRadius: 16, paddingHorizontal: 12, borderWidth: 1.5, borderColor: result === 'busted' ? colors.error : colors.border, backgroundColor: result === 'busted' ? `${colors.error}15` : colors.elevated, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                  <Ionicons name="close-circle-outline" size={20} color={result === 'busted' ? colors.error : colors.secondary} />
                  <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: result === 'busted' ? colors.error : colors.cream, fontFamily: fonts.bold, fontSize: 13 }}>Busted</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </Card>
      <View style={{ gap: 10, marginTop: 2 }}>
        <Button label="Edit judgments" variant="secondary" icon="create-outline" onPress={onEdit} />
        <Button label={online || localGame ? 'Commit round' : 'Save offline draft'} icon={online || localGame ? 'checkmark-circle-outline' : 'cloud-upload-outline'} loading={submitting} disabled={!allResults} onPress={onSubmit} />
      </View>
    </>
  );
}

function FinalState({ gameId, game, players }: { gameId: string; game: LoadedGame; players: GamePlayer[] }) {
  const { colors } = useAppTheme();
  const uid = useAuthStore((state) => state.user?.uid);
  const linked = players.find((player) => player.linkedUid === uid);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 15, maxWidth: 720, width: '100%', alignSelf: 'center' }}
    >
      <AppHeader
        title="Final Result"
        subtitle={game.mode === 'rated' ? 'Participant confirmation protects rated results.' : 'Casual game complete.'}
        back
      />
      <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
        <View style={{ width: 88, height: 88, borderRadius: 24, backgroundColor: `${colors.gold}12`, borderWidth: 1.5, borderColor: `${colors.gold}25`, alignItems: 'center', justifyContent: 'center' }}>
          <SuitIcon suit="spade" size={48} color={colors.gold} />
        </View>
        <Text style={{ color: colors.cream, fontSize: 24, fontWeight: '900', textAlign: 'center' }}>
          {game.status === 'disputed' ? 'Result disputed' : game.status === 'confirmed' || game.status === 'completed_casual' ? 'Game complete' : 'Awaiting confirmation'}
        </Text>
        {linked && <Text style={{ color: colors.gold, fontSize: 18, fontWeight: '800' }}>Your score: {linked.score}</Text>}
      </Card>
      <Button label="View final scoreboard" onPress={() => router.push(`/game/${gameId}/scoreboard`)} />
      <Button label="Round history" variant="ghost" onPress={() => router.push(`/game/${gameId}/history`)} />
    </ScrollView>
  );
}
