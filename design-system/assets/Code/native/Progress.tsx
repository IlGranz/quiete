import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { D, qEase, qFont, qText, R, S, useQ } from './theme';
import { qClay, QClayInset } from './clay';

/* ---------------------------------------------------------------- Progress */

/** How far something has come: a sunken 10px track with an accent fill that grows to the new value in
 *  dur-slow with ease-settle. `value` is 0 to 1; leave it out and the bar is indeterminate (a calm
 *  band slides along; with reduced motion it stays still at half). `label` is the accessible name
 *  and, with `showValue`, the percentage appears next to it. */
export function QProgress({ value, label, showValue }: { value?: number; label: string; showValue?: boolean }) {
  const { c, reduce } = useQ();
  const [w, setW] = useState(0);
  const known = value !== undefined;
  const v = Math.min(1, Math.max(0, value ?? 0));
  const fill = useSharedValue(v);
  const slide = useSharedValue(0);
  useEffect(() => {
    fill.value = reduce ? v : withTiming(v, { duration: D.slow, easing: qEase.settle });
  }, [v, reduce, fill]);
  useEffect(() => {
    if (known || reduce) { slide.value = 0; return; }
    slide.value = withRepeat(withTiming(1, { duration: D.gentle * 3, easing: qEase.glide }), -1, false);
  }, [known, reduce, slide]);
  const bar = useAnimatedStyle(() => (known
    ? { width: w * fill.value }
    : reduce
      ? { width: w * 0.5 }
      : { width: w * 0.35, transform: [{ translateX: -w * 0.35 + slide.value * w * 1.35 }] }));
  const track = qClay(c.shadowClayPressed);
  const pct = Math.round(v * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={known ? { min: 0, max: 100, now: pct } : { text: label }}
      style={{ gap: S[2] }}
    >
      {showValue && known ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[qText.caption, { color: c.inkMuted, flexShrink: 1 }]}>{label}</Text>
          <Text style={[qText.caption, qFont('700'), { color: c.ink, fontVariant: ['tabular-nums'] }]}>{pct}%</Text>
        </View>
      ) : null}
      <View
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        style={[{ height: 10, borderRadius: R.full, overflow: 'hidden', backgroundColor: c.surfaceSunken }, track.outer]}
      >
        <QClayInset shadow={track.inset} radius={R.full} />
        <Animated.View style={[{ height: 10, borderRadius: R.full, backgroundColor: c.accent }, bar]} />
      </View>
    </View>
  );
}
