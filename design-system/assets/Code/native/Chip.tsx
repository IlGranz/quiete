import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qFont, qText, R, S, useQ } from './theme';
import { QClayInset } from './clay';
import { QPressable } from './Pressable';
import { DISABLED, qChoice } from './choice';
import { DrawnCheck } from './icons';

/* ---------------------------------------------------------------- Chip */

/** A filter or a choice. Its look comes from qChoice; on, accent-soft spreads like a drop from
 *  where the finger touched. Drawn 40px tall, touchable on 44px.
 *  A long label wraps inside the chip instead of being cut. */
export function QChip({ label, on, onPress, disabled }: { label: string; on: boolean; onPress: () => void; disabled?: boolean }) {
  const { c, reduce } = useQ();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    v.value = reduce ? (on ? 1 : 0) : withTiming(on ? 1 : 0, { duration: D.slow, easing: qEase.soft });
  }, [on, reduce, v]);
  const off = qChoice(c, false), sel = qChoice(c, true), look = on ? sel : off;
  const x = at?.x ?? size.w / 2, y = at?.y ?? size.h / 2;
  const reach = Math.hypot(Math.max(x, size.w - x), Math.max(y, size.h - y)) * 1.1;
  const drop = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }));
  const check = useAnimatedStyle(() => ({ width: 16 * v.value, marginRight: 6 * v.value }));
  return (
    <QPressable
      onPress={onPress}
      onTouchAt={setAt}
      disabled={disabled}
      selected={on}
      hitSlop={2}
      accessibilityLabel={label}
      frame={{ alignSelf: 'flex-start', maxWidth: '100%' }}
      style={[
        { minHeight: 40, paddingHorizontal: S[4], borderRadius: R.full, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', backgroundColor: off.box.backgroundColor },
        disabled ? DISABLED : look.clay.outer,
      ]}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} />
      <QClayInset shadow={disabled ? null : look.clay.inset} radius={R.full} />
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', left: x - reach, top: y - reach, width: reach * 2, height: reach * 2, borderRadius: reach, backgroundColor: sel.box.backgroundColor }, drop]}
      />
      <Animated.View style={[{ height: 16, overflow: 'hidden' }, check]}>
        <DrawnCheck color={sel.ink} size={16} progress={1} />
      </Animated.View>
      <Text style={[qText.callout, qFont('600'), { flexShrink: 1, fontSize: 14, lineHeight: 20, paddingVertical: S[2], color: look.ink }]}>{label}</Text>
    </QPressable>
  );
}
