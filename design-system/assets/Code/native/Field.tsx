import { useContext, useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { B, D, GroundContext, qEase, qFont, qScale, qText, R, useQ } from './theme';

/* ---------------------------------------------------------------- Field */

/** The text field: the label sits inside and, on focus or with text, rises letter by letter onto
 *  the border and cuts it. Flat on purpose: it is clear where you type. */
export function QField({
  label, value, onChangeText, help, error, hint, style, multiline, ...rest
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  help?: string;
  /** Error text: turns the border, the label and the help line to danger. */
  error?: string | null;
  /** An example, shown only once the label is out of the way. */
  hint?: string;
  style?: StyleProp<ViewStyle>;
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'style'>) {
  const { c, reduce } = useQ();
  const ground = useContext(GroundContext) ?? c.bg;
  const [focus, setFocus] = useState(false);
  const raised = focus || value.length > 0;
  const letters = useMemo(() => Array.from(label), [label]);
  const step = Math.min(35, D.letter / Math.max(1, letters.length));
  const bad = !!error;
  const border = bad ? c.danger : focus ? c.focus : c.lineField;
  const upColor = bad ? c.danger : c.accentInk;
  return (
    <View style={style}>
      <View style={{ paddingTop: 10 }}>
        <TextInput
          {...rest}
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityHint={error ?? help}
          placeholder={raised && focus ? hint : undefined}
          placeholderTextColor={c.inkMuted + 'b3'}
          selectionColor={c.accentInk}
          cursorColor={c.accentInk}
          onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
          style={[
            qText.body,
            {
              color: c.ink,
              minHeight: multiline ? 140 : 44,
              paddingHorizontal: 12,
              paddingVertical: 11,
              borderWidth: B.control,
              borderColor: border,
              borderRadius: R.md,
              textAlignVertical: multiline ? 'top' : 'center',
            },
          ]}
        />
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 6, top: 20, flexDirection: 'row' }}>
          {letters.map((ch, i) => (
            <RiseLetter
              key={i}
              ch={ch}
              raised={raised}
              delay={reduce ? 0 : i * step}
              reduce={reduce}
              first={i === 0}
              last={i === letters.length - 1}
              ground={ground}
              down={c.inkMuted}
              up={upColor}
            />
          ))}
        </View>
      </View>
      {error || help ? (
        <Text style={[qText.caption, qFont('400'), { marginTop: 6, color: bad ? c.danger : c.inkMuted }]}>{error ?? help}</Text>
      ) : null}
    </View>
  );
}
function RiseLetter({ ch, raised, delay, reduce, first, last, ground, down, up }: {
  ch: string; raised: boolean; delay: number; reduce: boolean; first: boolean; last: boolean; ground: string; down: string; up: string;
}) {
  const t = useSharedValue(raised ? 1 : 0);
  useEffect(() => {
    t.value = reduce
      ? withTiming(raised ? 1 : 0, { duration: D.letter, easing: qEase.soft })
      : withDelay(delay, withTiming(raised ? 1 : 0, { duration: D.letter, easing: qEase.soft }));
  }, [raised, delay, reduce, t]);
  const box = useAnimatedStyle(() => ({ transform: [{ translateY: -22 * t.value }] }));
  const txt = useAnimatedStyle(() => ({
    fontSize: 16 - 3 * t.value,
    color: interpolateColor(t.value, [0, 1], [down, up]),
  }));
  return (
    <Animated.View style={[{ backgroundColor: ground, paddingLeft: first ? 3 : 0, paddingRight: last ? 3 : 0 }, box]}>
      <Animated.Text maxFontSizeMultiplier={qScale.tight} style={[qText.body, raised ? qFont('500') : qFont('400'), { lineHeight: 24 }, txt]}>{ch === ' ' ? ' ' : ch}</Animated.Text>
    </Animated.View>
  );
}
