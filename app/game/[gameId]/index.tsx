import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { AppHeader, Badge, Button, Card, ErrorState, GameModeBadge, OfflineDraftBanner, PlayerAvatar, SectionTitle, SkeletonRow, SuitIcon } from '../../../src/components';
import { cardsForRound, forbiddenJudgment, hukumForRound, orderedFromStarter } from '../../../src/domain/gameRules';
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
import { fonts } from '../../../src/theme';

type LoadedGame = NonNullable<ReturnType<typeof useGame>['game']>;

export default function GameScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { colors } = useAppTheme();
  const { game, players, loading } = useGame(gameId);
  if (loading) return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, gap: 12 }}><SkeletonRow /><SkeletonRow /><SkeletonRow /></ScrollView>;
  if (!game) return <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}><ErrorState message="This game is unavailable or you are not a member." /></View>;
  return game.status === 'lobby' ? <Lobby gameId={gameId} game={game} players={players} /> : <ActiveGame gameId={gameId} game={game} players={players} />;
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
    try { await startGame(gameId, ace, game.version); } catch (error) { Alert.alert('Could not start', friendlyError(error)); } finally { setLoading(false); }
  };
  const invitation = `Join my Judgment game!\n\nGame code: ${game.joinCode}\nOpen Judgment Scorekeeper and choose “Join Game.”`;
  return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, paddingBottom: 50, gap: 15, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
    <AppHeader title={game.name} subtitle="Private game lobby" back right={<GameModeBadge mode={game.mode} />} />
    <Card style={{ alignItems: 'center', gap: 10, backgroundColor: colors.primary }}><Text style={{ color: '#ffffffcc', fontWeight: '800' }}>GAME CODE</Text><Text selectable style={{ color: '#fff', fontSize: 38, letterSpacing: 7, fontWeight: '900' }}>{game.joinCode}</Text><View style={{ flexDirection: 'row', gap: 9 }}><Button label="Copy" variant="secondary" icon="copy-outline" onPress={() => void Clipboard.setStringAsync(game.joinCode ?? '')} /><Button label="Share" variant="secondary" icon="share-outline" onPress={() => void Share.share({ message: invitation })} /></View></Card>
    <SectionTitle>Players</SectionTitle>
    {players.map((player, index) => <Card key={player.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}><Badge label={`${index + 1}`} /><PlayerAvatar name={player.displayName} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontWeight: '900' }}>{player.displayName}</Text><Text style={{ color: colors.secondary, fontSize: 12 }}>{player.type === 'guest' ? 'Guest player' : `@${player.usernameSnapshot}`}</Text></View><Badge label={player.type === 'guest' || player.joined ? 'READY' : 'MISSING'} tone={player.type === 'guest' || player.joined ? 'success' : 'warning'} /></Card>)}
    {game.mode === 'rated' && !ready && <Card style={{ borderColor: colors.warning }}><Text style={{ color: colors.warning, fontWeight: '900' }}>Rated game not ready</Text><Text style={{ color: colors.secondary, marginTop: 5 }}>Waiting for {missing.map((item) => item.displayName).join(', ') || game.ratedEligibilityIssues.join(', ')}.</Text></Card>}
    {isHost && ready && <><SectionTitle>Who has the Ace of Spades?</SectionTitle><Card style={{ gap: 12 }}><View style={{ alignItems: 'center' }}><SuitIcon suit="spade" size={56} /></View><Text style={{ color: colors.secondary, textAlign: 'center' }}>Select once. This player starts the first judgment order.</Text>{players.map((player) => <Pressable key={player.id} onPress={() => setAce(player.id)} style={{ padding: 13, borderRadius: 15, borderWidth: 2, borderColor: ace === player.id ? colors.primary : colors.border, backgroundColor: ace === player.id ? colors.primarySoft : colors.surface, flexDirection: 'row', alignItems: 'center', gap: 10 }}><PlayerAvatar name={player.displayName} size={38} /><Text style={{ color: colors.text, fontWeight: '900', flex: 1 }}>{player.displayName}</Text>{ace === player.id && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}</Pressable>)}<Button label="Start Game" loading={loading} disabled={!ace} onPress={launch} /></Card></>}
  </ScrollView>;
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

  useEffect(() => { if (draft.gameId !== gameId || draft.gameVersion !== game.version) { draft.begin(gameId, game.version, 'judgment_entry'); setStage('judgments'); setActivePosition(0); } }, [gameId, game.version]);
  useEffect(() => { if (cloudOffline || !draft.queued || !draft.operationId || draft.gameId !== gameId || draft.gameVersion !== game.version || Object.keys(draft.results).length !== players.length) return; setSubmitting(true); void commitRound({ gameId, operationId: draft.operationId, expectedGameVersion: game.version, roundIndex: game.currentRoundIndex, judgments: draft.judgments, results: draft.results }).then(() => { draft.clear(); setStage('judgments'); setActivePosition(0); }).catch((retryError) => setError(friendlyError(retryError))).finally(() => setSubmitting(false)); }, [cloudOffline, draft.queued, draft.operationId, draft.gameVersion, game.version, game.currentRoundIndex, gameId, players.length]);
  if (['awaiting_confirmation', 'confirmed', 'completed_casual', 'disputed'].includes(game.status) || game.phase === 'confirmation' || game.phase === 'complete') return <FinalState gameId={gameId} game={game} players={players} />;

  const activeId = order[activePosition]!;
  const previous = order.slice(0, activePosition).map((id) => draft.judgments[id]).filter((value): value is number => value !== undefined);
  const forbidden = activePosition === order.length - 1 ? forbiddenJudgment(cards, previous) : null;
  const allJudged = order.every((id) => Number.isInteger(draft.judgments[id]));
  const allResults = order.every((id) => draft.results[id]);
  const total = order.reduce((sum, id) => sum + (draft.judgments[id] ?? 0), 0);
  const selectJudgment = (value: number) => { if (value === forbidden) return; draft.setJudgment(activeId, value); if (activePosition < order.length - 1) setActivePosition((position) => position + 1); };
  const submit = async () => { const operationId = draft.operationId ?? Crypto.randomUUID(); if (cloudOffline) { draft.queue(operationId); setError('Saved as an offline draft. Reconnect before committing this round.'); return; } setSubmitting(true); setError(''); try { await commitRound({ gameId, operationId, expectedGameVersion: game.version, roundIndex: game.currentRoundIndex, judgments: draft.judgments, results: draft.results }); draft.clear(); setStage('judgments'); setActivePosition(0); } catch (commitError) { setError(friendlyError(commitError)); } finally { setSubmitting(false); } };
  const deleteGame = () => Alert.alert('Delete incomplete game?', 'This removes the scorecard and any saved rounds from this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { void deleteLocalGame(gameId).then(() => router.back()); } }]);

  return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
    <AppHeader title={game.name} subtitle={`Round ${game.currentRoundIndex + 1} of ${game.totalRounds}`} back right={<GameModeBadge mode={game.mode} />} />
    {cloudOffline && <OfflineDraftBanner />}
    <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View><Text style={{ color: colors.secondary, fontSize: 12 }}>CARDS THIS ROUND</Text><Text style={{ color: colors.text, fontSize: 32, fontWeight: '900' }}>{cards}</Text></View><View style={{ alignItems: 'center' }}><SuitIcon suit={hukum} size={36} /><Text style={{ color: colors.secondary, fontSize: 12, textTransform: 'capitalize' }}>{hukum} hukum</Text></View><View style={{ alignItems: 'flex-end' }}><Text style={{ color: colors.secondary, fontSize: 12 }}>JUDGMENTS</Text><Text style={{ color: total === cards ? colors.error : colors.text, fontSize: 27, fontWeight: '900' }}>{total}</Text></View></Card>
    {!isHost ? <><Card><Text style={{ color: colors.text, fontWeight: '900', textAlign: 'center' }}>Live table view</Text><Text style={{ color: colors.secondary, textAlign: 'center', marginTop: 6 }}>Only the host can enter judgments and results.</Text></Card><Button label="Open scoreboard" onPress={() => router.push(`/game/${gameId}/scoreboard`)} /></> : stage === 'judgments' ? <PremiumJudgmentEntry colors={colors} order={order} activeId={activeId} playerName={byId[activeId]?.displayName ?? 'Player'} activePosition={activePosition} cards={cards} forbidden={forbidden} judgments={draft.judgments} total={total} onSelect={selectJudgment} onPrevious={() => setActivePosition((position) => position - 1)} onReview={() => setStage('results')} allJudged={allJudged} /> : <ResultEntry colors={colors} order={order} players={byId} judgments={draft.judgments} results={draft.results} onResult={draft.setResult} onEdit={() => { setStage('judgments'); setActivePosition(order.length - 1); }} onSubmit={submit} allResults={allResults} submitting={submitting} localGame={localGame} online={online} />}
    {error && <Text style={{ color: cloudOffline ? colors.warning : colors.error, textAlign: 'center' }}>{error}</Text>}
    <View style={{ flexDirection: 'row', gap: 8 }}><Button label="Scoreboard" variant="ghost" onPress={() => router.push(`/game/${gameId}/scoreboard`)} style={{ flex: 1 }} /><Button label="Round history" variant="ghost" onPress={() => router.push(`/game/${gameId}/history`)} style={{ flex: 1 }} /></View>
    {localGame && <Button label="Delete incomplete game" variant="danger" onPress={deleteGame} />}
  </ScrollView>;
}

