import type { ReactElement } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop, ClipPath } from 'react-native-svg';
import { useAppTheme } from '../hooks/useAppTheme';

export function JudgmentLogo({
  size = 48,
  showCard = false,
  goldOnly = false,
}: {
  size?: number;
  /** Show a playing-card outline behind the spade */
  showCard?: boolean;
  /** Render the entire logo in gold (no purple) */
  goldOnly?: boolean;
}) {
  const { dark } = useAppTheme();
  const purpleMain = dark ? '#B8A0FF' : '#A78BFA';
  const purpleDark = dark ? '#7C5FCC' : '#7657FF';
  const goldMain = dark ? '#E0B84E' : '#D4A843';
  const goldLight = dark ? '#F0D070' : '#E8C86A';
  const goldDark = dark ? '#C49A2A' : '#B8922E';

  const gradientId = `judgLogo-${goldOnly ? 'gold' : 'main'}`;

  const gradientStops = (
    goldOnly ? (
      <>
        <Stop offset="0%" stopColor={goldLight} />
        <Stop offset="100%" stopColor={goldDark} />
      </>
    ) : (
      <>
        <Stop offset="0%" stopColor={goldLight} />
        <Stop offset="40%" stopColor={goldMain} />
        <Stop offset="100%" stopColor={purpleDark} />
      </>
    )
  ) as unknown as ReactElement[];

  return (
    <Svg width={size} height={showCard ? size * 1.4 : size} viewBox={showCard ? '0 0 100 140' : '0 0 100 100'}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          {gradientStops}
        </LinearGradient>
        {/* Subtle inner shadow gradient */}
        <LinearGradient id="judgLogo-shine" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.25" />
          <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      {showCard && (
        <G>
          {/* Card body */}
          <Rect
            x="5"
            y="5"
            width="90"
            height="130"
            rx="10"
            ry="10"
            fill={dark ? '#120E22' : '#1A1530'}
            stroke={`url(#${gradientId})`}
            strokeWidth="2"
          />
          {/* Card inner border */}
          <Rect
            x="12"
            y="12"
            width="76"
            height="116"
            rx="6"
            ry="6"
            fill="none"
            stroke={goldMain}
            strokeOpacity="0.15"
            strokeWidth="0.8"
          />
          {/* Corner suit indicators */}
          <G transform="translate(18, 22) scale(0.18)">
            <Path
              fill={goldMain}
              opacity="0.5"
              d="M32 5C26 17 8 24 8 39c0 9 11 15 20 8-1 6-4 9-9 12h26c-5-3-8-6-9-12 9 7 20 1 20-8C56 24 38 17 32 5Z"
            />
          </G>
          <G transform="translate(75, 112) scale(0.18) rotate(180, 32, 32)">
            <Path
              fill={goldMain}
              opacity="0.5"
              d="M32 5C26 17 8 24 8 39c0 9 11 15 20 8-1 6-4 9-9 12h26c-5-3-8-6-9-12 9 7 20 1 20-8C56 24 38 17 32 5Z"
            />
          </G>
        </G>
      )}

      {/* Main spade with crown */}
      <G transform={showCard ? 'translate(50, 72) scale(0.48)' : 'translate(50, 48) scale(0.44)'}>
        {/* Spade body */}
        <Path
          fill={`url(#${gradientId})`}
          d="M32 4C25 18 4 26 4 44c0 10 12 17 22 9-1 7-4 10-10 14h32c-6-4-9-7-10-14 10 8 22 1 22-9C60 26 39 18 32 4Z"
        />
        {/* Spade stem */}
        <Path
          fill={`url(#${gradientId})`}
          d="M27 48h10c0 14 4 22 12 28H15c8-6 12-14 12-28Z"
        />

        {/* Crown on top of spade */}
        <Path
          fill={goldMain}
          stroke={goldDark}
          strokeWidth="1"
          d="M14 22 L18 10 L24 18 L32 4 L40 18 L46 10 L50 22 Z"
        />
        {/* Crown band */}
        <Path
          fill={goldMain}
          d="M14 22 h36 v5 h-36 Z"
        />
        {/* Crown jewels */}
        <Circle cx="22" cy="20" r="2.2" fill={goldOnly ? goldDark : purpleMain} />
        <Circle cx="32" cy="16" r="2.5" fill={goldOnly ? goldDark : purpleMain} />
        <Circle cx="42" cy="20" r="2.2" fill={goldOnly ? goldDark : purpleMain} />

        {/* Shine overlay on spade */}
        <Path
          fill="url(#judgLogo-shine)"
          d="M32 4C25 18 4 26 4 44c0 10 12 17 22 9-1 7-4 10-10 14h32c-6-4-9-7-10-14 10 8 22 1 22-9C60 26 39 18 32 4Z"
        />
      </G>
    </Svg>
  );
}
