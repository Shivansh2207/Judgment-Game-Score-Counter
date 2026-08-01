import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SectionTitle,
  SkeletonRow,
} from '../../src/components';
import { GameListCard } from '../../src/components/GameListCard';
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
  const firstName = profile?.displayName.trim().split(' ')[0] ?? 'player';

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
      <View style={{ gap: 7, paddingTop: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                color: colors.gold,
                fontFamily: fonts.bold,
                fontSize: 10,
                letterSpacing: letterSpacing.ultraWide,
                marginBottom: 6,
              }}
            >
              JUDGMENT SCOREKEEPER
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                color: colors.cream,
                fontFamily: fonts.extraBold,
                fontSize: 29,
                lineHeight: 35,
                letterSpacing: letterSpacing.tight,
              }}
            >
              {greeting()}, {firstName}.
            </Text>
          </View>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 17,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.elevated,
              borderWidth: 1,
              borderColor: `${colors.gold}30`,
            }}
          >
            <Image accessibilityLabel="Judgment Scorekeeper logo" source={require('../../assets/app-icon.png')} style={{ width: 40, height: 40 }} />
          </View>
        </View>
        <Text
          style={{
            color: colors.secondary,
            fontFamily: fonts.medium,
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          Pick up a scorecard or set a fresh table.
        </Text>
      </View>

      {/* ─── Hero Card ─── */}
      <View
        style={{
          overflow: 'hidden',
          borderRadius: 24,
          padding: 22,
          gap: 22,
          position: 'relative',
          backgroundColor: colors.primarySoft,
          borderWidth: 1,
          borderColor: `${colors.primary}35`,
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

        <View style={{ gap: 10, maxWidth: '82%', zIndex: 1 }}>
          <Text
            style={{
              color: colors.cream,
              fontFamily: fonts.display,
              fontSize: 36,
              lineHeight: 42,
              letterSpacing: letterSpacing.tight,
            }}
          >
            Make your call.
          </Text>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
              fontSize: 15,
              lineHeight: 23,
            }}
          >
            Set the table, call the judgments, and let the score tell the story.
          </Text>
        </View>

        <View style={{ gap: 10, zIndex: 1 }}>
          <Text
            style={{
              color: `${colors.cream}A8`,
              fontFamily: fonts.medium,
              fontSize: 12,
            }}
          >
            Local, private, and ready in under a minute.
          </Text>
          <Button
            label="Start a scorecard"
            icon="add-circle-outline"
            onPress={() => router.push('/game/create')}
          />
        </View>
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
