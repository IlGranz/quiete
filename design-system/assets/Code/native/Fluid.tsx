import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { D, qEase, R, useQ } from './theme';
import { qClay, QClayInset } from './clay';

/* ---------------------------------------------------------------- Fluid pill: segment and tab bar */

export type FluidLook = {
  pad: number;
  cellHeight: number;
  track: ViewStyle;
  pill: ViewStyle;
  base: string;
  selected: string;
};
/** The fluid move shared by QSegment and QTabBar: the pill sets off slowly, speeds up and lands
 *  softly (ease-fluid over dur-gentle), squashing a little on the way; the labels change color
 *  exactly where it passes (a second copy of the cells, clipped to the pill). */
export function Fluid({
  count, index, onChange, look, renderCell, labels, role, mark,
}: {
  count: number;
  index: number;
  onChange?: (i: number) => void;
  look: FluidLook;
  renderCell: (i: number, color: string) => React.ReactNode;
  labels: string[];
  role: 'tab' | 'button';
  /** Drawn inside the pill, so it moves with it and there is only ever one (the tab bar's dimple).
   *  A prop of its own, not part of `look`: the pill's worklets read `look`. */
  mark?: React.ReactNode;
}) {
  const { reduce, haptic } = useQ();
  const [sel, setSel] = useState(index);
  const [held, setHeld] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const pos = useSharedValue(index);
  const prog = useSharedValue(1);
  const cell = useSharedValue(0);
  // The mark leaves with the pill and settles in slowly once it has landed, like a print pressed
  // into the clay: hidden on the way, then a long fade.
  const seat = useSharedValue(1);
  const go = useCallback((i: number, notify: boolean) => {
    setSel(i);
    if (reduce) { pos.value = i; prog.value = 1; }
    else {
      pos.value = withTiming(i, { duration: D.gentle, easing: qEase.fluid });
      prog.value = 0;
      prog.value = withTiming(1, { duration: D.gentle, easing: Easing.linear });
      const land = D.gentle - 90;
      seat.value = withTiming(0, { duration: 90 }, (finished) => {
        // Not when a newer tap interrupted the fade-out: that tap runs its own.
        if (finished) seat.value = withDelay(land, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
      });
    }
    if (notify) onChange?.(i);
  }, [onChange, pos, prog, reduce, seat]);
  useEffect(() => { if (index !== sel) go(index, false); }, [index]); // eslint-disable-line react-hooks/exhaustive-deps
  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidth(w);
    cell.value = (w - 2 * look.pad) / count;
  };
  const pad = look.pad;
  const pill = useAnimatedStyle(() => {
    const bell = prog.value >= 1 ? 0 : Math.sin(Math.PI * Math.pow(prog.value, 0.8));
    return {
      left: pad + pos.value * cell.value,
      width: cell.value,
      transform: [{ scaleX: 1 + 0.05 * bell }, { scaleY: 1 - 0.1 * bell }],
      // The pill blurs on the way and lands sharp. `filter` blurs on the web and on Android 12+;
      // elsewhere it is ignored. Stronger than the web (5px) because a phone screen is dense.
      filter: `blur(${(10 * bell).toFixed(2)}px)`,
    };
  });
  // The colored copy of the cells blurs with the pill.
  const window = useAnimatedStyle(() => {
    const bell = prog.value >= 1 ? 0 : Math.sin(Math.PI * Math.pow(prog.value, 0.8));
    return { left: pad + pos.value * cell.value, width: cell.value, filter: `blur(${(5 * bell).toFixed(2)}px)` };
  });
  const seated = useAnimatedStyle(() => ({ opacity: seat.value }));
  const inner = useAnimatedStyle(() => ({ left: -pos.value * cell.value, width: cell.value * count }));
  const row = (color: string) => (
    <View style={{ flexDirection: 'row', flex: 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <HeldCell key={i} held={held === i} height={look.cellHeight}>{renderCell(i, color)}</HeldCell>
      ))}
    </View>
  );
  const { boxShadow: trackShadow, ...trackLook } = look.track as ViewStyle & { boxShadow?: string };
  const { boxShadow: pillShadow, ...pillLook } = look.pill as ViewStyle & { boxShadow?: string };
  const trackClay = qClay(trackShadow);
  const pillClay = qClay(pillShadow);
  return (
    <View
      onLayout={onLayout}
      accessibilityRole={role === 'tab' ? 'tablist' : undefined}
      style={[{ padding: look.pad, borderRadius: R.full, flexDirection: 'row' }, trackLook, trackClay.outer]}
    >
      <QClayInset shadow={trackClay.inset} radius={R.full} />
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: look.pad, bottom: look.pad, borderRadius: R.full }, pillLook, pillClay.outer, pill]}>
        <QClayInset shadow={pillClay.inset} radius={R.full} />
        {mark ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, seated]}>{mark}</Animated.View> : null}
      </Animated.View>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flex: 1, flexDirection: 'row' }}>{row(look.base)}</View>
      {width > 0 ? (
        <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', top: look.pad, bottom: look.pad, borderRadius: R.full, overflow: 'hidden' }, window]}>
          <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, flexDirection: 'row' }, inner]}>{row(look.selected)}</Animated.View>
        </Animated.View>
      ) : null}
      <View style={[StyleSheet.absoluteFill, { padding: look.pad, flexDirection: 'row' }]}>
        {Array.from({ length: count }, (_, i) => (
          <Pressable
            key={i}
            style={{ flex: 1 }}
            accessibilityRole={role}
            accessibilityLabel={labels[i]}
            accessibilityState={{ selected: i === sel }}
            onPressIn={() => setHeld(i)}
            onPressOut={() => setHeld(null)}
            onPress={() => { if (i !== sel) { haptic('selection'); go(i, true); } }}
          />
        ))}
      </View>
    </View>
  );
}
function HeldCell({ held, height, children }: { held: boolean; height: number; children: React.ReactNode }) {
  const s = useSharedValue(1);
  useEffect(() => { s.value = withTiming(held ? 0.96 : 1, { duration: D.base, easing: qEase.settle }); }, [held, s]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return <Animated.View style={[{ flex: 1, minHeight: height, alignItems: 'center', justifyContent: 'center' }, anim]}>{children}</Animated.View>;
}
