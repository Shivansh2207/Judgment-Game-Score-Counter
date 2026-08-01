import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { AppHeader, EmptyState, SkeletonRow } from '../../src/components';
import { GameListCard } from '../../src/components/GameListCard';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useMyGames } from '../../src/hooks/useMyGames';
import { useAuthStore } from '../../src/stores/authStore';
import { fonts, letterSpacing } from '../../src/theme';

const filters = ['All', 'In progress', 'Finished'] as const;

export default function MyGamesScreen() {
  const { colors } = useAppTheme();
  const uid = useAuthStore((state) => state.user?.uid);
  const { games, loading } = useMyGames(uid);
  const [filter, setFilter] = useState<typeof filters[number]>('All');
  const visible = useMemo(
    () =>
      games.filter(
        (game) =>
          filter === 'All' ||
          (filter === 'In progress' &&
            ['lobby', 'active'].includes(game.status)) ||
          (filter === 'Finished' && !['lobby', 'active'].includes(game.status)),
      ),
    [games, filter],
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 48,
        gap: 15,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <AppHeader
        title="Your scorecards"
        subtitle="Resume a table exactly where you left it."
      />

      {/* Filter pills */}
      <View
        style={{
          flexDirection: 'row',
          padding: 4,
          borderRadius: 16,
          backgroundColor: colors.elevated,
          borderWidth: 1,
          borderColor: `${colors.gold}15`,
        }}
      >
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={{
              flex: 1,
              minHeight: 40,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 8,
              borderRadius: 12,
              backgroundColor:
                filter === item ? colors.gold : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                color:
                  filter === item ? '#0F0B1A' : colors.secondary,
                fontFamily: fonts.bold,
                fontSize: 12,
                letterSpacing: letterSpacing.wide,
              }}
            >
              {item.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      {!loading && (
        <Text
          style={{
            color: colors.secondary,
            fontFamily: fonts.medium,
            fontSize: 12,
            letterSpacing: letterSpacing.wide,
          }}
        >
          {visible.length} SCORECARD{visible.length === 1 ? '' : 'S'} ON THIS DEVICE
        </Text>
      )}

      {loading ? (
        <>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </>
      ) : visible.length ? (
        visible.map((game) => <GameListCard key={game.id} game={game} />)
      ) : (
        <EmptyState
          title="Nothing here yet"
          message="Your saved and completed local scorecards will show up here."
        />
      )}
    </ScrollView>
  );
}
