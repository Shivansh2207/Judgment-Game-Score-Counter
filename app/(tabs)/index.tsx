import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { AppHeader, Button, Card, EmptyState, SectionTitle, SkeletonRow, SuitIcon } from '../../src/components';
import { GameListCard } from '../../src/components/GameListCard';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useMyGames } from '../../src/hooks/useMyGames';
import { useAuthStore } from '../../src/stores/authStore';
import { fonts } from '../../src/theme';

function greeting() { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'; }

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const { games, loading } = useMyGames(user?.uid);
  const active = games.filter((game) => ['lobby', 'active', 'awaiting_confirmation', 'disputed'].includes(game.status)).slice(0, 3);
  return <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 42, gap: 18, maxWidth: 720, width: '100%', alignSelf: 'center' }} style={{ backgroundColor: colors.background }}>
    <AppHeader title={`${greeting()}, ${profile?.displayName.split(' ')[0] ?? 'player'}`} subtitle="The table is waiting." right={<SuitIcon suit="spade" size={32} />} />
    {!user?.emailVerified && <Card style={{ flexDirection: 'row', gap: 11, alignItems: 'center', borderColor: `${colors.warning}70` }}><Ionicons name="sparkles-outline" size={20} color={colors.warning} /><Text style={{ color: colors.secondary, flex: 1, lineHeight: 19 }}>Your scorecards live securely on this device. No room code, no waiting.</Text></Card>}
    <View style={{ overflow: 'hidden', borderRadius: 28, backgroundColor: colors.primary, padding: 22, minHeight: 216, justifyContent: 'space-between' }}>
      <View style={{ position: 'absolute', right: -22, top: -16, opacity: .18 }}><SuitIcon suit="heart" size={154} color="#fff" /></View>
      <View style={{ position: 'absolute', right: 22, bottom: 18, opacity: .16 }}><SuitIcon suit="spade" size={78} color="#fff" /></View>
      <Text style={{ color: '#ffffffbb', fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1.4 }}>JUDGMENT SCOREKEEPER</Text>
      <View style={{ gap: 7, maxWidth: '78%' }}><Text style={{ color: '#fff', fontFamily: fonts.display, fontSize: 42, lineHeight: 45 }}>Make your call.</Text><Text style={{ color: '#ffffffd6', fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 }}>Set the table, call the judgments, and let the score tell the story.</Text></View>
      <Button label="Start a scorecard" variant="secondary" icon="add-circle-outline" onPress={() => router.push('/game/create')} />
    </View>
    <View style={{ flexDirection: 'row', gap: 10 }}><Card style={{ flex: 1, padding: 14, gap: 5, backgroundColor: colors.elevated }}><Text style={{ color: colors.secondary, fontFamily: fonts.bold, fontSize: 11, letterSpacing: .8 }}>LOCAL FIRST</Text><Text style={{ color: colors.text, fontFamily: fonts.extraBold, fontSize: 15 }}>Play offline</Text></Card><Card style={{ flex: 1, padding: 14, gap: 5, backgroundColor: colors.elevated }}><Text style={{ color: colors.secondary, fontFamily: fonts.bold, fontSize: 11, letterSpacing: .8 }}>QUICK SETUP</Text><Text style={{ color: colors.text, fontFamily: fonts.extraBold, fontSize: 15 }}>Names remembered</Text></Card></View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><SectionTitle>At the table</SectionTitle>{active.length > 0 && <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 13 }}>{active.length} in progress</Text>}</View>
    {loading ? <><SkeletonRow /><SkeletonRow /></> : active.length ? active.map((game) => <GameListCard key={game.id} game={game} />) : <EmptyState title="No game in progress" message="Start a new scorecard when the cards hit the table." />}
  </ScrollView>;
}
