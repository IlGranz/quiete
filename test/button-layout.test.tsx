import { screen } from '@testing-library/react-native';
import { QButton } from 'quiete';
import { StyleSheet } from 'react-native';
import { renderQ } from './helpers';

// Layout style (flex, width, margin, alignSelf) belongs to the outer touch area, the box the parent
// lays out; the drawn part inside it keeps the visual style. Regression: flex:1 on a row button had
// no effect because it landed on the drawn part.
describe('QButton layout', () => {
  it('sends flex and margin to the outer touch area, not the drawn part', async () => {
    await renderQ(<QButton label="Salva" style={{ flex: 1, marginTop: 4, backgroundColor: '#123456' }} />);
    const button = screen.getByLabelText('Salva');
    const outer = StyleSheet.flatten(button.props.style);
    expect(outer).toMatchObject({ flex: 1, marginTop: 4 });
    // The drawn part is the first child that carries a style (the Animated view inside the touch area).
    type Node = ReturnType<typeof screen.getByLabelText>;
    const drawnHost = button.children.find((c): c is Node => typeof c !== 'string' && c.props.style !== undefined);
    if (!drawnHost) throw new Error('no drawn part');
    const drawn = StyleSheet.flatten(drawnHost.props.style) as Record<string, unknown>;
    expect(drawn.backgroundColor).toBe('#123456');
    expect(drawn.flex).toBeUndefined();
    expect(drawn.marginTop).toBeUndefined();
  });

  it('block stretches the outer touch area', async () => {
    await renderQ(<QButton block label="Manda" />);
    expect(StyleSheet.flatten(screen.getByLabelText('Manda').props.style)).toMatchObject({ alignSelf: 'stretch' });
  });
});
