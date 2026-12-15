import type { ViewStyle } from 'react-native';
import type { QColors } from './theme';
import { qClay } from './clay';

/* ---------------------------------------------------------------- Choice style */

/** The one look of a choice control: the chip, the check box and any done tick read it from here, so
 *  changing it changes all of them. Off it is raised on `surface` with the strong
 *  `shadow-clay-lift` and no border, so it looks lifted off the screen; on it sinks
 *  (`shadow-clay-pressed`) on `accent-soft` and the ink turns `accent-ink`: several signals, not
 *  color alone. Nothing changes size between the states. */
export function qChoice(c: QColors, on: boolean) {
  return {
    box: { backgroundColor: on ? c.accentSoft : c.surface } as ViewStyle,
    clay: qClay(on ? c.shadowClayPressed : c.shadowClayLift),
    ink: on ? c.accentInk : c.ink,
  };
}
/** Disabled, the same for every control (Quiete, States): opacity 0.4 and no shadow. */
export const DISABLED: ViewStyle = { opacity: 0.4 };
