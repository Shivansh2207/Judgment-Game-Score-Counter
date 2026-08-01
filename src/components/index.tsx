import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { GameMode, LeaderboardEntry, Suit } from '../models';
import { fonts, letterSpacing, radius, spacing } from '../theme';
import { useAppTheme } from '../hooks/useAppTheme';
import { useThemeStore } from '../stores/themeStore';

// ─── Screen ───

export function Screen({
  children,
  scroll = true,
  contentStyle,
}: PropsWithChildren<{ scroll?: boolean; contentStyle?: ViewStyle }>) {
  const { colors } = useAppTheme();
  const body = (
    <View style={[styles.screenContent, contentStyle]}>
      {/* Ambient glow at top */}
      <View style={[styles.ambientGlow, { backgroundColor: `${colors.primary}08` }]} />
      {children}
    </View>
  );
  return scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.screen, { backgroundColor: colors.background }]}
    >
      {body}
    </ScrollView>
  ) : (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>{body}</View>
  );
}

// ─── App Header ───

export function AppHeader({
  title,
  subtitle,
  eyebrow,
  back = false,
  right,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  back?: boolean;
  right?: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.header}>
      <View style={styles.headerTitleRow}>
        {back && (
          <IconButton
            icon="arrow-back"
            label="Go back"
            onPress={() => router.back()}
          />
        )}
        <View style={[styles.flex, styles.headerCopy]}>
          {eyebrow && (
            <Text style={[styles.headerEyebrow, { color: colors.gold }]}>
              {eyebrow}
            </Text>
          )}
          <Text numberOfLines={2} ellipsizeMode="tail" style={[styles.title, { color: colors.cream }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.secondary }]}>{subtitle}</Text>
          )}
          {/* Gold accent underline */}
          <View
            style={[styles.headerAccent, { backgroundColor: colors.gold, opacity: 0.4 }]}
          />
        </View>
        {right && <View style={styles.headerRight}>{right}</View>}
      </View>
    </View>
  );
}

// ─── Button ───

export function Button({
  label,
  variant = 'primary',
  loading,
  icon,
  ...props
}: PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useAppTheme();
  const haptics = useThemeStore((s) => s.haptics);

  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isGhost = variant === 'ghost';

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      disabled={props.disabled || loading}
      onPress={(event) => {
        if (haptics) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        props.onPress?.(event);
      }}
      style={({ pressed }) => [
        styles.button,
        isPrimary && { backgroundColor: colors.gold },
        isDanger && { backgroundColor: colors.error },
        variant === 'secondary' && {
          backgroundColor: colors.surface,
          borderColor: colors.gold,
          borderWidth: 1.5,
        },
        isGhost && {
          backgroundColor: 'transparent',
          borderWidth: 0,
        },
        props.style as ViewStyle,
        {
          opacity: props.disabled || loading ? 0.4 : pressed ? 0.8 : 1,
          transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isGhost ? colors.gold : '#FFFFFF'} />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={19}
              color={isPrimary || isDanger ? '#FFFFFF' : isGhost ? colors.gold : colors.gold}
            />
          )}
          <Text
            style={[
              styles.buttonText,
              {
                color:
                  isPrimary || isDanger
                    ? '#FFFFFF'
                    : isGhost
                      ? colors.gold
                      : colors.cream,
              },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

// ─── Icon Button ───

export function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={[
        styles.iconButton,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Ionicons name={icon} size={21} color={colors.cream} />
    </Pressable>
  );
}

// ─── Card ───

export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  const { colors, dark } = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowOpacity: dark ? 0 : 0.12,
          shadowColor: '#0A0618',
        },
        style,
      ]}
    >
      {/* Subtle inner gold glow at top */}
      <View
        style={[
          styles.cardShine,
          {
            backgroundColor: `${colors.gold}06`,
            borderColor: `${colors.gold}08`,
          },
        ]}
      />
      {children}
    </View>
  );
}

// ─── Player Avatar ───

export function PlayerAvatar({
  name,
  size = 44,
  accent,
}: {
  name: string;
  size?: number;
  accent?: string;
}) {
  const { colors } = useAppTheme();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  const ringWidth = Math.max(2, size * 0.06);
  return (
    <View
      style={[
        styles.avatarRing,
        {
          width: size + ringWidth * 2,
          height: size + ringWidth * 2,
          borderRadius: (size + ringWidth * 2) / 2,
          borderColor: accent ? accent : colors.gold,
          borderWidth: ringWidth,
        },
      ]}
    >
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: accent ? accent : colors.primarySoft,
          },
        ]}
      >
        <Text
          style={{
            color: accent ? '#fff' : colors.gold,
            fontWeight: '800',
            fontSize: size * 0.34,
            letterSpacing: letterSpacing.wide,
          }}
        >
          {initials || '?'}
        </Text>
      </View>
    </View>
  );
}

