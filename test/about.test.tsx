import { act, fireEvent, screen } from '@testing-library/react-native';
import { QAbout, qTapCounter, QTabBar, type QAboutArt } from 'quiete';
import { renderQ } from './helpers';

const art: QAboutArt = { idle: 1, pose: 2, pebble: 3, happy: { frames: [10, 11], ms: [260, 260] } };
const mascot = () => screen.getByRole('button');

describe('qTapCounter', () => {
  it('fires on the third tap within 1400 ms of the one before', () => {
    const c = qTapCounter();
    expect(c.tap(0)).toBe(false);
    expect(c.tap(1300)).toBe(false);
    expect(c.tap(2600)).toBe(true);
  });
  it('starts again after 1400 ms without a tap', () => {
    const c = qTapCounter();
    c.tap(0); c.tap(100);
    expect(c.tap(1600)).toBe(false); // counts as the first
    expect(c.tap(1700)).toBe(false);
    expect(c.tap(1800)).toBe(true);
  });
  it('counts a burst of four as one trigger and one more tap', () => {
    const c = qTapCounter();
    const hits = [0, 50, 100, 150].map((t) => c.tap(t));
    expect(hits).toEqual([false, false, true, false]);
  });
});

describe('QAbout', () => {
  beforeEach(() => { jest.useFakeTimers(); });
  afterEach(() => { jest.useRealTimers(); });

  it('shows name, version, detail and the signature', async () => {
    await renderQ(<QAbout scene="gym" art={art} name="Diario Palestra" version="Versione 1.1.4" detail="Codice dell'installazione" />);
    expect(screen.getByText('Diario Palestra')).toBeTruthy();
    expect(screen.getByText('Versione 1.1.4')).toBeTruthy();
    expect(screen.getByText("Codice dell'installazione")).toBeTruthy();
    expect(screen.getByText('Quiete')).toBeTruthy();
  });

  it('plays after three taps and keeps the last pose; more taps do nothing', async () => {
    await renderQ(<QAbout scene="meals" art={art} name="Pasti e spesa" version="Versione 2.0.0" />);
    expect(mascot().props.accessibilityLabel).toBe('Mascotte di Pasti e spesa');
    await fireEvent.press(mascot());
    await fireEvent.press(mascot());
    expect(mascot().props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(mascot());
    expect(mascot().props.accessibilityState.disabled).toBe(true);
    await act(async () => { jest.advanceTimersByTime(2000); });
    expect(mascot().props.accessibilityLabel).toBe('Sassolino nel cestino, tra le verdure');
    await fireEvent.press(mascot());
    expect(mascot().props.accessibilityLabel).toBe('Sassolino nel cestino, tra le verdure');
  });

  it('starts again from the still mascot when the page is left', async () => {
    const ui = (focused: boolean) => <QAbout scene="health" art={art} name="Health to Sheets" version="Versione 0.1.1" focused={focused} />;
    const { rerender } = await renderQ(ui(true));
    for (let i = 0; i < 3; i++) await fireEvent.press(mascot());
    await act(async () => { jest.advanceTimersByTime(2000); });
    expect(mascot().props.accessibilityLabel).toBe('Il cuore e Sassolino, spalla a spalla');
    await rerender(ui(false));
    await rerender(ui(true));
    expect(mascot().props.accessibilityLabel).toBe('Mascotte di Health to Sheets');
    expect(mascot().props.accessibilityState.disabled).toBe(false);
  });

  it('forgets two taps when the page is left', async () => {
    const ui = (focused: boolean) => <QAbout scene="gym" art={art} name="Diario Palestra" version="v" focused={focused} />;
    const { rerender } = await renderQ(ui(true));
    await fireEvent.press(mascot());
    await fireEvent.press(mascot());
    await rerender(ui(false));
    await rerender(ui(true));
    await fireEvent.press(mascot());
    expect(mascot().props.accessibilityState.disabled).toBe(false);
  });

  it('plays with one screen-reader activation', async () => {
    await renderQ(<QAbout scene="gym" art={art} name="Diario Palestra" version="v" />);
    await fireEvent(mascot(), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(mascot().props.accessibilityState.disabled).toBe(true);
  });
});

describe('QTabBar dimple', () => {
  const items = ['Lista', 'Pasti', 'Altro'].map((label) => ({ label, icon: () => null }));
  it('does not add a reader target or a touch target', async () => {
    await renderQ(<QTabBar items={items} index={1} />);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });
});
