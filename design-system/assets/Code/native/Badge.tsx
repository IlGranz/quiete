import React from 'react';
import { Text, View } from 'react-native';
import { qScale, qText, R, useQ } from './theme';

/* ---------------------------------------------------------------- Badge, label, empty state, skeleton */

/** A count: a pill in accent-ink with on-accent tabular figures, hidden at 0, "99+" above 99.
 *  With children (a 24px icon) it sits on the icon's top right. */
export function QBadge({ n, children }: { n: number; children?: React.ReactNode }) {
  const { c } = useQ();
  const pill = n > 0 ? (
    <View accessible accessibilityLabel={String(n > 99 ? '99+' : n)} style={[{ minWidth: 20, height: 18, paddingHorizontal: 5, borderRadius: R.full, backgroundColor: c.accentInk, alignItems: 'center', justifyContent: 'center' }, children ? { position: 'absolute', top: -6, left: 14 } : null]}>
      <Text maxFontSizeMultiplier={qScale.tight} style={[qText.label, { letterSpacing: 0, color: c.onAccent, fontVariant: ['tabular-nums'] }]}>{n > 99 ? '99+' : n}</Text>
    </View>
  ) : null;
  return children ? <View>{children}{pill}</View> : pill;
}
