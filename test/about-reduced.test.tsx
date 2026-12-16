import { act, fireEvent, screen } from '@testing-library/react-native';
import { QAbout, type QAboutArt } from 'quiete';
import { renderQ } from './helpers';

jest.mock('react-native-reanimated', () => ({ ...jest.requireActual('react-native-reanimated'), useReducedMotion: () => true }));

const art: QAboutArt = { idle: 1, pose: 2, pebble: 3 };
const mascot = () => screen.getByRole('button');

describe('QAbout with reduced motion', () => {
  it('shows the last pose at once on the third tap', async () => {
    await renderQ(<QAbout scene="gym" art={art} name="Diario Palestra" version="v" />);
    await act(async () => {});
    for (let i = 0; i < 3; i++) await fireEvent.press(mascot());
    expect(mascot().props.accessibilityLabel).toBe('Sassolino in equilibrio sulla pila di pesi, che sorride');
  });
});
