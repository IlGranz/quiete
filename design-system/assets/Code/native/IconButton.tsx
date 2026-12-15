import React from 'react';
import { R, useQ } from './theme';
import type { QHaptic } from './haptics';
import { qClay, QClayInset } from './clay';
import { QPressable } from './Pressable';
import { DISABLED } from './choice';
import { CloseX, DrawnCheck, Minus, Plus } from './icons';

/* ---------------------------------------------------------------- Icon button and stepper */

export type QIconName = 'plus' | 'minus' | 'close' | 'check';
function DrawnIcon({ name, color, size }: { name: QIconName; color: string; size: number }) {
  if (name === 'plus') return <Plus color={color} size={size} />;
  if (name === 'minus') return <Minus color={color} size={size} />;
  if (name === 'close') return <CloseX color={color} size={size} />;
  return <DrawnCheck color={color} size={size} progress={1} />;
}

/** A 44px round button with one 20px icon: raised like a small button (shadow-clay-sm), or `flat`
 *  (no fill, no shadow) inside a row. Always has a label for screen readers. */
export function QIconButton({ icon, label, onPress, color, flat, soft, disabled, haptic }: {
  icon: QIconName | ((color: string, size: number) => React.ReactNode);
  label: string;
  onPress: () => void;
  color?: string;
  flat?: boolean;
  /** Fill with accent-soft instead of surface (ignored when `flat`). */
  soft?: boolean;
  disabled?: boolean;
  haptic?: QHaptic | null;
}) {
  const { c } = useQ();
  const ink = color ?? c.ink;
  const clay = qClay(flat || disabled ? null : c.shadowClaySm);
  return (
    <QPressable
      onPress={onPress}
      disabled={disabled}
      haptic={haptic}
      squash={[0.94, 0.94]}
      accessibilityLabel={label}
      style={[{ width: 44, height: 44, borderRadius: R.full, alignItems: 'center', justifyContent: 'center', backgroundColor: flat ? 'transparent' : soft ? c.accentSoft : c.surface }, clay.outer, disabled ? DISABLED : null]}
    >
      <QClayInset shadow={clay.inset} radius={R.full} />
      {typeof icon === 'function' ? icon(ink, 20) : <DrawnIcon name={icon} color={ink} size={20} />}
    </QPressable>
  );
}
