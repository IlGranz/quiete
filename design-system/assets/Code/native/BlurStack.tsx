import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qText, R, S, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import { QPressable } from './Pressable';
import { Plus } from './icons';

/* ---------------------------------------------------------------- Blur stack */

export type QStackItem = { key: string; title: string; meta?: string };
/** The last few things added. The new card flies out of the add button into the bottom slot,
 *  the others slide up one slot, the oldest leaves upwards. */
export function QBlurStack({
  items, onAdd, rows = 3, row = 76, addLabel, addIcon,
}: {
  /** All the items, oldest first; the last `rows` are shown. */
  items: QStackItem[];
  onAdd: () => void;
  rows?: number;
  row?: number;
  /** Screen-reader label of the add button (default: strings.add). */
  addLabel?: string;
  addIcon?: (color: string) => React.ReactNode;
}) {
  const { c, strings } = useQ();
  const [width, setWidth] = useState(0);
  const shown = items.slice(-rows);
  const [leaving, setLeaving] = useState<QStackItem[]>([]);
  const prev = useRef<QStackItem[]>(shown);
  useEffect(() => {
    const gone = prev.current.filter((p) => !shown.some((s) => s.key === p.key));
    if (gone.length) {
      setLeaving((l) => [...l, ...gone]);
      setTimeout(() => setLeaving((l) => l.filter((x) => !gone.some((g) => g.key === x.key))), D.slow + 40);
    }
    prev.current = shown;
  }, [items]); // eslint-disable-line react-hooks/exhaustive-deps
  const height = row * rows + 48;
  return (
    <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && leaving.map((it) => <StackCard key={it.key} item={it} slot={-1} row={row} width={width} rows={rows} height={height} fresh={false} />)}
      {width > 0 && shown.map((it, i) => (
        <StackCard key={it.key} item={it} slot={i + (rows - shown.length)} row={row} width={width} rows={rows} height={height} fresh={items.length > 0 && it.key === items[items.length - 1].key} />
      ))}
      <View style={{ position: 'absolute', right: S[4], bottom: 0, zIndex: 2 }}>
        <QPressable onPress={onAdd} haptic="medium" accessibilityLabel={addLabel ?? strings.add} style={[{ width: 56, height: 56, borderRadius: R.full, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }, qClay(c.shadowClayAccent).outer]}>
          <QClayInset shadow={qClay(c.shadowClayAccent).inset} radius={R.full} />
          {addIcon ? addIcon(c.onAccent) : <Plus color={c.onAccent} size={24} />}
        </QPressable>
      </View>
    </View>
  );
}
function StackCard({ item, slot, row, width, height, fresh }: { item: QStackItem; slot: number; row: number; width: number; rows: number; height: number; fresh: boolean }) {
  const { c, reduce } = useQ();
  const y = useSharedValue(fresh ? height - 56 : slot * row);
  const grow = useSharedValue(fresh ? 0 : 1);
  const fade = useSharedValue(1);
  useEffect(() => {
    if (slot < 0) {
      y.value = withTiming(-row * 0.6, { duration: D.slow, easing: qEase.exit });
      fade.value = withTiming(0, { duration: D.slow, easing: qEase.exit });
      return;
    }
    if (reduce) { y.value = slot * row; grow.value = 1; return; }
    if (fresh && grow.value < 1) {
      y.value = withTiming(slot * row, { duration: D.gentle * 0.8, easing: qEase.soft });
      grow.value = withTiming(1, { duration: D.gentle * 0.8, easing: qEase.soft });
    } else {
      y.value = withTiming(slot * row, { duration: D.slow, easing: qEase.settle });
    }
  }, [slot]); // eslint-disable-line react-hooks/exhaustive-deps
  const cardH = row - 12;
  const anim = useAnimatedStyle(() => {
    const g = grow.value;
    // starts as a small round shape inside the add button, grows into the card
    const w = 56 + (width - 56) * g, h = 56 + (cardH - 56) * g;
    return {
      top: y.value,
      left: (width - S[4] - 56) * (1 - g),
      width: w,
      height: h,
      borderRadius: 28 + (R.lg - 28) * g,
      opacity: fade.value,
    };
  });
  const content = useAnimatedStyle(() => ({ opacity: Math.max(0, (grow.value - 0.5) * 2) }));
  return (
    <Animated.View style={[{ position: 'absolute', backgroundColor: c.surface, overflow: 'hidden', justifyContent: 'center', paddingHorizontal: S[4] }, qClay(c.shadowClay).outer, anim]}>
      <QClayInset shadow={qClay(c.shadowClay).inset} radius={R.lg} />
      <Animated.View style={content}>
        <Text numberOfLines={1} style={[qText.headline, { color: c.ink }]}>{item.title}</Text>
        {item.meta ? <Text numberOfLines={1} style={[qText.caption, { color: c.inkMuted }]}>{item.meta}</Text> : null}
      </Animated.View>
    </Animated.View>
  );
}
