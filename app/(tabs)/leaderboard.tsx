import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  AppHeader,
  Card,
  EmptyState,
  LeaderboardPodium,
  LeaderboardRow,
  SkeletonRow,
} from '../../src/components';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import {
  loadLeaderboard,
  type LeaderboardMetric,
} from '../../src/services/leaderboardService';
import { useAuthStore } from '../../src/stores/authStore';
import type { LeaderboardEntry } from '../../src/models';
import { fonts, letterSpacing } from '../../src/theme';

const metrics: { label: string; value: LeaderboardMetric }[] = [
  { label: 'Rating', value: 'rating' },
  { label: 'Wins', value: 'wins' },
  { label: 'Accuracy', value: 'accuracy' },
  { label: 'Points', value: 'totalPoints' },
  { label: 'Games', value: 'gamesPlayed' },
];

export default function LeaderboardScreen() {
  const { colors } = useAppTheme();
  const uid = useAuthStore((s) => s.user?.uid);
  const [period, setPeriod] = useState<'all-time' | 'monthly'>('all-time');
  const [metric, setMetric] = useState<LeaderboardMetric>('rating');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const board =
      period === 'monthly'
        ? `season-${new Date().toISOString().slice(0, 7)}`
        : 'all-time';
    void loadLeaderboard(board, metric)
      .then((result) => setEntries(result.entries))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [period, metric]);

  const me = entries.findIndex((entry) => entry.uid === uid);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 48,
        gap: 14,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <AppHeader
        title="Universal Leaderboard"
        subtitle="Compete across confirmed rated Judgment games."
      />

      {/* Period Toggle */}
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: colors.elevated,
          borderRadius: 14,
          padding: 4,
          borderWidth: 1,
          borderColor: `${colors.gold}15`,
        }}
      >
        {(['monthly', 'all-time'] as const).map((value) => (
          <Pressable
            key={value}
            onPress={() => setPeriod(value)}
            style={{
              flex: 1,
              alignItems: 'center',
              padding: 10,
              borderRadius: 10,
              backgroundColor:
                period === value ? colors.gold : 'transparent',
            }}
          >
            <Text
              style={{
                color:
                  period === value ? '#0F0B1A' : colors.secondary,
                fontWeight: '800',
                textTransform: 'capitalize',
                letterSpacing: letterSpacing.wide,
              }}
            >
              {value.replace('-', ' ')}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Metric Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {metrics.map((item) => (
          <Pressable
            key={item.value}
            onPress={() => setMetric(item.value)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor:
                metric === item.value
                  ? `${colors.gold}18`
                  : colors.elevated,
              borderWidth: 1.5,
              borderColor:
                metric === item.value ? colors.gold : colors.border,
            }}
          >
            <Text
              style={{
                color:
                  metric === item.value ? colors.gold : colors.cream,
                fontWeight: '800',
                letterSpacing: letterSpacing.wide,
              }}
            >
              {item.label.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        Array.from({ length: 6 }, (_, i) => <SkeletonRow key={i} />)
      ) : entries.length ? (
        <>
          {/* Podium */}
          <Card>
            <LeaderboardPodium entries={entries.slice(0, 3)} />
          </Card>

          {/* Your Position */}
          {me >= 0 && (
            <Card
              style={{
                backgroundColor: `${colors.gold}18`,
                borderColor: `${colors.gold}30`,
              }}
            >
              <Text
                style={{
                  color: colors.gold,
                  fontWeight: '900',
                  fontSize: 20,
                  letterSpacing: letterSpacing.wide,
                }}
              >
                You're #{me + 1} · {entries[me]?.rating} rating
              </Text>
              <Text
                style={{
                  color: colors.secondary,
                  marginTop: 4,
                }}
              >
                {entries[me]?.ratingChange
                  ? `${entries[me]!.ratingChange! > 0 ? '+' : ''}${entries[me]!.ratingChange} from your last rated game`
                  : 'Complete rated games to build your standing.'}
              </Text>
            </Card>
          )}

          {/* Rankings */}
          {entries.map((entry, index) => (
            <LeaderboardRow
              key={entry.uid}
              entry={entry}
              rank={index + 1}
              current={entry.uid === uid}
            />
          ))}
        </>
      ) : (
        <EmptyState
          title="No ranked players yet"
          message="Verified players appear after a confirmed rated game is processed."
        />
      )}
    </ScrollView>
  );
}