function PremiumJudgmentEntry({ colors, order, activeId, playerName, activePosition, cards, forbidden, judgments, total, onSelect, onPrevious, onReview, allJudged }: { colors: ReturnType<typeof useAppTheme>['colors']; order: string[]; activeId: string; playerName: string; activePosition: number; cards: number; forbidden: number | null; judgments: Record<string, number>; total: number; onSelect: (value: number) => void; onPrevious: () => void; onReview: () => void; allJudged: boolean }) {
  return <>
    <View style={{ gap: 8 }}><View style={{ flexDirection: 'row', gap: 5 }}>{order.map((id, index) => <View key={id} style={{ height: 6, flex: 1, borderRadius: 99, backgroundColor: judgments[id] !== undefined ? colors.success : index === activePosition ? colors.primary : colors.border }} />)}</View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: colors.secondary, fontFamily: fonts.bold, fontSize: 11, letterSpacing: .9 }}>CALLING JUDGMENTS</Text><Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 11 }}>SEAT {activePosition + 1} / {order.length}</Text></View></View>
    <Card style={{ alignItems: 'center', gap: 10, overflow: 'hidden', borderColor: `${colors.primary}55` }}><View style={{ position: 'absolute', width: 128, height: 128, borderRadius: 64, backgroundColor: colors.primarySoft, top: -56, right: -36 }} /><PlayerAvatar name={playerName} size={76} /><Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: 33, lineHeight: 38 }}>{playerName}</Text><Text style={{ color: colors.secondary, fontFamily: fonts.medium }}>How many tricks are you calling?</Text><View style={{ flexDirection: 'row', gap: 10, marginTop: 3 }}><View style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.primarySoft }}><Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 12 }}>{cards} cards</Text></View><View style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.elevated }}><Text style={{ color: total === cards ? colors.error : colors.text, fontFamily: fonts.bold, fontSize: 12 }}>total: {total}</Text></View></View></Card>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 }}>{Array.from({ length: cards + 1 }, (_, value) => { const disabled = value === forbidden; const selected = judgments[activeId] === value; return <Pressable key={value} accessibilityRole="button" accessibilityState={{ disabled }} accessibilityLabel={disabled ? `${value} is forbidden` : `Choose judgment ${value}`} disabled={disabled} onPress={() => onSelect(value)} style={{ width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: selected ? colors.primary : disabled ? `${colors.error}55` : colors.border, backgroundColor: selected ? colors.primary : disabled ? `${colors.error}12` : colors.surface, opacity: disabled ? .58 : 1, shadowColor: colors.primary, shadowOpacity: selected ? .2 : 0, shadowRadius: 10, elevation: selected ? 3 : 0 }}><Text style={{ color: selected ? '#fff' : disabled ? colors.error : colors.text, fontFamily: fonts.extraBold, fontSize: disabled ? 18 : 20 }}>{disabled ? '×' : value}</Text></Pressable>; })}</View>
    {forbidden !== null && <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 13, borderRadius: 18, borderWidth: 1, borderColor: `${colors.error}55`, backgroundColor: `${colors.error}10` }}><Ionicons name="lock-closed-outline" size={19} color={colors.error} /><Text style={{ color: colors.error, flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 }}>{playerName} cannot choose {forbidden}; that would make the total equal {cards} cards.</Text></View>}
    {activePosition > 0 && <Button label="Back to previous player" variant="secondary" icon="arrow-back" onPress={onPrevious} />}
    {allJudged && total !== cards && <Button label="Lock in judgments" icon="checkmark-circle-outline" onPress={onReview} />}
  </>;
}

