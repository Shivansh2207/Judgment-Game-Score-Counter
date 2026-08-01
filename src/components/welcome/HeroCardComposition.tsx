import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { ThemeColors } from '../../theme';

function PlayingCard({
  width,
  height,
  suit,
  center = false,
  colors,
}: {
  width: number;
  height: number;
  suit: 'spade' | 'heart' | 'diamond' | 'flower';
  center?: boolean;
  colors: ThemeColors;
}) {
  const gradientId = `welcome-card-${suit}-${center ? 'center' : 'side'}`;
  const suitColor = suit === 'heart' ? '#E7818F' : suit === 'diamond' ? '#E6B85A' : colors.cream;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 170" accessible={false}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={center ? colors.primarySoft : colors.surface} />
          <Stop offset="1" stopColor={center ? colors.elevated : colors.primarySoft} />
        </LinearGradient>
      </Defs>
      <Rect x="1" y="1" width="118" height="168" rx="17" fill={`url(#${gradientId})`} stroke={center ? `${colors.gold}A0` : `${colors.cream}22`} strokeWidth={center ? 1.8 : 1.2} />
      <Rect x="9" y="9" width="102" height="152" rx="12" fill="none" stroke={`${colors.cream}10`} strokeWidth="1" />
      {center ? (
        <>
          <SvgText x="18" y="30" fill={colors.gold} fontSize="13" fontWeight="800">A</SvgText>
          <SvgText x="18" y="45" fill={suitColor} fontSize="15">♠</SvgText>
          <G transform="translate(60 90) scale(1.15)">
            <Path fill={colors.cream} d="M0-38C-10-18-32-10-32 8c0 11 12 18 24 10-1 8-5 13-12 17h40c-7-4-11-9-12-17 12 8 24 1 24-10C32-10 10-18 0-38Z" />
            <Path fill={colors.gold} d="M-20-19-15-34-6-23 0-40 6-23 15-34 20-19Z" />
            <Path fill={colors.gold} d="M-20-19h40v6h-40z" />
          </G>
          <SvgText x="102" y="149" fill={suitColor} fontSize="15" textAnchor="end">♠</SvgText>
          <SvgText x="102" y="135" fill={colors.gold} fontSize="13" fontWeight="800" textAnchor="end">A</SvgText>
        </>
      ) : (
        <SvgText x="60" y="103" fill={suitColor} fontSize="55" textAnchor="middle">{suit === 'heart' ? '♥' : suit === 'diamond' ? '♦' : '♣'}</SvgText>
      )}
    </Svg>
  );
}

export function HeroCardComposition({ colors }: { colors: ThemeColors }) {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(460, Math.max(280, width - 44));
  const reducedMotion = useReducedMotion();
  const cardWidth = Math.min(104, Math.max(84, contentWidth * 0.27));
  const centerWidth = cardWidth + 12;
  const leftY = useSharedValue(24);
  const centerY = useSharedValue(24);
  const rightY = useSharedValue(24);
  const leftOpacity = useSharedValue(0);
  const centerOpacity = useSharedValue(0);
  const rightOpacity = useSharedValue(0);
  const drift = useSharedValue(0);

  useEffect(() => {
    leftY.value = withDelay(90, withTiming(0, { duration: 620 }));
    centerY.value = withDelay(180, withTiming(0, { duration: 620 }));
    rightY.value = withDelay(270, withTiming(0, { duration: 620 }));
    leftOpacity.value = withDelay(90, withTiming(1, { duration: 480 }));
    centerOpacity.value = withDelay(180, withTiming(1, { duration: 480 }));
    rightOpacity.value = withDelay(270, withTiming(1, { duration: 480 }));
    if (!reducedMotion) {
      drift.value = withRepeat(withSequence(withTiming(-4, { duration: 1800 }), withTiming(4, { duration: 1800 })), -1, true);
    }
  }, [centerOpacity, centerY, drift, leftOpacity, leftY, reducedMotion, rightOpacity, rightY]);

  const leftStyle = useAnimatedStyle(() => ({ opacity: leftOpacity.value, transform: [{ translateY: leftY.value + drift.value * 0.35 }, { rotate: '-8deg' }] }));
  const centerStyle = useAnimatedStyle(() => ({ opacity: centerOpacity.value, transform: [{ translateY: centerY.value + drift.value * 0.18 }] }));
  const rightStyle = useAnimatedStyle(() => ({ opacity: rightOpacity.value, transform: [{ translateY: rightY.value + drift.value * 0.28 }, { rotate: '8deg' }] }));

  return (
    <View accessible={false} style={styles.wrapper}>
      <View style={[styles.halo, { backgroundColor: `${colors.primary}24` }]} />
      <Animated.View style={[styles.card, { left: contentWidth / 2 - cardWidth - 26, top: 38 }, leftStyle]}>
        <PlayingCard width={cardWidth} height={cardWidth * 1.42} suit="heart" colors={colors} />
      </Animated.View>
      <Animated.View style={[styles.card, { left: contentWidth / 2 - centerWidth / 2, top: 8, zIndex: 2 }, centerStyle]}>
        <PlayingCard width={centerWidth} height={centerWidth * 1.42} suit="spade" center colors={colors} />
      </Animated.View>
      <Animated.View style={[styles.card, { left: contentWidth / 2 + 26, top: 38 }, rightStyle]}>
        <PlayingCard width={cardWidth} height={cardWidth * 1.42} suit="diamond" colors={colors} />
      </Animated.View>
      <Text accessibilityLabel="Rounds tracked automatically" style={[styles.roundValue, { color: colors.gold }]}>10 → 1</Text>
      <Text style={[styles.roundLabel, { color: colors.secondary }]}>Rounds tracked automatically</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 252,
    width: '100%',
    alignItems: 'center',
    position: 'relative',
  },
  halo: {
    position: 'absolute',
    top: 16,
    width: 218,
    height: 176,
    borderRadius: 140,
    opacity: 0.7,
  },
  card: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 7,
  },
  roundValue: {
    position: 'absolute',
    bottom: 24,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 20,
    letterSpacing: 0.4,
  },
  roundLabel: {
    position: 'absolute',
    bottom: 7,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 11,
  },
});
