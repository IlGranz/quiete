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
/** Plays one haptic now, ignoring QuieteProvider's `haptics` switch (use useQ().haptic in
 *  components). Never throws: devices without a vibration motor just stay still. */
export function qHaptic(kind: QHaptic) {
  try {
    const run = kind === 'selection' ? Haptics.selectionAsync()
      : kind === 'success' || kind === 'warning' || kind === 'error' ? Haptics.notificationAsync(NOTIFY[kind])
      : Haptics.impactAsync(IMPACT[kind]);
    run.catch(() => {});
  } catch {
    // no haptics on this device
  }
}
