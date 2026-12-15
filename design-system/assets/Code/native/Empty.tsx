import { Text, View } from 'react-native';
import { qText, S, useQ } from './theme';
import { QButton } from './Button';

/** An empty screen or list: a title in title-2, a kind sentence in ink-muted, and at most one action. */
export function QEmpty({ title, text, action }: { title: string; text?: string; action?: { label: string; onPress: () => void } }) {
  const { c } = useQ();
  return (
    <View style={{ alignItems: 'center', padding: S[6], gap: S[2] }}>
      <Text accessibilityRole="header" style={[qText.title2, { color: c.ink, textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[qText.body, { color: c.inkMuted, textAlign: 'center' }]}>{text}</Text> : null}
      {action ? <QButton variant="soft" label={action.label} onPress={action.onPress} style={{ marginTop: S[1], alignSelf: 'center' }} /> : null}
    </View>
  );
}
