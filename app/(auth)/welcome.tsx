import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../../src/components';
import { HeroCardComposition } from '../../src/components/welcome/HeroCardComposition';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useThemeStore } from '../../src/stores/themeStore';
import { fonts, letterSpacing } from '../../src/theme';

function WelcomeAction({
  label,
  icon,
  primary,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  primary?: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const haptics = useThemeStore((state) => state.haptics);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        if (haptics) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        styles.action,
        {
          backgroundColor: primary ? colors.gold : `${colors.surface}CC`,
          borderColor: primary ? `${colors.gold}B8` : `${colors.cream}20`,
          opacity: pressed ? 0.86 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <Text style={[styles.actionText, { color: primary ? colors.background : colors.cream }]}>{label}</Text>
      <View style={[styles.actionIcon, { backgroundColor: primary ? `${colors.background}18` : `${colors.cream}0D` }]}>
        <Ionicons name={icon} size={18} color={primary ? colors.background : colors.gold} />
      </View>
    </Pressable>
  );
}

function FeatureStrip({ colors }: { colors: ReturnType<typeof useAppTheme>['colors'] }) {
  const features: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
    { icon: 'flash-outline', label: 'Fast setup' },
    { icon: 'stats-chart-outline', label: 'Live scoring' },
    { icon: 'trophy-outline', label: 'Global ranks' },
  ];
  return (
    <View style={[styles.featureStrip, { borderColor: `${colors.cream}14`, backgroundColor: `${colors.surface}80` }]}>
      {features.map((feature, index) => (
        <View key={feature.label} style={styles.featureItem}>
          <Ionicons name={feature.icon} size={16} color={colors.gold} />
          <Text style={[styles.featureLabel, { color: colors.secondary }]}>{feature.label}</Text>
          {index < features.length - 1 && <View style={[styles.featureDivider, { backgroundColor: `${colors.cream}18` }]} />}
        </View>
      ))}
    </View>
  );
}

export default function WelcomeScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Screen contentStyle={{ ...styles.content, paddingTop: Math.max(12, insets.top + 8), paddingBottom: Math.max(20, insets.bottom + 16) }}>
      <View style={[styles.backgroundGlow, { backgroundColor: `${colors.primary}15` }]} />
      <View style={[styles.backgroundGoldGlow, { backgroundColor: `${colors.gold}08` }]} />

      <View style={styles.header}>
        <View style={[styles.logoTile, { backgroundColor: `${colors.surface}E8`, borderColor: `${colors.gold}38` }]}>
          <Image accessibilityLabel="Judgment Scorekeeper logo" source={require('../../assets/app-icon.png')} style={styles.logoImage} />
        </View>
        <View style={styles.brandCopy}>
          <Text style={[styles.brandLabel, { color: colors.gold }]}>JUDGMENT</Text>
          <Text style={[styles.brandName, { color: colors.cream }]}>Scorekeeper</Text>
        </View>
        <View style={[styles.readyPill, { backgroundColor: `${colors.success}12`, borderColor: `${colors.success}35` }]}>
          <View style={[styles.readyDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.readyText, { color: colors.success }]}>READY</Text>
        </View>
      </View>

      <HeroCardComposition colors={colors} />

      <View style={styles.message}>
        <Text style={[styles.headline, { color: colors.cream }]}>Call it.{`\n`}Track it.{`\n`}<Text style={{ color: colors.gold }}>Win the table.</Text></Text>
        <Text style={[styles.supporting, { color: colors.secondary }]}>Judgments, hukum, rounds and scores—{`\n`}handled while you stay in the game.</Text>
      </View>

      <FeatureStrip colors={colors} />

      <View style={styles.actions}>
        <WelcomeAction label="Get started" icon="arrow-forward" primary onPress={() => router.push('/(auth)/sign-up')} />
        <WelcomeAction label="I already have an account" icon="log-in-outline" onPress={() => router.push('/(auth)/sign-in')} />
        <View style={styles.trustRow}>
          <Ionicons name="shield-checkmark-outline" size={15} color={colors.secondary} />
          <Text style={[styles.trustText, { color: colors.secondary }]}>Secure accounts · Private games · No betting</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    minHeight: 720,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 22,
    gap: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundGlow: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 240,
    top: -170,
    left: '12%',
  },
  backgroundGoldGlow: {
    position: 'absolute',
    width: 260,
    height: 200,
    borderRadius: 180,
    bottom: 0,
    right: -120,
  },
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  logoTile: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 46,
    height: 46,
  },
  brandCopy: {
    flex: 1,
    gap: 1,
  },
  brandLabel: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 2.3,
  },
  brandName: {
    fontFamily: fonts.extraBold,
    fontSize: 21,
    lineHeight: 26,
  },
  readyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  readyDot: {
    width: 6,
    height: 6,
    borderRadius: 6,
  },
  readyText: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.1,
  },
  message: {
    gap: 11,
    paddingHorizontal: 1,
  },
  headline: {
    fontFamily: fonts.extraBold,
    fontSize: 40,
    lineHeight: 43,
    letterSpacing: -0.8,
  },
  supporting: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  featureStrip: {
    minHeight: 49,
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  featureItem: {
    flex: 1,
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    position: 'relative',
  },
  featureDivider: {
    position: 'absolute',
    right: 0,
    height: 22,
    width: 1,
  },
  featureLabel: {
    fontFamily: fonts.semibold,
    fontSize: 9,
  },
  actions: {
    gap: 11,
    marginTop: 'auto',
  },
  action: {
    minHeight: 56,
    borderRadius: 17,
    borderWidth: 1,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionText: {
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustRow: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  trustText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    textAlign: 'center',
  },
});
