import React, { useEffect, useState } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, S, useQ } from './theme';

/* ---------------------------------------------------------------- Unfold */

/** The Unfold: something that appears inside a card or under an action (a status line, a result)
 *  takes no room while hidden. When `show` turns true its room opens from 0 to its height while the
 *  content slides down S[2] and fades in (dur-base, ease-soft), so the card grows smoothly instead
 *  of jumping; closing plays it in reverse, with the last content kept until it is closed. A change
 *  of height while shown (a longer line) also eases. Reduced motion: the room jumps and the content
 *  only fades (dur-quick). The clip reaches space-5 past the sides and the bottom, so the clay
 *  shadows of buttons inside are not cut. In a stack with a gap, a hidden QUnfold would still take
 *  the gap: put the spacing inside it instead (style={{ paddingTop: S[3] }}). */
export function QUnfold({ show, children, style }: { show: boolean; children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { reduce } = useQ();
  const v = useSharedValue(show ? 1 : 0);
  const h = useSharedValue(0);
  const [kept, setKept] = useState<React.ReactNode>(show ? children : null);
  useEffect(() => { if (show) setKept(children); }, [show, children]);
  useEffect(() => {
    v.value = withTiming(show ? 1 : 0, { duration: reduce ? D.quick : D.base, easing: qEase.soft });
  }, [show, reduce, v]);
  const open = useDerivedValue(() => (reduce ? (show ? 1 : 0) : v.value));
  // The room includes the bleed (space-5 under the content); the negative bottom margin gives it back.
  const room = useAnimatedStyle(() => ({ height: h.value * open.value, marginBottom: -S[5] * open.value }));
  const content = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: reduce ? 0 : -S[2] * (1 - v.value) }] }));
  const onLayout = (e: LayoutChangeEvent) => {
    const next = e.nativeEvent.layout.height;
    h.value = h.value > 0 && v.value === 1 && !reduce ? withTiming(next, { duration: D.base, easing: qEase.soft }) : next;
  };
  return (
    <Animated.View style={[{ alignSelf: 'stretch', overflow: 'hidden', marginHorizontal: -S[5] }, room]}>
      <Animated.View onLayout={onLayout} style={[{ position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: S[5], paddingBottom: S[5] }, content]}>
        <View style={style}>{kept}</View>
      </Animated.View>
    </Animated.View>
  );
}