// ─── Suit Icon ───

export function SuitIcon({
  suit,
  size = 28,
  color,
}: {
  suit: Suit;
  size?: number;
  color?: string;
}) {
  const { dark } = useAppTheme();
  const fill =
    color ??
    (suit === 'heart' || suit === 'diamond'
      ? '#C84040'
      : dark
        ? '#FAF5FF'
        : '#F5F0FF');

  if (suit === 'heart')
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path
          fill={fill}
          d="M32 56C18 45 7 36 7 22A13 13 0 0 1 30 14l2 3 2-3a13 13 0 0 1 23 8c0 14-11 23-25 34Z"
        />
      </Svg>
    );
  if (suit === 'diamond')
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path fill={fill} d="M32 4 55 32 32 60 9 32 32 4Z" />
      </Svg>
    );
  if (suit === 'spade')
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path
          fill={fill}
          d="M32 5C26 17 8 24 8 39c0 9 11 15 20 8-1 6-4 9-9 12h26c-5-3-8-6-9-12 9 7 20 1 20-8C56 24 38 17 32 5Z"
        />
      </Svg>
    );
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="18" r="13" fill={fill} />
      <Circle cx="19" cy="36" r="13" fill={fill} />
      <Circle cx="45" cy="36" r="13" fill={fill} />
      <Path
        fill={fill}
        d="M29 36h6c0 12 3 18 10 23H19c7-5 10-11 10-23Z"
      />
    </Svg>
  );
}

// ─── Gold Suit Icon (decorative) ───

export function GoldSuitIcon({
  suit,
  size = 24,
}: {
  suit: Suit;
  size?: number;
}) {
  return <SuitIcon suit={suit} size={size} color="#D4A843" />;
}

// ─── Suit Row ───

export function SuitRow({ size = 26 }: { size?: number }) {
  return (
    <View style={styles.suitRow}>
      {(['spade', 'diamond', 'flower', 'heart'] as Suit[]).map((suit) => (
        <GoldSuitIcon key={suit} suit={suit} size={size} />
      ))}
    </View>
  );
}

// ─── Badge ───

