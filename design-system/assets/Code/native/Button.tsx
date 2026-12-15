import React, { useState } from 'react';
import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { qFont, qScale, qText, R, S, useQ } from './theme';
import type { QHaptic } from './haptics';
import { qClay, QClayInset } from './clay';
import { QPressable } from './Pressable';

/* ---------------------------------------------------------------- Button */

/** Style keys that place the button in its parent's layout: they go to the outer touch area. */
const LAYOUT_KEYS = new Set([
  'alignSelf', 'flex', 'flexBasis', 'flexGrow', 'flexShrink', 'position', 'top', 'right', 'bottom', 'left',
  'margin', 'marginHorizontal', 'marginVertical', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'marginStart', 'marginEnd',
  'width', 'minWidth', 'maxWidth',
]);

export type QButtonVariant = 'primary' | 'soft' | 'ghost' | 'danger';
/** The 52px clay pill. One primary per screen; label starts with a verb. */
export function QButton({
  label, onPress, variant = 'primary', small, block, icon, disabled, style, haptic,
}: {
  label: string;
  onPress?: () => void;
  variant?: QButtonVariant;
  small?: boolean;
  block?: boolean;
  /** A 20px icon before the label, drawn in the given color. */
  icon?: (color: string) => React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Default: medium for primary and danger, light for soft and ghost. */
  haptic?: QHaptic | null;
}) {
  const { c } = useQ();
  const [down, setDown] = useState(false);
  const fill = variant === 'primary' ? c.accent : variant === 'ghost' ? 'transparent' : c.surface;
  const fg = variant === 'primary' ? c.onAccent : variant === 'soft' ? c.ink : variant === 'danger' ? c.danger : c.accentInk;
  const shadow = variant === 'ghost' || disabled ? undefined
    : down ? c.shadowClayPressed
    : variant === 'primary' ? c.shadowClayAccent
    : small ? c.shadowClaySm : c.shadowClay;
  // A boxShadow passed in `style` replaces the variant's, and is split the same way.
  const { boxShadow: given, ...rest } = (StyleSheet.flatten(style) ?? {}) as ViewStyle & { boxShadow?: string };
  const clay = qClay(given !== undefined ? given : shadow);
  // Layout (flex, margin, width, alignSelf...) belongs to the outer touch area, which is the box the
  // parent lays out. The drawn part fills it. Visual keys stay on the drawn part.
  const layout: Record<string, unknown> = {};
  const visual: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rest)) (LAYOUT_KEYS.has(k) ? layout : visual)[k] = v;
  return (
    <QPressable
      onPress={onPress}
      disabled={disabled}
      onPressedChange={setDown}
      haptic={haptic !== undefined ? haptic : variant === 'primary' || variant === 'danger' ? 'medium' : 'light'}
      squash={variant === 'ghost' ? [0.97, 0.97] : [1.02, 0.94]}
      hitSlop={small ? 2 : undefined}
      accessibilityLabel={label}
      frame={[{ alignSelf: block ? 'stretch' : 'flex-start' }, layout as ViewStyle]}
      style={[
        {
          minHeight: small ? 40 : 52,
          paddingHorizontal: variant === 'ghost' ? S[3] : small ? S[4] : S[5],
          borderRadius: R.full,
          backgroundColor: fill,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: S[2],
          opacity: disabled ? 0.4 : 1,
        },
        clay.outer,
        visual as ViewStyle,
      ]}
    >
      <QClayInset shadow={clay.inset} radius={R.full} />
      {icon?.(fg)}
      <Text numberOfLines={1} maxFontSizeMultiplier={qScale.control} style={[qText.callout, qFont('700'), { color: fg, fontSize: small ? 13 : 15 }]}>{label}</Text>
    </QPressable>
  );
}
