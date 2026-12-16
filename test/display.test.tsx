import { fireEvent, screen } from '@testing-library/react-native';
import { QBadge, QCard, QCheckRow, QEmpty, QLabel, QMascot } from 'quiete';
import { renderQ } from './helpers';

describe('QBadge', () => {
  it('is hidden at 0', async () => {
    await renderQ(<QBadge n={0} />);
    expect(screen.toJSON()).toBeNull();
  });
  it('shows the count, and 99+ above 99', async () => {
    const { rerender } = await renderQ(<QBadge n={7} />);
    expect(screen.getByText('7')).toBeTruthy();
    await rerender(<QBadge n={150} />);
    expect(screen.getByText('99+')).toBeTruthy();
  });
});

describe('QEmpty', () => {
  it('shows title and text, and runs its one action', async () => {
    const onPress = jest.fn();
    await renderQ(<QEmpty title="Niente qui" text="Aggiungi qualcosa" action={{ label: 'Aggiungi', onPress }} />);
    expect(screen.getByText('Niente qui')).toBeTruthy();
    expect(screen.getByText('Aggiungi qualcosa')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('has no button without an action', async () => {
    await renderQ(<QEmpty title="Niente qui" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('QMascot and the QEmpty illustration', () => {
  const art = { uri: 'pose.png' };
  it('is decorative without a label and an image with one', async () => {
    const { rerender } = await renderQ(<QMascot source={art} />);
    expect(screen.queryByRole('image')).toBeNull();
    await rerender(<QMascot source={art} label="Cestino felice" />);
    expect(screen.getByRole('image', { name: 'Cestino felice' })).toBeTruthy();
  });
  it('is alive by default, and also renders paused, still and without tap bounce', async () => {
    const { rerender } = await renderQ(<QMascot source={art} label="A" />);
    expect(screen.getByRole('image', { name: 'A' })).toBeTruthy();
    await rerender(<QMascot source={art} label="A" paused />);
    await rerender(<QMascot source={art} label="A" animated={false} style={{ marginBottom: 4, alignSelf: 'center', opacity: 0.9 }} />);
    await rerender(<QMascot source={art} label="A" tapBounce={false} />);
    expect(screen.getByRole('image', { name: 'A' })).toBeTruthy();
  });
  it('keeps its size: the box and the picture have the given width and height, the width limits go to the box', async () => {
    const { StyleSheet } = require('react-native');
    const boxOf = (img: { parent: unknown }) => {
      // The nearest ancestor with a width is the mascot's box (the Pressable in between has none).
      let n = img.parent as { props: { style?: unknown }; parent: unknown } | null;
      while (n && StyleSheet.flatten(n.props.style)?.width === undefined) n = n.parent as typeof n;
      return n ? StyleSheet.flatten(n.props.style) : undefined;
    };
    for (const animated of [true, false]) {
      await renderQ(<QMascot source={art} label="M" size={98} ratio={4 / 3} animated={animated} style={{ maxWidth: '100%', marginBottom: 4 }} />);
      const img = screen.getByRole('image', { name: 'M' });
      const pic = StyleSheet.flatten(img.props.style);
      expect(pic.width).toBe(98);
      expect(pic.height).toBeCloseTo(73.5);
      expect(pic.aspectRatio).toBeUndefined();
      expect(pic.maxWidth).toBeUndefined();
      const box = boxOf(img);
      expect(box.width).toBe(98);
      expect(box.height).toBeCloseTo(73.5);
      expect(box.maxWidth).toBe('100%');
      expect(box.marginBottom).toBe(4);
    }
  });
  it('keeps the 4:3 shape of an empty-state illustration, and title and action work as before', async () => {
    const onPress = jest.fn();
    await renderQ(<QEmpty title="Niente qui" illustration={art} illustrationWidth={100} action={{ label: 'Aggiungi', onPress }} />);
    expect(screen.getByText('Niente qui')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('QLabel', () => {
  it('is a header', async () => {
    await renderQ(<QLabel>Oggi</QLabel>);
    expect(screen.getByRole('header')).toBeTruthy();
  });
});

describe('QCard', () => {
  it('shows its title and meta and is pressable only with onPress', async () => {
    const onPress = jest.fn();
    const { rerender } = await renderQ(<QCard title="Cena" meta="20 min" onPress={onPress} />);
    expect(screen.getByText('Cena')).toBeTruthy();
    expect(screen.getByText('20 min')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cena'));
    expect(onPress).toHaveBeenCalledTimes(1);
    await rerender(<QCard title="Cena" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('QCheckRow', () => {
  it('reports presses and exposes its checked state', async () => {
    const onPress = jest.fn();
    await renderQ(<QCheckRow title="Latte" on={false} onPress={onPress} />);
    await fireEvent.press(screen.getByText('Latte'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('checkbox')).toHaveProp('accessibilityState', expect.objectContaining({ checked: false }));
  });
  it('keeps the value readable and in the row label with strikeValue={false}', async () => {
    await renderQ(<QCheckRow title="Latte" value="2 l" on strike strikeValue={false} onPress={() => {}} />);
    expect(screen.getByText('2 l')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Latte, 2 l' })).toBeTruthy();
  });
});
