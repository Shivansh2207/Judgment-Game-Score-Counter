import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { AppHeader, Badge, Button, Card, PlayerAvatar, SectionTitle } from '../../src/components';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useMyGames } from '../../src/hooks/useMyGames';
import { logout } from '../../src/services/authService';
import { useAuthStore } from '../../src/stores/authStore';
import { fonts, letterSpacing } from '../../src/theme';

export default function ProfileScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const { games } = useMyGames(user?.uid);
  const inProgress = games.filter((game) =>
    ['lobby', 'active'].includes(game.status),
  ).length;
  const completed = games.filter((game) =>
    game.status === 'completed_casual',
  ).length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 48,
        gap: 18,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <AppHeader
        title="Your corner"
        subtitle="Identity, local scorecards, and preferences."
        right={
          <Button
            label="Settings"
            variant="ghost"
            onPress={() => router.push('/settings')}
          />
        }
      />

      {/* Profile Card */}
      <Card
        style={{
          alignItems: 'center',
          gap: 12,
          paddingVertical: 28,
        }}
      >
        <PlayerAvatar
          name={profile?.displayName ?? user?.email ?? 'Player'}
          size={88}
        />
        <Text
          style={{
            color: colors.cream,
            fontFamily: fonts.display,
            fontSize: 30,
            letterSpacing: letterSpacing.tight,
          }}
        >
          {profile?.displayName ?? 'Player'}
        </Text>
        <Text style={{ color: colors.secondary, fontFamily: fonts.medium }}>
          @{profile?.username ?? 'player'}
        </Text>
        <Badge label="LOCAL SCOREKEEPER" tone="gold" />
        <Button
          label="Edit profile"
          variant="secondary"
          onPress={() => router.push('/edit-profile')}
        />
      </Card>

      {/* Stats */}
      <SectionTitle>Your table stats</SectionTitle>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1, gap: 6, padding: 16 }}>
          <Text
            style={{
              color: colors.gold,
              fontFamily: fonts.bold,
              fontSize: 10,
              letterSpacing: letterSpacing.ultraWide,
            }}
          >
            IN PROGRESS
          </Text>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.extraBold,
              fontSize: 32,
            }}
          >
            {inProgress}
          </Text>
        </Card>
        <Card style={{ flex: 1, gap: 6, padding: 16 }}>
          <Text
            style={{
              color: colors.gold,
              fontFamily: fonts.bold,
              fontSize: 10,
              letterSpacing: letterSpacing.ultraWide,
            }}
          >
            FINISHED
          </Text>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.extraBold,
              fontSize: 32,
            }}
          >
            {completed}
          </Text>
        </Card>
      </View>

      {/* Account */}
      <SectionTitle>Account</SectionTitle>
      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: `${colors.gold}15`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name="phone-portrait-outline"
              size={20}
              color={colors.gold}
            />
          </View>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
              flex: 1,
              lineHeight: 22,
            }}
          >
            Your games, players, and scores are stored on this device. The
            universal leaderboard is currently hidden.
          </Text>
        </View>
        <Button label="Sign out" variant="secondary" onPress={logout} />
      </Card>
    </ScrollView>
  );
}