function JudgmentEntry({ colors, order, activeId, playerName, activePosition, cards, forbidden, judgments, total, onSelect, onPrevious, onReview, allJudged }: { colors: ReturnType<typeof useAppTheme>['colors']; order: string[]; activeId: string; playerName: string; activePosition: number; cards: number; forbidden: number | null; judgments: Record<string, number>; total: number; onSelect: (value: number) => void; onPrevious: () => void; onReview: () => void; allJudged: boolean }) {
  return <><View style={{ flexDirection: 'row', gap: 5 }}>{order.map((id, index) => <View key={id} style={{ flex: 1, height: 5, borderRadius: 99, backgroundColor: judgments[id] !== undefined ? colors.success : index === activePosition ? colors.primary : colors.border }} />)}</View><Card style={{ alignItems: 'center', gap: 10 }}><PlayerAvatar name={playerName} size={70} /><Text style={{ color: colors.text, fontSize: 23, fontWeight: '900' }}>{playerName}</Text><Text style={{ color: colors.secondary }}>Judgment {activePosition + 1} of {order.length}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9, marginTop: 8 }}>{Array.from({ length: cards + 1 }, (_, value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ disabled: value === forbidden }} accessibilityLabel={value === forbidden ? `${value} is forbidden because total judgments would equal ${cards}` : `Choose judgment ${value}`} disabled={value === forbidden} onPress={() => onSelect(value)} style={{ width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: judgments[activeId] === value ? colors.primary : colors.border, backgroundColor: value === forbidden ? `${colors.error}18` : judgments[activeId] === value ? colors.primarySoft : colors.surface, opacity: value === forbidden ? .55 : 1 }}><Text style={{ color: value === forbidden ? colors.error : colors.text, fontSize: 19, fontWeight: '900' }}>{value === forbidden ? '🔒' : value}</Text></Pressable>)}</View>{forbidden !== null && <Text style={{ color: colors.error, textAlign: 'center', lineHeight: 20 }}>{playerName} cannot choose {forbidden}: total judgments would become exactly {cards}.</Text>}</Card>{activePosition > 0 && <Button label="Previous player" variant="secondary" onPress={onPrevious} />}{allJudged && total !== cards && <Button label="Review judgments" onPress={onReview} />}</>;
}

