import React, { useEffect, useRef, useState } from 'react';
import { Text, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { cancelAnimation, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qScale, qText, useQ } from './theme';

/* ---------------------------------------------------------------- Number */

type Mode = 'slide' | 'fade';

/** One character of a QNumber. It shows `char`; when `char` changes it moves the old one out and the
 *  new one in (slide: a vertical roll in the direction of the change; fade: a cross-fade in place). */
function Slot({ char, dir, mode, duration, height, style, color, reduce }: {
  char: string; dir: 1 | -1; mode: Mode; duration: number; height: number; style: StyleProp<TextStyle>; color?: string; reduce: boolean;
}) {
  const shown = useRef(char);
  const [from, setFrom] = useState<string | null>(null);
  const p = useSharedValue(1);
  useEffect(() => {
    if (char === shown.current) return;
    const old = shown.current;
    shown.current = char;
    cancelAnimation(p);
    if (reduce || duration <= 0) { p.value = 1; setFrom(null); return; }
    // An interrupted roll restarts from the character that was on its way in: only the two
    // newest characters are ever drawn.
    setFrom(old);
    p.value = 0;
    p.value = withTiming(1, { duration, easing: qEase.soft }, (done) => { if (done) runOnJS(setFrom)(null); });
  }, [char, reduce, duration, p]);
  const move = mode === 'slide' ? height * 0.6 : 0;
  const inStyle = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: dir * move * (1 - p.value) }] }));
  const outStyle = useAnimatedStyle(() => ({ opacity: 1 - p.value, transform: [{ translateY: -dir * move * p.value }] }));
  const text = [style, color ? { color } : null];
  return (
    <View style={{ overflow: 'hidden' }}>
      {/* The sizer: it holds the slot's width and height and is the only copy while nothing moves. */}
      <Text maxFontSizeMultiplier={qScale.control} style={[text, { opacity: from === null ? 1 : 0 }]}>{char}</Text>
      {from !== null ? (
        <>
          <Animated.Text maxFontSizeMultiplier={qScale.control} style={[text, { position: 'absolute', left: 0, top: 0 }, outStyle]}>{from}</Animated.Text>
          <Animated.Text maxFontSizeMultiplier={qScale.control} style={[text, { position: 'absolute', left: 0, top: 0 }, inStyle]}>{char}</Animated.Text>
        </>
      ) : null}
    </View>
  );
}

/** A number (or any short text, such as a time) whose changed characters animate and the others do
 *  not. Figures are tabular, so the width never jumps. `mode="slide"` rolls the changed digits up
 *  when the number grows and down when it shrinks (counters); `mode="fade"` cross-fades them in
 *  place (a date that updates). Frequent changes use dur-quick (180 ms); a change in the middle of
 *  a roll restarts it from the characters now on screen. With reduced motion it just changes.
 *  Screen readers read the whole text once, as one element.
 *  `format` turns `value` into the text; default is String(value). */
export function QNumber({
  value, format, mode = 'slide', duration = D.quick, style, color, accessibilityLabel,
}: {
  value: number | string;
  format?: (value: number | string) => string;
  mode?: Mode;
  /** Milliseconds per change; 0 turns the animation off. */
  duration?: number;
  /** A Quiete text style (qText.title1 …); the figures are made tabular. */
  style?: StyleProp<TextStyle>;
  color?: string;
  /** What a screen reader says; default is the text itself. */
  accessibilityLabel?: string;
}) {
  const { c, reduce } = useQ();
  const text = format ? format(value) : String(value);
  const prev = useRef(value);
  // Direction of a numeric change: a bigger number rolls up, a smaller one down.
  const dir: 1 | -1 = typeof value === 'number' && typeof prev.current === 'number' && value < prev.current ? -1 : 1;
  useEffect(() => { prev.current = value; }, [value]);
  const [height, setHeight] = useState(0);
  const base: TextStyle = { ...qText.body, color: c.ink, ...(style ? (Array.isArray(style) ? Object.assign({}, ...style.flat(2).filter(Boolean)) : (style as TextStyle)) : null), fontVariant: ['tabular-nums'] };
  const chars = Array.from(text);
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityRole="text"
      importantForAccessibility="yes"
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={{ flexDirection: 'row', alignItems: 'flex-start' }}
    >
      {chars.map((ch, i) => (
        // Keyed from the right, so the units digit stays the same slot when the number grows a digit.
        <View key={chars.length - i} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Slot char={ch} dir={dir} mode={mode} duration={duration} height={height} style={base} color={color} reduce={reduce} />
        </View>
      ))}
    </View>
  );
}
