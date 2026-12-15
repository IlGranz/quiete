import React from 'react';
import { View } from 'react-native';
import { QButton } from './Button';
import { qHapticKinds, type QHaptic } from './haptics';
import { S } from './theme';

/* ---------------------------------------------------------------- Haptic tester */

const LABELS: Record<QHaptic, string> = {
  selection: 'Selezione', light: 'Leggera', medium: 'Media', heavy: 'Forte', success: 'Successo', warning: 'Avviso', error: 'Errore',
};

/** Buttons that play each Quiete haptic, softest to loudest, so a person can feel the intensities
 *  (a settings screen under the vibration switch). They obey the provider's `haptics` switch like
 *  any control. `kinds` limits the list; `labels` translates the names. */
export function QHapticTester({ kinds = qHapticKinds, labels }: { kinds?: readonly QHaptic[]; labels?: Partial<Record<QHaptic, string>> }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S[2] }}>
      {kinds.map((k) => (
        <QButton key={k} small variant="soft" label={labels?.[k] ?? LABELS[k]} haptic={k} />
      ))}
    </View>
  );
}
