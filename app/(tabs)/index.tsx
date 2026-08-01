import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  SectionTitle,
  SkeletonRow,
} from '../../src/components';
import { GameListCard } from '../../src/components/GameListCard';
import { JudgmentLogo } from '../../src/components/JudgmentLogo';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useMyGames } from '../../src/hooks/useMyGames';
import { useAuthStore } from '../../src/stores/authStore';
import { fonts, letterSpacing } from '../../src/theme';

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const { games, loading } = useMyGames(user?.uid);
  const active = games
    .filter((game) =>
      ['lobby', 'active', 'awaiting_confirmation', 'disputed'].includes(game.status),
    )
    .slice(0, 3);

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 48,
        gap: 18,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
      style={{ backgroundColor: colors.background }}
    >
      <AppHeader
        title={`${greeting()}, ${profile?.displayName.split(' ')[0] ?? 'player'}`}
        subtitle="The table is waiting."
        right={<JudgmentLogo size={36} />}
      />

      {/* ─── Hero Card ─── */}
      <View
        style={{
          overflow: 'hidden',
          borderRadius: 24,
          padding: 24,
          minHeight: 240,
          justifyContent: 'space-between',
          position: 'relative',
          backgroundColor: colors.primarySoft,
        }}
      >
        {/* Decorative suit elements */}
        <View style={{ position: 'absolute', right: -20, top: -20, opacity: 0.08 }}>
          <Text style={{ fontSize: 160, color: colors.gold }}>♠</Text>
        </View>
        <View style={{ position: 'absolute', right: 30, bottom: 10, opacity: 0.06 }}>
          <Text style={{ fontSize: 80, color: colors.gold }}>♥</Text>
        </View>

        {/* Gold brand label */}
        <Text
          style={{
            color: colors.gold,
            fontFamily: fonts.extraBold,
            fontSize: 11,
            letterSpacing: letterSpacing.ultraWide,
          }}
        >
          JUDGMENT SCOREKEEPER
        </Text>

        <View style={{ gap: 8, maxWidth: '78%', zIndex: 1 }}>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.display,
              fontSize: 40,
              lineHeight: 46,
              letterSpacing: letterSpacing.tight,
            }}
          >
            Make your{'\n'}call.
          </Text>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
              fontSize: 15,
              lineHeight: 22,
            }}
          >
            Set the table, call the judgments,{'\n'}and let the score tell the story.
          </Text>
        </View>

        <Button
          label="Start a scorecard"
          icon="add-circle-outline"
          onPress={() => router.push('/game/create')}
        />
      </View>

      {/* ─── Feature Cards ─── */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card
          style={{
            flex: 1,
            padding: 16,
            gap: 8,
            backgroundColor: colors.elevated,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: `${colors.gold}15`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="phone-portrait-outline" size={16} color={colors.gold} />
          </View>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.bold,
              fontSize: 10,
              letterSpacing: letterSpacing.ultraWide,
            }}
          >
            LOCAL FIRST
          </Text>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.extraBold,
              fontSize: 15,
            }}
          >
            Play offline
          </Text>
        </Card>
        <Card
          style={{
            flex: 1,
            padding: 16,
            gap: 8,
            backgroundColor: colors.elevated,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: `${colors.gold}15`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="people-outline" size={16} color={colors.gold} />
          </View>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.bold,
              fontSize: 10,
              letterSpacing: letterSpacing.ultraWide,
            }}
          >
            QUICK SETUP
          </Text>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.extraBold,
              fontSize: 15,
            }}
          >
            Names remembered
          </Text>
        </Card>
      </View>

      {/* ─── Active Games ─── */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <SectionTitle>At the table</SectionTitle>
        {active.length > 0 && (
          <Badge label={`${active.length} ACTIVE`} tone="gold" />
        )}
      </View>
      {loading ? (
        <>
          <SkeletonRow />
          <SkeletonRow />
        </>
      ) : active.length ? (
        active.map((game) => <GameListCard key={game.id} game={game} />)
      ) : (
        <EmptyState
          title="No game in progress"
          message="Start a new scorecard when the cards hit the table."
        />
      )}
    </ScrollView>
  );
}
