import { Text, type StyleProp, type TextStyle } from 'react-native';
import { qText, useQ } from './theme';

/** A group label ("OGGI", "COLAZIONE"): `label` type, uppercase, ink-muted. Only to label groups. */
export function QLabel({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const { c } = useQ();
  return <Text accessibilityRole="header" style={[qText.label, { textTransform: 'uppercase', color: c.inkMuted }, style]}>{children}</Text>;
}
