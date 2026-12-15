import React, { useState } from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { QGround, qText, R, S, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import { QPressable } from './Pressable';

/* ---------------------------------------------------------------- Card */

/** A clay cushion: one card, one thing. Tints tell content types apart. */
export function QCard({
  title, meta, tint, onPress, children, style,
}: {
  title?: string;
  meta?: string;
  tint?: 'warm' | 'cool' | 'accent';
  onPress?: () => void;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useQ();
  const [down, setDown] = useState(false);
  const fill = tint === 'warm' ? c.tintWarm : tint === 'cool' ? c.tintCool : tint === 'accent' ? c.accentSoft : c.surface;
  const clay = qClay(down ? c.shadowClayPressed : c.shadowClay);
  const body = (
    <QGround color={fill}>
      <QClayInset shadow={clay.inset} radius={R.lg} />
      {title ? <Text style={[qText.headline, { color: c.ink }]}>{title}</Text> : null}
      {meta ? <Text style={[qText.caption, { color: c.inkMuted, marginTop: S[1] }]}>{meta}</Text> : null}
      {children}
    </QGround>
  );
  const box: StyleProp<ViewStyle> = [
    { backgroundColor: fill, borderRadius: R.lg, paddingHorizontal: S[5], paddingVertical: S[4] },
    clay.outer,
    style,
  ];
  if (!onPress) return <View style={box}>{body}</View>;
  return (
    <QPressable onPress={onPress} onPressedChange={setDown} squash={[0.98, 0.98]} accessibilityLabel={[title, meta].filter(Boolean).join(', ') || undefined} style={box}>
      {body}
    </QPressable>
  );
}
