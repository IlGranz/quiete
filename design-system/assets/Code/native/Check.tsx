import React, { useEffect, useState } from 'react';
import { Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qFont, qText, R, S, useQ } from './theme';
import { QClayInset } from './clay';
import { QPressable } from './Pressable';
import { DISABLED, qChoice } from './choice';
import { DrawnCheck } from './icons';

/* ---------------------------------------------------------------- Check */

/** The check box: 28px, radius-sm, the qChoice look; on, an accent-ink check settles in (dur-base,
 *  ease-settle). On its own it is only the drawing: put it in a QCheckRow, or in your own QPressable
 *  with accessibilityRole "checkbox". */
export function QCheck({ on, disabled }: { on: boolean; disabled?: boolean }) {
  const { c, reduce } = useQ();
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    v.value = reduce ? (on ? 1 : 0) : withTiming(on ? 1 : 0, { duration: D.base, easing: qEase.settle });
  }, [on, reduce, v]);
  const mark = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 2), transform: [{ scale: 0.4 + 0.6 * v.value }] }));
  const look = qChoice(c, on);
  return (
    <View style={[{ width: 28, height: 28, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center' }, look.box, disabled ? DISABLED : look.clay.outer]}>
      <QClayInset shadow={disabled ? null : look.clay.inset} radius={R.sm} />
      <Animated.View style={mark}>
        <DrawnCheck color={qChoice(c, true).ink} size={18} progress={1} />
      </Animated.View>
    </View>
  );
}

/** Text that a 2px line crosses out, drawn from left to right while the text fades to ink-muted
 *  (dur-slow, ease-soft), as in the first Pasti e spesa. `strike` draws the line, `muted` only
 *  fades the text. The line sits at 55% of the text's own height. */
export function QStrike({ text, style, strike, muted, frame }: { text: string; style?: StyleProp<TextStyle>; strike: boolean; muted: boolean; frame?: StyleProp<ViewStyle> }) {
  const { c, reduce } = useQ();
  const [line, setLine] = useState<{ y: number; h: number } | null>(null);
  const draw = useSharedValue(strike ? 1 : 0);
  const fade = useSharedValue(muted ? 1 : 0);
  useEffect(() => {
    const t = { duration: D.slow, easing: qEase.soft };
    draw.value = reduce ? (strike ? 1 : 0) : withTiming(strike ? 1 : 0, t);
    fade.value = reduce ? (muted ? 1 : 0) : withTiming(muted ? 1 : 0, t);
  }, [strike, muted, reduce, draw, fade]);
  const ink = useAnimatedStyle(() => ({ color: interpolateColor(fade.value, [0, 1], [c.ink, c.inkMuted]) }));
  const bar = useAnimatedStyle(() => ({
    transform: [{ scaleX: draw.value }],
    backgroundColor: interpolateColor(fade.value, [0, 1], [c.ink, c.inkMuted]),
  }));
  return (
    <View style={frame}>
      <Animated.Text style={[style, ink]} onLayout={(e) => setLine({ y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height })}>{text}</Animated.Text>
      {line ? (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: line.y + line.h * 0.55 - 1, height: 2, transformOrigin: 'left' }, bar]} />
      ) : null}
    </View>
  );
}

/** A list row you tick: the whole row is the target (at least 56px), a light haptic, a 1px `line`
 *  under it except on the last row. `strike`: on crosses the title and value out (bought).
 *  `strikeValue={false}` keeps the value free of the line (it still fades), so a quantity stays
 *  readable once its product is ticked. `muted` fades the text without a line (default: muted when struck). `trailing` sits after the
 *  row, outside its target (an icon button). */
export function QCheckRow({
  title, meta, value, on, onPress, strike, strikeValue = true, muted, trailing, last, disabled,
}: {
  title: string;
  meta?: string;
  value?: string;
  on: boolean;
  onPress: () => void;
  strike?: boolean;
  /** Whether the value is crossed out with the title when struck (default true). */
  strikeValue?: boolean;
  muted?: boolean;
  trailing?: React.ReactNode;
  last?: boolean;
  disabled?: boolean;
}) {
  const { c } = useQ();
  const struck = !!strike && on;
  const faded = muted ?? struck;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: last ? 0 : 1, borderBottomColor: c.line }}>
      <QPressable
        onPress={onPress}
        disabled={disabled}
        squash={[0.99, 0.97]}
        accessibilityRole="checkbox"
        checked={on}
        accessibilityLabel={`${title}${value ? ', ' + value : ''}`}
        frame={{ flex: 1 }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: S[3], minHeight: 56, paddingVertical: S[2] }}
      >
        <QCheck on={on} disabled={disabled} />
        <View style={{ flex: 1 }}>
          <QStrike text={title} style={[qText.body, qFont('600')]} strike={struck} muted={faded} frame={{ alignSelf: 'flex-start' }} />
          {meta ? <Text numberOfLines={1} style={[qText.caption, { color: c.inkMuted }]}>{meta}</Text> : null}
        </View>
        {value ? <QStrike text={value} style={[qText.callout, qFont('700'), { fontVariant: ['tabular-nums'] }]} strike={struck && strikeValue} muted={faded} /> : null}
      </QPressable>
      {trailing}
    </View>
  );
}