function ResultEntry({ colors, order, players, judgments, results, onResult, onEdit, onSubmit, allResults, submitting, localGame, online }: { colors: ReturnType<typeof useAppTheme>['colors']; order: string[]; players: Record<string, GamePlayer>; judgments: Record<string, number>; results: Record<string, 'made' | 'busted'>; onResult: (id: string, result: 'made' | 'busted') => void; onEdit: () => void; onSubmit: () => void; allResults: boolean; submitting: boolean; localGame: boolean; online: boolean }) {
  return <><SectionTitle>Round results</SectionTitle><Card style={{ gap: 12 }}>{order.map((id) => { const player = players[id]!; const result = results[id]; return <View key={id} style={{ gap: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><PlayerAvatar name={player.displayName} size={38} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontWeight: '900' }}>{player.displayName}</Text><Text style={{ color: colors.secondary, fontSize: 12 }}>Judgment {judgments[id]} · {result ? `${scoreJudgment(judgments[id]!, result)} points` : 'Choose result'}</Text></View></View><View style={{ flexDirection: 'row', gap: 8 }}><Button label="Made judgment" variant={result === 'made' ? 'primary' : 'secondary'} onPress={() => onResult(id, 'made')} style={{ flex: 1 }} /><Button label="Busted" variant={result === 'busted' ? 'danger' : 'secondary'} onPress={() => onResult(id, 'busted')} style={{ flex: 1 }} /></View></View>; })}</Card><Button label="Edit judgments" variant="secondary" onPress={onEdit} /><Button label={online || localGame ? 'Commit round' : 'Save offline draft'} loading={submitting} disabled={!allResults} onPress={onSubmit} /></>;
}

function FinalState({ gameId, game, players }: { gameId: string; game: LoadedGame; players: GamePlayer[] }) {
  const { colors } = useAppTheme();
  const uid = useAuthStore((state) => state.user?.uid);
  const linked = players.find((player) => player.linkedUid === uid);
  return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, gap: 15, maxWidth: 720, width: '100%', alignSelf: 'center' }}><AppHeader title="Final Result" subtitle={game.mode === 'rated' ? 'Participant confirmation protects rated results.' : 'Casual game complete.'} back /><Card style={{ alignItems: 'center', gap: 9 }}><SuitIcon suit="spade" size={54} /><Text style={{ color: colors.text, fontSize: 23, fontWeight: '900' }}>{game.status === 'disputed' ? 'Result disputed' : game.status === 'confirmed' || game.status === 'completed_casual' ? 'Game complete' : 'Awaiting confirmation'}</Text>{linked && <Text style={{ color: colors.secondary }}>Your score: {linked.score}</Text>}</Card><Button label="View final scoreboard" onPress={() => router.push(`/game/${gameId}/scoreboard`)} /><Button label="Round history" variant="ghost" onPress={() => router.push(`/game/${gameId}/history`)} /></ScrollView>;
}
