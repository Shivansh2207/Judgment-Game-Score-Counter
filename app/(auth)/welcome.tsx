import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen, SuitIcon, SuitRow } from '../../src/components';
import { JudgmentLogo } from '../../src/components/JudgmentLogo';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { fonts, letterSpacing } from '../../src/theme';

export default function WelcomeScreen() {
  const { colors } = useAppTheme();
  return (
    <Screen contentStyle={styles.content}>
      {/* Ambient decorative glow */}
      <View style={[styles.topGlow, { backgroundColor: `${colors.primary}10` }]} />

      <View style={styles.hero}>
        {/* Royal Spade Logo */}
        <View style={styles.logoContainer}>
          <View
            style={[
              styles.logoRing,
              {
                borderColor: `${colors.gold}25`,
                backgroundColor: `${colors.gold}08`,
              },
            ]}
          >
            <View style={styles.logoInner}>
              <JudgmentLogo size={100} showCard />
            </View>
          </View>
        </View>

        {/* Brand */}
        <View style={styles.brandRow}>
          <Text
            style={[styles.brandTitle, { color: colors.cream }]}
          >
            Judgment
          </Text>
          <Text style={[styles.brandSub, { color: colors.gold }]}>
            Scorekeeper
          </Text>
        </View>

        {/* Tagline */}
        <Text
          style={[styles.tagline, { color: colors.secondary }]}
        >
          Keep score. Call your judgment. Rule the table.
        </Text>

        {/* Ornamental suit divider */}
        <View style={styles.ornamentalRow}>
          <View
            style={[
              styles.ornamentalLine,
              { backgroundColor: `${colors.gold}20` },
            ]}
          />
          <View style={styles.ornamentalSuits}>
            <SuitIcon suit="heart" size={14} color={colors.gold} />
            <Text
              style={{
                color: colors.gold,
                fontSize: 16,
                marginHorizontal: 6,
              }}
            >
              ♛
            </Text>
            <SuitIcon suit="spade" size={14} color={colors.gold} />
          </View>
          <View
            style={[
              styles.ornamentalLine,
              { backgroundColor: `${colors.gold}20` },
            ]}
          />
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          label="Create account"
          onPress={() => router.push('/(auth)/sign-up')}
        />
        <Button
          label="Sign in"
          variant="secondary"
          onPress={() => router.push('/(auth)/sign-in')}
        />
        <Text style={[styles.note, { color: colors.secondary }]}>
          For the physical card game. No virtual cards, betting, or gambling.
        </Text>
        <SuitRow size={20} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    minHeight: 780,
    justifyContent: 'space-between',
    paddingTop: 60,
  },
  topGlow: {
    position: 'absolute',
    top: -100,
    left: '15%',
    right: '15%',
    height: 300,
    borderRadius: 200,
    opacity: 0.6,
  },
  hero: {
    alignItems: 'center',
    gap: 22,
  },
  logoContainer: {
    marginBottom: 8,
  },
  logoRing: {
    width: 200,
    height: 280,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInner: {
    transform: [{ rotate: '-3deg' }],
  },
  brandRow: {
    alignItems: 'center',
    gap: 0,
  },
  brandTitle: {
    fontSize: 46,
    lineHeight: 48,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: letterSpacing.tight,
    fontFamily: fonts.display,
  },
  brandSub: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: letterSpacing.ultraWide,
    fontFamily: fonts.extraBold,
    marginTop: -2,
  },
  tagline: {
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
    maxWidth: 320,
    fontFamily: fonts.medium,
  },
  ornamentalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    width: '60%',
  },
  ornamentalLine: {
    flex: 1,
    height: 1,
  },
  ornamentalSuits: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actions: {
    gap: 12,
    alignItems: 'center',
    paddingBottom: 20,
  },
  note: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    fontFamily: fonts.medium,
    maxWidth: 300,
  },
});
