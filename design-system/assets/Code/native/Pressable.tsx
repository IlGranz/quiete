import React from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, useQ } from './theme';
import type { QHaptic } from './haptics';

/* ---------------------------------------------------------------- Press */

/** The Press: squashes (1.02 × 0.94) in dur-instant while the finger is down, puffs back with settle.
 *  A completed tap plays `haptic` (light by default; null for none). A touch that turns into a
 *  scroll never completes, so scrolling stays silent. */
export function QPressable({
  onPress, children, style, disabled, squash = [1.02, 0.94], onPressedChange, accessibilityLabel, accessibilityRole = 'button', checked, selected, busy, hitSlop, frame, onTouchAt, haptic: kind = 'light',
}: {
  onPress?: () => void;
  children: React.ReactNode;
  style?: React.ComponentProps<typeof Animated.View>['style'];
  disabled?: boolean;
  squash?: [number, number];
  onPressedChange?: (down: boolean) => void;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'tab' | 'switch' | 'checkbox' | 'radio' | 'none';
  /** For a switch or a checkbox: whether it is on. */
  checked?: boolean;
  /** For a choice (a chip): whether it is picked. */
  selected?: boolean;
  /** Whether the control is working (a loading button). */
  busy?: boolean;
  /** Style of the outer touch area (its size and place in the layout); `style` is the drawn,
   *  squashing part inside it. */
  frame?: StyleProp<ViewStyle>;
  /** Where the finger went down, in the control's own coordinates. */
  onTouchAt?: (at: { x: number; y: number }) => void;
  /** Extra touch area around a control drawn smaller than 44px (Quiete: minimum touch target 44 × 44). */
  hitSlop?: number;
  haptic?: QHaptic | null;
}) {
  const { reduce, haptic } = useQ();
  const p = useSharedValue(0);
  const set = (down: boolean) => {
    p.value = reduce ? (down ? 1 : 0) : withTiming(down ? 1 : 0, down ? { duration: D.instant, easing: qEase.soft } : { duration: D.base, easing: qEase.settle });
    onPressedChange?.(down);
  };
  const anim = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 + (squash[0] - 1) * p.value }, { scaleY: 1 + (squash[1] - 1) * p.value }],
  }));
  return (
    <Pressable
      onPress={onPress ? () => { haptic(kind); onPress(); } : undefined}
      onPressIn={(e) => { set(true); onTouchAt?.({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }); }}
      onPressOut={() => set(false)}
      disabled={disabled}
      hitSlop={hitSlop}
      style={frame}
      accessibilityRole={accessibilityRole === 'none' ? undefined : accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, ...(checked !== undefined ? { checked } : null), ...(selected !== undefined ? { selected } : null), ...(busy ? { busy } : null) }}
    >
      <Animated.View style={[style, anim]}>{children}</Animated.View>
    </Pressable>
  );
}
