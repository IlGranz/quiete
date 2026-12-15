import * as Haptics from 'expo-haptics';

/* ---------------------------------------------------------------- haptics */

/** The Quiete haptics, from softest to loudest. Pick by what the touch means, not by size:
 *  selection  the selection moves (segment, tab bar, a sheet page)
 *  light      a small control: chip, switch, card, soft or ghost button, cancel, closing a sheet
 *  medium     a primary or danger button, the add button, arming a delete
 *  heavy      reserved for rare, physical moments (a drag that snaps into place)
 *  success / warning / error   the outcome of an action: done, deleted for good, failed */
export type QHaptic = 'selection' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';
const IMPACT = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
} as const;
const NOTIFY = {
  success: Haptics.NotificationFeedbackType.Success,
  warning: Haptics.NotificationFeedbackType.Warning,
  error: Haptics.NotificationFeedbackType.Error,
} as const;
/** Every kind, softest to loudest: for a screen that lets the person try them (see QHapticTester). */
export const qHapticKinds: readonly QHaptic[] = ['selection', 'light', 'medium', 'heavy', 'success', 'warning', 'error'];
const RANK: Record<QHaptic, number> = { selection: 0, light: 1, medium: 2, heavy: 3, success: 4, warning: 5, error: 6 };
/** Two haptics closer than this are one gesture (a tap that also finishes something): the stronger plays. */
const WINDOW_MS = 120;
let last: { kind: QHaptic; at: number } | null = null;
/** Forgets the last haptic played (for tests). */
export function qHapticReset() { last = null; }

/** Plays one haptic now, ignoring QuieteProvider's `haptics` switch (use useQ().haptic in
 *  components). Never throws: devices without a vibration motor just stay still.
 *  Duplicates are dropped here, for every app at once: a haptic that comes within 120 ms of another
 *  plays only if it is stronger (a tap's medium and the success that follows it are one buzz, the
 *  success). Returns whether it played. */
export function qHaptic(kind: QHaptic): boolean {
  const now = Date.now();
  if (last && now - last.at < WINDOW_MS && RANK[kind] <= RANK[last.kind]) return false;
  last = { kind, at: now };
  try {
    const run = kind === 'selection' ? Haptics.selectionAsync()
      : kind === 'success' || kind === 'warning' || kind === 'error' ? Haptics.notificationAsync(NOTIFY[kind])
      : Haptics.impactAsync(IMPACT[kind]);
    run.catch(() => {});
  } catch {
    // no haptics on this device
  }
  return true;
}
