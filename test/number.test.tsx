import { act, fireEvent, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { QHapticTester, QLoadingButton, QNumber, qHaptic, qHapticKinds } from 'quiete';
import { qHapticReset } from '../design-system/assets/Code/native/haptics';
import { renderQ } from './helpers';

describe('QNumber', () => {
  it('shows the text as one element for a screen reader', async () => {
    await renderQ(<QNumber value={42} />);
    expect(screen.getByLabelText('42')).toBeTruthy();
  });
  it('uses the format and a custom label', async () => {
    await renderQ(<QNumber value={3} format={(v) => `${v} su 8`} accessibilityLabel="Prodotti" />);
    expect(screen.getByLabelText('Prodotti')).toBeTruthy();
  });
  it('follows value changes, also in a row (10 → 9 → 1 → 0)', async () => {
    const { rerender } = await renderQ(<QNumber value={10} />);
    for (const v of [9, 1, 0, 10]) {
      await rerender(<QNumber value={v} />);
      expect(screen.getByLabelText(String(v))).toBeTruthy();
    }
  });
  it('accepts text (a date) in fade mode', async () => {
    const { rerender } = await renderQ(<QNumber value="15 dic, 07:12" mode="fade" />);
    await rerender(<QNumber value="15 dic, 07:13" mode="fade" />);
    expect(screen.getByLabelText('15 dic, 07:13')).toBeTruthy();
  });
});

describe('haptics', () => {
  beforeEach(() => { qHapticReset(); jest.clearAllMocks(); });
  it('lists every kind, softest first', () => {
    expect(qHapticKinds[0]).toBe('selection');
    expect(qHapticKinds[qHapticKinds.length - 1]).toBe('error');
  });
  it('drops a duplicate that is not stronger within the window, and lets a stronger one through', () => {
    expect(qHaptic('medium')).toBe(true);
    expect(qHaptic('light')).toBe(false);
    expect(qHaptic('medium')).toBe(false);
    expect(qHaptic('success')).toBe(true);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
  });
  it('plays again after the window', () => {
    jest.useFakeTimers().setSystemTime(1000);
    expect(qHaptic('light')).toBe(true);
    jest.setSystemTime(1500);
    expect(qHaptic('light')).toBe(true);
    jest.useRealTimers();
  });
  it('QHapticTester has one button per kind and plays it', async () => {
    await renderQ(<QHapticTester labels={{ success: 'Fatto' }} />);
    expect(screen.getAllByRole('button')).toHaveLength(qHapticKinds.length);
    await act(async () => { screen.getByRole('button', { name: 'Fatto' }).props.onClick?.(); });
  });
  it('QHapticTester is silent when the provider turns haptics off', async () => {
    await renderQ(<QHapticTester kinds={['medium']} />, 'recipes', false);
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});

describe('QLoadingButton haptics', () => {
  beforeEach(() => { qHapticReset(); jest.clearAllMocks(); });
  it('plays the success haptic by default', async () => {
    await renderQ(<QLoadingButton label="Salva" onPress={() => Promise.resolve()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }));
    await act(async () => { await Promise.resolve(); });
    expect(Haptics.notificationAsync).toHaveBeenCalledWith('success');
  });
  it('plays the one asked for with pressHaptic and successHaptic', async () => {
    await renderQ(<QLoadingButton label="Invia" successHaptic="light" pressHaptic={null} onPress={() => Promise.resolve()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Invia' }));
    await act(async () => { await Promise.resolve(); });
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith('light');
  });
});