export function Badge({
  label,
  tone = 'primary',
}: {
  label: string;
  tone?: 'primary' | 'success' | 'warning' | 'error' | 'neutral' | 'gold';
}) {
  const { colors } = useAppTheme();
  const toneColor =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
        ? colors.warning
        : tone === 'error'
          ? colors.error
          : tone === 'neutral'
            ? colors.secondary
            : tone === 'gold'
              ? colors.gold
              : colors.primary;
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${toneColor}15`,
          borderColor: `${toneColor}25`,
          borderWidth: 1,
        },
      ]}
    >
      <Text
        style={{
          color: toneColor,
          fontSize: 11,
          fontWeight: '800',
          letterSpacing: letterSpacing.wide,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export const GameModeBadge = ({ mode }: { mode: GameMode }) => (
  <Badge label={mode === 'rated' ? 'RATED' : 'CASUAL'} tone={mode === 'rated' ? 'gold' : 'success'} />
);

// ─── Offline Draft Banner ───

export function OfflineDraftBanner() {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.offline,
        {
          backgroundColor: `${colors.warning}12`,
          borderColor: `${colors.warning}40`,
        },
      ]}
    >
      <Ionicons name="cloud-offline-outline" size={20} color={colors.warning} />
      <View style={styles.flex}>
        <Text style={{ color: colors.cream, fontWeight: '800' }}>Offline draft</Text>
        <Text style={{ color: colors.secondary, fontSize: 12 }}>
          Your entries are saved locally. They are not committed yet.
        </Text>
      </View>
    </View>
  );
}

// ─── Empty State ───

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <Card style={styles.empty}>
      {/* Decorative gold diamond */}
      <View
        style={[
          styles.diamondShape,
          {
            backgroundColor: `${colors.gold}15`,
            borderColor: `${colors.gold}30`,
          },
        ]}
      >
        <Text style={{ color: colors.gold, fontSize: 20 }}>♠</Text>
      </View>
      <Text style={[styles.sectionTitle, { color: colors.cream }]}>{title}</Text>
      <Text style={[styles.centerText, { color: colors.secondary }]}>{message}</Text>
      {action}
    </Card>
  );
}

// ─── Error State ───

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <EmptyState
      title="Something went wrong"
      message={message}
      action={retry ? <Button label="Try again" variant="secondary" onPress={retry} /> : undefined}
    />
  );
}

// ─── Skeleton Row ───

export function SkeletonRow() {
  const { colors } = useAppTheme();
  return <View style={[styles.skeleton, { backgroundColor: colors.elevated }]} />;
}

// ─── Leaderboard Podium ───

export function LeaderboardPodium({ entries }: { entries: LeaderboardEntry[] }) {
  const { colors } = useAppTheme();
  const ordered = [entries[1], entries[0], entries[2]];
  return (
    <View style={styles.podium}>
      {ordered.map((entry, i) =>
        entry ? (
          <View key={entry.uid} style={[styles.podiumItem, i === 1 && { transform: [{ translateY: -22 }] }]}>
            {/* Crown for #1 */}
            {i === 1 && (
              <Text style={{ color: colors.gold, fontSize: 22, marginBottom: -4 }}>♛</Text>
            )}
            <View
              style={{
                borderWidth: 3,
                borderColor:
                  i === 1 ? colors.gold : i === 0 ? '#A8B4C0' : '#C08040',
                borderRadius: 40,
              }}
            >
              <PlayerAvatar name={entry.displayName} size={58} />
            </View>
            <Text
              numberOfLines={1}
              style={{
                color: colors.cream,
                fontWeight: '800',
                marginTop: 7,
                letterSpacing: letterSpacing.normal,
              }}
            >
              {entry.displayName}
            </Text>
            <Text
              style={{
                color: i === 1 ? colors.gold : colors.primary,
                fontWeight: '900',
                fontSize: 18,
              }}
            >
              {entry.rating}
            </Text>
          </View>
        ) : (
          <View key={i} style={styles.podiumItem} />
        ),
      )}
    </View>
  );
}

// ─── Leaderboard Row ───

export function LeaderboardRow({
  entry,
  rank,
  current,
}: {
  entry: LeaderboardEntry;
  rank: number;
  current?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Card
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderColor: current ? colors.gold : colors.border,
        ...(current && { backgroundColor: `${colors.gold}08` }),
      }}
    >
      <Text
        style={{
          color: rank <= 3 ? colors.gold : colors.secondary,
          fontWeight: '900',
          width: 30,
          fontSize: 16,
          letterSpacing: letterSpacing.wide,
        }}
      >
        #{rank}
      </Text>
      <PlayerAvatar name={entry.displayName} />
      <View style={styles.flex}>
        <Text style={{ color: colors.cream, fontWeight: '800' }}>{entry.displayName}</Text>
        <Text style={{ color: colors.secondary, fontSize: 12 }}>
          @{entry.username} · {entry.wins} wins
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text
          style={{
            color: colors.gold,
            fontSize: 20,
            fontWeight: '900',
          }}
        >
          {entry.rating}
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 10, letterSpacing: letterSpacing.wide }}>
          RATING
        </Text>
      </View>
    </Card>
  );
}

// ─── Section Title ───

export function SectionTitle({ children }: PropsWithChildren) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionTitleRow}>
      <View style={[styles.sectionTitleBar, { backgroundColor: colors.gold }]} />
      <Text style={[styles.sectionTitle, { color: colors.cream }]}>{children}</Text>
    </View>
  );
}

// ══════════════════════════════════════════
//  STYLES
// ══════════════════════════════════════════

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
  },
  screenContent: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: spacing.md,
    paddingBottom: 56,
    gap: spacing.md,
    position: 'relative' as const,
    overflow: 'hidden' as const,
  },
  ambientGlow: {
    position: 'absolute' as const,
    top: -120,
    left: '20%',
    right: '20%',
    height: 260,
    borderRadius: 180,
    opacity: 0.5,
    pointerEvents: 'box-none' as const,
  },
  flex: { flex: 1 },

  // Header
  header: {
    paddingTop: 8,
    marginBottom: 8,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  headerCopy: {
    minWidth: 0,
    paddingTop: 2,
  },
  headerEyebrow: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: letterSpacing.ultraWide,
    marginBottom: 5,
  },
  headerRight: {
    marginTop: 2,
    flexShrink: 0,
    maxWidth: 108,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: letterSpacing.tight,
  },
  subtitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  headerAccent: {
    height: 2,
    width: 40,
    borderRadius: 1,
    marginTop: 9,
  },

  // Button
  button: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 0,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    shadowColor: '#D4A843',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    shadowOpacity: 0,
    elevation: 2,
  },
  buttonText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    letterSpacing: letterSpacing.wide,
  },

  // Icon Button
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Card
  card: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#0A0618',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 2,
    overflow: 'hidden' as const,
  },
  cardShine: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    borderBottomWidth: 1,
  },

  // Avatar
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Suit Row
  suitRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Badge
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },

  // Offline
  offline: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
  },

  // Empty State
  empty: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 32,
  },
  diamondShape: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  centerText: {
    fontFamily: fonts.medium,
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 420,
  },

  // Skeleton
  skeleton: {
    height: 76,
    borderRadius: radius.md,
    opacity: 0.5,
  },

  // Podium
  podium: {
    flexDirection: 'row',
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 28,
  },
  podiumItem: {
    flex: 1,
    alignItems: 'center',
  },

  // Section Title
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitleBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
  sectionTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 17,
    letterSpacing: letterSpacing.normal,
    textTransform: 'uppercase' as const,
  },
});
