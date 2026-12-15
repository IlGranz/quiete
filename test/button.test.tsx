import { fireEvent, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { QButton } from 'quiete';
import { renderQ } from './helpers';

describe('QButton', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows its label and calls onPress', async () => {
    const onPress = jest.fn();
    await renderQ(<QButton label="Salva" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    await renderQ(<QButton label="Salva" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('plays a medium haptic for primary and a light one for soft', async () => {
    const { rerender } = await renderQ(<QButton label="Salva" onPress={() => {}} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }));
    expect(Haptics.impactAsync).toHaveBeenLastCalledWith('medium');
    await rerender(<QButton label="Salva" variant="soft" onPress={() => {}} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }));
    expect(Haptics.impactAsync).toHaveBeenLastCalledWith('light');
  });

  it('plays no haptic when the provider turns them off', async () => {
    await renderQ(<QButton label="Salva" onPress={() => {}} />, 'recipes', false);
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }));
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});
