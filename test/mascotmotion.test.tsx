import { act, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { QMascotMotion, type QMotionGesture, type QMotionSet } from 'quiete';
import { renderQ } from './helpers';

const g = (n: number, base: number): QMotionGesture => ({ frames: Array.from({ length: n }, (_, i) => base + i), ms: Array(n).fill(100) });
const motion: QMotionSet = { idle: g(3, 1), blink: g(2, 10), happy: g(2, 20) };
const sources = () => [screen.getByTestId('q-mascot-motion-a', { hidden: true }), screen.getByTestId('q-mascot-motion-b', { hidden: true })].map((i: any) => i.props.source);

describe('QMascotMotion', () => {
  beforeEach(() => { jest.useFakeTimers(); });
  afterEach(() => { jest.useRealTimers(); });

  it('rests on the first Idle frame and is decorative by default', async () => {
    await renderQ(<QMascotMotion motion={motion} size={96} />);
    expect(sources()).toContain(1);
    expect(screen.queryByRole('image')).toBeNull();
  });
  it('is an image for screen readers with a label', async () => {
    await renderQ(<QMascotMotion motion={motion} label="Mascotte" />);
    expect(screen.getByLabelText('Mascotte')).toBeTruthy();
  });
  it('plays Idle after the rest, one frame at a time, then returns to rest', async () => {
    await renderQ(<QMascotMotion motion={motion} rest={500} />);
    await act(async () => { jest.advanceTimersByTime(520); });
    await act(async () => { jest.advanceTimersByTime(120); });
    expect(sources()).toEqual(expect.arrayContaining([2]));
    await act(async () => { jest.advanceTimersByTime(400); });
    expect(sources()[0]).toBe(1);
  });
  it('plays Happy when celebrate changes and holds the still Happy pose', async () => {
    const { rerender } = await renderQ(<QMascotMotion motion={motion} celebrate={0} happyStill={99} holdHappy />);
    await rerender(<QMascotMotion motion={motion} celebrate={1} happyStill={99} holdHappy />);
    await act(async () => { jest.advanceTimersByTime(120); });
    expect(sources()).toEqual(expect.arrayContaining([21]));
    await act(async () => { jest.advanceTimersByTime(400); });
    expect(sources()).toContain(99);
  });
  it('shows nothing but the still pose when paused', async () => {
    await renderQ(<QMascotMotion motion={motion} rest={10} paused />);
    await act(async () => { jest.advanceTimersByTime(2000); });
    expect(sources().every((s: number) => s === 1)).toBe(true);
  });
  it('stops in the background', async () => {
    let cb: (s: string) => void = () => {};
    jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, f: any) => { cb = f; return { remove() {} }; }) as any);
    await renderQ(<QMascotMotion motion={motion} rest={10} />);
    await act(async () => { cb('background'); });
    await act(async () => { jest.advanceTimersByTime(2000); });
    expect(sources().every((s: number) => s === 1)).toBe(true);
  });
});
