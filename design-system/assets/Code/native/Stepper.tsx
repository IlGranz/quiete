import { Text, View } from 'react-native';
import { qScale, qText, S, useQ } from './theme';
import { QIconButton } from './IconButton';
import { QNumber } from './Number';

/** How many: − value +. The value is clamped between `min` (default 0) and `max` (none by
 *  default); at a limit its button is disabled. `collapse`: at `min` only + shows (the item is not
 *  there yet, and the screen stays calm). The value is number-md with tabular figures, so it never
 *  jumps; − is ink-muted, + accent-ink. `soft`: the theme's tint, both buttons on accent-soft with
 *  accent-ink icons and the value in accent-ink (the colors follow the app's theme). `roll`: the value
 *  changes like a QNumber (it rolls up when it grows, down when it shrinks; no motion with reduced motion). */
export function QStepper({
  value, onChange, min = 0, max, step = 1, collapse, soft, roll, label, minusLabel, plusLabel, valueLabel, format,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  collapse?: boolean;
  /** Theme tint: buttons on accent-soft, icons and value in accent-ink. */
  soft?: boolean;
  /** The value rolls vertically when it changes (QNumber), as the counter of a list does. */
  roll?: boolean;
  /** What is counted, for the default screen-reader labels. */
  label: string;
  minusLabel?: string;
  plusLabel?: string;
  valueLabel?: string;
  format?: (value: number) => string;
}) {
  const { c, strings } = useQ();
  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;
  const set = (v: number) => onChange(Math.min(max ?? Infinity, Math.max(min, v)));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: S[1] }}>
      {collapse && atMin ? null : (
        <>
          <QIconButton icon="minus" label={minusLabel ?? strings.decrease(label)} soft={soft} color={soft ? c.accentInk : c.inkMuted} disabled={atMin} onPress={() => set(value - step)} />
          {roll ? (
            <View style={{ minWidth: 32, alignItems: 'center' }}>
              <QNumber value={value} format={format ? (v) => format(Number(v)) : undefined} style={qText.numberMd} color={soft ? c.accentInk : c.ink} accessibilityLabel={valueLabel ?? `${label}: ${value}`} />
            </View>
          ) : (
            <Text maxFontSizeMultiplier={qScale.control} accessibilityLabel={valueLabel ?? `${label}: ${value}`} style={[qText.numberMd, { color: soft ? c.accentInk : c.ink, minWidth: 32, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>
              {format ? format(value) : value}
            </Text>
          )}
        </>
      )}
      <QIconButton icon="plus" label={plusLabel ?? strings.increase(label)} soft={soft} color={c.accentInk} disabled={atMax} onPress={() => set(value + step)} />
    </View>
  );
}
