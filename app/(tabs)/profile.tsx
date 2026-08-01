import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { AppHeader, Badge, Button, Card, PlayerAvatar, SectionTitle } from '../../src/components';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useMyGames } from '../../src/hooks/useMyGames';
import { logout } from '../../src/services/authService';
import { useAuthStore } from '../../src/stores/authStore';
import { fonts } from '../../src/theme';

export default function ProfileScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const { games } = useMyGames(user?.uid);
  const inProgress = games.filter((game) => ['lobby', 'active'].includes(game.status)).length;
  const completed = games.filter((game) => game.status === 'completed_casual').length;
  return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
    <AppHeader title="Your corner" subtitle="Identity, local scorecards, and preferences." right={<Button label="Settings" variant="ghost" onPress={() => router.push('/settings')} />}/>
    <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}><PlayerAvatar name={profile?.displayName ?? user?.email ?? 'Player'} size={88} /><Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: 32 }}>{profile?.displayName ?? 'Player'}</Text><Text style={{ color: colors.secondary, fontFamily: fonts.medium }}>@{profile?.username ?? 'player'}</Text><Badge label="LOCAL SCOREKEEPER" tone="success" /><Button label="Edit profile" variant="secondary" onPress={() => router.push('/edit-profile')} /></Card>
    <SectionTitle>Your table stats</SectionTitle><View style={{ flexDirection: 'row', gap: 10 }}><Card style={{ flex: 1, gap: 4 }}><Text style={{ color: colors.secondary, fontFamily: fonts.bold, fontSize: 11, letterSpacing: .7 }}>IN PROGRESS</Text><Text style={{ color: colors.text, fontFamily: fonts.extraBold, fontSize: 30 }}>{inProgress}</Text></Card><Card style={{ flex: 1, gap: 4 }}><Text style={{ color: colors.secondary, fontFamily: fonts.bold, fontSize: 11, letterSpacing: .7 }}>FINISHED</Text><Text style={{ color: colors.text, fontFamily: fonts.extraBold, fontSize: 30 }}>{completed}</Text></Card></View>
    <SectionTitle>Account</SectionTitle><Card style={{ gap: 12 }}><View style={{ flexDirection: 'row', gap: 10 }}><Ionicons name="phone-portrait-outline" size={21} color={colors.accent} /><Text style={{ color: colors.secondary, fontFamily: fonts.medium, flex: 1, lineHeight: 20 }}>Your games, players, and scores are stored on this device. The universal leaderboard is currently hidden.</Text></View><Button label="Sign out" variant="secondary" onPress={logout} /></Card>
  </ScrollView>;
}
