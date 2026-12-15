import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { D, qEase, R, S, useQ } from './theme';

/** Loading rows whose shape is known: blocks on surface-sunken that breathe (opacity 0.55 to 1 in
 *  dur-gentle, ease-soft), each row a little later than the one above, so a slow wave runs down the
 *  list. `box`: a 28px square at the start of each row, like a QCheckRow. Still with reduced motion. `label` is what a screen reader says (default: strings.loading). */
export function QSkeleton({ rows = 6, box, label }: { rows?: number; box?: boolean; label?: string }) {
  const { strings } = useQ();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label ?? strings.loading} accessibilityState={{ busy: true }} importantForAccessibility="yes" style={{ gap: S[3] }}>
      {Array.from({ length: rows }, (_, i) => <SkeletonRow key={i} i={i} box={box} />)}
    </View>
  );
}
function SkeletonRow({ i, box }: { i: number; box?: boolean }) {
  const { c, reduce } = useQ();
  const v = useSharedValue(0.55);
  useEffect(() => {
    if (reduce) return;
    v.value = withRepeat(withSequence(
      withTiming(0.55, { duration: i * 120 }),
      withTiming(1, { duration: D.gentle, easing: qEase.soft }),
      withTiming(0.55, { duration: D.gentle, easing: qEase.soft }),
    ), -1, false);
  }, [i, reduce, v]);
  const a = useAnimatedStyle(() => ({ opacity: v.value }));
  return (
    <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ flexDirection: 'row', alignItems: 'center', gap: S[3], height: 56 }, a]}>
      {box ? <View style={{ width: 28, height: 28, borderRadius: R.sm, backgroundColor: c.surfaceSunken }} /> : null}
      <View style={{ flex: 1, height: 16, borderRadius: R.full, backgroundColor: c.surfaceSunken, marginRight: i % 2 ? S[8] : S[4] }} />
    </Animated.View>
  );
}
