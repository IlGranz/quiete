import { View, type StyleProp, type ViewStyle } from 'react-native';
import { S, useQ } from './theme';

/* ---------------------------------------------------------------- Divider */

/** A 1px hairline in `line` that separates two groups. Horizontal by default; `vertical` stretches to
 *  the height of its row. `inset` leaves that much space (a token step, 1 to 8) at each end.
 *  It is decoration: screen readers skip it. */
export function QDivider({ vertical, inset = 0, style }: { vertical?: boolean; inset?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; style?: StyleProp<ViewStyle> }) {
  const { c } = useQ();
  const gap = inset ? S[inset] : 0;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        vertical
          ? { width: 1, alignSelf: 'stretch', marginVertical: gap }
          : { height: 1, alignSelf: 'stretch', marginHorizontal: gap },
        { backgroundColor: c.line },
        style,
      ]}
    />
  );
}
