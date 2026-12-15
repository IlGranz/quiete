import { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { qClay, QClayInset } from './clay';
import { DISABLED } from './choice';
import { R, useQ } from './theme';

/* ---------------------------------------------------------------- Slider */

const THUMB = 28;

/** Picks a number along a line: a sunken 10px track, an accent fill, a raised 28px thumb inside a 44px
 *  touch area. The thumb follows the finger 1:1; the value snaps to `step`, playing the selection
 *  haptic at each new value. Screen readers adjust it with the swipe up and down actions. `label` is its name.
 *  Show the value yourself (a QText next to it): the slider only draws the control. */
export function QSlider({ value, onChange, min = 0, max = 100, step = 1, label, disabled }: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  disabled?: boolean;
}) {
  const { c, haptic } = useQ();
  const [w, setW] = useState(0);
  const [held, setHeld] = useState(false);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const snap = (n: number) => clamp(Math.round((n - min) / step) * step + min);
  const now = clamp(value);
  const ratio = max === min ? 0 : (now - min) / (max - min);
  const travel = Math.max(0, w - THUMB);
  // the latest values for the gesture, which is created once
  const live = useRef({ w: 0, now, onChange, disabled, snap: snap });
  live.current = { w, now, onChange, disabled, snap };
  const startRatio = useRef(0);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !live.current.disabled,
    onMoveShouldSetPanResponder: () => !live.current.disabled,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      setHeld(true);
      const room = Math.max(1, live.current.w - THUMB);
      // a touch on the track jumps the thumb there; a touch on the thumb does not move it
      startRatio.current = Math.min(1, Math.max(0, (e.nativeEvent.locationX - THUMB / 2) / room));
      move(0);
    },
    onPanResponderMove: (_, g) => move(g.dx),
    onPanResponderRelease: () => setHeld(false),
    onPanResponderTerminate: () => setHeld(false),
  })).current;
  function move(dx: number) {
    const { w: width, now: cur, onChange: change, snap: fit } = live.current;
    const room = Math.max(1, width - THUMB);
    const r = Math.min(1, Math.max(0, startRatio.current + dx / room));
    const next = fit(min + r * (max - min));
    if (next !== cur) { haptic('selection'); change(next); }
  }
  const track = qClay(c.shadowClayPressed);
  const thumb = qClay(held ? c.shadowClayPressed : c.shadowClaySm);
  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now }}
      accessibilityState={{ disabled: !!disabled }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (disabled) return;
        const next = clamp(now + (e.nativeEvent.actionName === 'increment' ? step : -step));
        if (next !== now) onChange(next);
      }}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[{ height: 44, justifyContent: 'center' }, disabled ? DISABLED : null]}
      {...pan.panHandlers}
    >
      <View pointerEvents="none" style={[{ height: 10, borderRadius: R.full, overflow: 'hidden', backgroundColor: c.surfaceSunken }, track.outer]}>
        <QClayInset shadow={track.inset} radius={R.full} />
        <View style={{ width: THUMB / 2 + ratio * travel, height: 10, borderRadius: R.full, backgroundColor: c.accent }} />
      </View>
      <View
        pointerEvents="none"
        style={[
          { position: 'absolute', left: ratio * travel, top: 8, width: THUMB, height: THUMB, borderRadius: R.full, backgroundColor: c.surfaceRaised, transform: [{ scale: held ? 1.08 : 1 }] },
          disabled ? null : thumb.outer,
        ]}
      >
        <QClayInset shadow={disabled ? null : thumb.inset} radius={R.full} />
      </View>
    </View>
  );
}
