import React, { useEffect, useRef } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { D, qEase, R, useQ } from './theme';

/* ---------------------------------------------------------------- Halo */
const HALO_REST = 0.3;
/** "#rrggbb" -> "rgba(r, g, b, a)". */
function hexAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
/** The Halo: wrap a card whose task can be completed (all the sets of an exercise, every item
 *  of a list). When `on` turns true an accent glow breathes in behind it (dur-slow, ease-soft),
 *  then settles into a faint steady halo (dur-gentle, ease-fluid); when it turns false the glow
 *  fades out (dur-base). Mounted already on, it shows the settled halo with no breath; with
 *  reduced motion it just switches. radius: the card's corner radius.
 *  strength: multiplies the glow's alpha (default 1); keep it between 0.5 and 1.5, a touch, not a new effect. */
export function QHalo({ on, radius = R.lg, strength = 1, children, style }: {
  on: boolean;
  radius?: number;
  strength?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c, reduce } = useQ();
  const glow = useSharedValue(on ? HALO_REST : 0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!on) glow.value = reduce ? 0 : withTiming(0, { duration: D.base, easing: qEase.fluid });
    else if (reduce) glow.value = HALO_REST;
    else glow.value = withSequence(
      withTiming(1, { duration: D.slow, easing: qEase.soft }),
      withTiming(HALO_REST, { duration: D.gentle, easing: qEase.fluid }),
    );
  }, [on, reduce, glow]);
  const a = useAnimatedStyle(() => ({ opacity: glow.value }));
  return (
    <View style={style}>
      <Animated.View
        pointerEvents="none"
        style={[
          { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, backgroundColor: c.surface },
          { boxShadow: `0 0 32px 6px ${hexAlpha(c.accent, Math.min(1, 0.55 * strength))}` } as ViewStyle,
          a,
        ]}
      />
      {children}
    </View>
  );
}
