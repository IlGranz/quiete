import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qFont, qText, R, S, useQ } from './theme';
import { QClayInset } from './clay';
import { DISABLED, qChoice } from './choice';

/* ---------------------------------------------------------------- Radio */

/** The round mark of a radio: 28px, the qChoice look; on, an accent-ink dot settles in. Like QCheck it
 *  is only the drawing: use QRadioGroup, which puts it in a row. */
export function QRadio({ on, disabled }: { on: boolean; disabled?: boolean }) {
  const { c, reduce } = useQ();
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    v.value = reduce ? (on ? 1 : 0) : withTiming(on ? 1 : 0, { duration: D.base, easing: qEase.settle });
  }, [on, reduce, v]);
  const dot = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 2), transform: [{ scale: 0.3 + 0.7 * v.value }] }));
  const look = qChoice(c, on);
  return (
    <View style={[{ width: 28, height: 28, borderRadius: R.full, alignItems: 'center', justifyContent: 'center' }, look.box, disabled ? DISABLED : look.clay.outer]}>
      <QClayInset shadow={disabled ? null : look.clay.inset} radius={R.full} />
      <Animated.View style={[{ width: 12, height: 12, borderRadius: R.full, backgroundColor: qChoice(c, true).ink }, dot]} />
    </View>
  );
}

export type QRadioOption = { value: string; label: string; meta?: string; disabled?: boolean };

/** One choice among a few, all visible at once (up to about six; more belong in a QSelect). Each row is
 *  the whole touch target (at least 56px), with the dot on the left and the label next to it. `label`
 *  names the group for screen readers. */
export function QRadioGroup({ options, value, onChange, label, disabled }: {
  options: QRadioOption[];
  value: string | null;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
}) {
  const { c, haptic } = useQ();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o, i) => {
        const on = o.value === value;
        const off = disabled || o.disabled;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ checked: on, disabled: !!off }}
            disabled={off}
            onPress={() => { if (!on) { haptic('light'); onChange(o.value); } }}
            style={({ pressed }) => ({
              minHeight: 56,
              flexDirection: 'row',
              alignItems: 'center',
              gap: S[4],
              borderBottomWidth: i === options.length - 1 ? 0 : 1,
              borderBottomColor: c.line,
              opacity: pressed && !off ? 0.8 : 1,
            })}
          >
            <QRadio on={on} disabled={off} />
            <View style={{ flex: 1, opacity: off ? 0.4 : 1 }}>
              <Text style={[qText.body, qFont('600'), { color: c.ink }]}>{o.label}</Text>
              {o.meta ? <Text style={[qText.caption, { color: c.inkMuted }]}>{o.meta}</Text> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
