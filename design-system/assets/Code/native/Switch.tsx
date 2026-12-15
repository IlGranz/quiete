import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, R, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import { DISABLED } from './choice';

/* ---------------------------------------------------------------- Switch */

/** Turns a setting on and off at once. The thumb stretches while pressed and settles on release. */
export function QSwitch({ value, onValueChange, label, disabled }: { value: boolean; onValueChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { c, reduce, haptic } = useQ();
  const on = useSharedValue(value ? 1 : 0);
  const press = useSharedValue(0);
  useEffect(() => {
    on.value = reduce ? (value ? 1 : 0) : withTiming(value ? 1 : 0, { duration: D.base, easing: qEase.settle });
  }, [value, reduce, on]);
  const trackClay = qClay(value ? c.shadowClayPressed : `${c.shadowClayPressed}, inset 0 0 0 1px ${c.lineStrong}`);
  const thumbClay = qClay(c.shadowClaySm);
  const thumb = useAnimatedStyle(() => ({
    width: 26 + 6 * press.value,
    transform: [{ translateX: on.value * (22 - 6 * press.value) }],
  }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={5}
      onPress={() => { haptic('light'); onValueChange(!value); }}
      onPressIn={() => { press.value = withTiming(1, { duration: D.quick, easing: qEase.soft }); }}
      onPressOut={() => { press.value = withTiming(0, { duration: D.base, easing: qEase.settle }); }}
      style={[
        { width: 56, height: 34, borderRadius: R.full, backgroundColor: value ? c.accent : c.surfaceSunken },
        disabled ? DISABLED : trackClay.outer,
      ]}
    >
      <QClayInset shadow={disabled ? null : trackClay.inset} radius={R.full} />
      <Animated.View
        style={[
          { position: 'absolute', top: 4, left: 4, height: 26, borderRadius: R.full, backgroundColor: c.surfaceRaised },
          disabled ? null : thumbClay.outer,
          thumb,
        ]}
      >
        <QClayInset shadow={disabled ? null : thumbClay.inset} radius={R.full} />
      </Animated.View>
    </Pressable>
  );
}
