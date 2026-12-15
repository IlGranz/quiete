import { Text, type TextProps } from 'react-native';
import { qFont, qText, useQ } from './theme';

/* ---------------------------------------------------------------- Text */

export type QTextVariant = 'display' | 'title1' | 'title2' | 'headline' | 'body' | 'callout' | 'caption' | 'label';
export type QTextTone = 'ink' | 'muted' | 'faint' | 'accent' | 'danger' | 'success' | 'warning';

/** Text from the type scale in the colors of the theme, so a screen never writes a font size or a color.
 *  `variant` is a step of the scale (default body); `tone` picks the ink (default ink; `accent` is
 *  accent-ink, the readable one). `weight` overrides the weight the step has; `numeric` makes digits
 *  line up (counts, times, quantities). It scales with the system's text size like any Text. */
export function QText({ variant = 'body', tone = 'ink', weight, numeric, style, ...rest }: TextProps & {
  variant?: QTextVariant;
  tone?: QTextTone;
  weight?: '400' | '500' | '600' | '700' | '800';
  numeric?: boolean;
}) {
  const { c } = useQ();
  const color = { ink: c.ink, muted: c.inkMuted, faint: c.inkFaint, accent: c.accentInk, danger: c.danger, success: c.success, warning: c.warning }[tone];
  return <Text {...rest} style={[qText[variant], weight ? qFont(weight) : null, numeric ? { fontVariant: ['tabular-nums'] } : null, { color }, style]} />;
}
