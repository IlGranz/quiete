import { type ImageSourcePropType, Text, View } from 'react-native';
import { qText, S, useQ } from './theme';
import { QButton } from './Button';
import { QMascot } from './Mascot';

/** An empty screen or list: an optional illustration, a title in title-2, a kind sentence in
 *  ink-muted, and at most one action. `illustration` is a 4:3 PNG from Mascots/empty/ (decorative:
 *  the title says the state); `illustrationWidth` is its width in dp. Without it nothing changes. The illustration is a QMascot, so it breathes and bounces
 *  when tapped (stopped by `paused`, reduced motion and the background). */
export function QEmpty({ title, text, action, illustration, illustrationWidth = 148, paused }: {
  title: string;
  text?: string;
  action?: { label: string; onPress: () => void };
  illustration?: ImageSourcePropType;
  illustrationWidth?: number;
  /** True while the screen is not in view: the illustration's breath stops. */
  paused?: boolean;
}) {
  const { c } = useQ();
  return (
    <View style={{ alignItems: 'center', padding: S[6], gap: S[2] }}>
      {illustration ? <QMascot source={illustration} size={illustrationWidth} ratio={4 / 3} paused={paused} style={{ marginBottom: S[1] }} /> : null}
      <Text accessibilityRole="header" style={[qText.title2, { color: c.ink, textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[qText.body, { color: c.inkMuted, textAlign: 'center' }]}>{text}</Text> : null}
      {action ? <QButton variant="soft" label={action.label} onPress={action.onPress} style={{ marginTop: S[1], alignSelf: 'center' }} /> : null}
    </View>
  );
}
