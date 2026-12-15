import { View, type ViewProps } from 'react-native';
import { S } from './theme';

/* ---------------------------------------------------------------- Stack */

/** Lays children out in a column (or a `row`) with the same space between them, a step of the space
 *  scale (1 to 8, default 3). It replaces margins between siblings: a hidden child does not leave a
 *  gap behind if you do not render it. `align` and `justify` are the cross and main axis; `wrap`
 *  lets a row continue on the next line. It draws nothing of its own. */
export function QStack({ gap = 3, row, align, justify, wrap, style, ...rest }: ViewProps & {
  gap?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  row?: boolean;
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  wrap?: boolean;
}) {
  return (
    <View
      {...rest}
      style={[{ flexDirection: row ? 'row' : 'column', gap: S[gap], alignItems: align, justifyContent: justify, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}
    />
  );
}
