import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Image, Pressable, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { useQ } from './theme';

/** One gesture of a mascot: its frames (PNG sources, in order) and how long each is shown (ms). */
export type QMotionGesture = { frames: ImageSourcePropType[]; ms: number[] };
/** The three gestures of a mascot: Idle (a breath, 900 ms), Blink (180 ms) and Happy (one bounce, 520 ms).
 *  An app builds it from its own frames with scripts/make-motion.js. */
export type QMotionSet = { idle: QMotionGesture; blink: QMotionGesture; happy: QMotionGesture };

type Name = 'idle' | 'blink' | 'happy';
type Shown = { name: Name | null; i: number };

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** The frame to show `t` ms into a gesture, or -1 once it is over. */
function frameAt(cum: number[], t: number) {
  for (let i = 0; i < cum.length; i++) if (t < cum[i]) return i;
  return -1;
}

/** A family mascot that moves in small gestures, one at a time: a breath, now and then a blink, and
 *  a happy bounce when `celebrate` changes (or the mascot is tapped, with `tapHappy`). It rests on
 *  the still Idle pose between gestures. With reduced motion, or when `paused` is true (pass
 *  `useIsFocused()` negated: the screen is not in view) or the app is in the background, it shows the still
 *  pose and runs nothing. Only the frame on screen and the next one are decoded.
 *  `holdHappy`: after Happy, stay on `happyStill` (the static Happy pose) instead of going back to Idle.
 *  Decorative by default; `label` makes it an image for screen readers. */
export function QMascotMotion({ motion, size = 120, happyStill, holdHappy = false, celebrate = 0, tapHappy = false, paused = false, rest = 2600, label, style }: {
  motion: QMotionSet;
  size?: number;
  happyStill?: ImageSourcePropType;
  holdHappy?: boolean;
  celebrate?: number;
  tapHappy?: boolean;
  paused?: boolean;
  /** Pause between gestures, ms. */
  rest?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { reduce } = useQ();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [tapped, setTapped] = useState(0);
  const [held, setHeld] = useState(false);
  const [shown, setShown] = useState<Shown>({ name: null, i: 0 });
  const [tick, setTick] = useState(0);
  const lastCelebrate = useRef(celebrate);
  const lastTapped = useRef(0);
  const motionRef = useRef(motion);
  motionRef.current = motion;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setForeground(s !== 'background'));
    return () => sub.remove();
  }, []);

  // running total of ms at the end of each frame, per gesture
  const cum = useMemo(() => {
    const out = {} as Record<Name, number[]>;
    (['idle', 'blink', 'happy'] as Name[]).forEach((n) => {
      let t = 0;
      out[n] = motion[n].ms.map((m) => (t += m));
    });
    return out;
  }, [motion]);

  const active = foreground && !paused && !reduce;
  const happyAsked = celebrate + tapped;

  useEffect(() => {
    if (!active) { setShown({ name: null, i: 0 }); return; }
    let dead = false;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (s: Shown) => { setShown(s); setTick((n) => n + 1); };
    const play = (name: Name, done: () => void) => {
      const total = cum[name][cum[name].length - 1];
      const t0 = now();
      let last = -1;
      const step = () => {
        if (dead) return;
        const i = frameAt(cum[name], now() - t0);
        if (i < 0 || now() - t0 >= total) { show({ name: null, i: 0 }); done(); return; }
        if (i !== last) { last = i; show({ name, i }); }
        raf = requestAnimationFrame(step);
      };
      step();
    };
    const wait = (next: () => void) => { timer = setTimeout(() => { if (!dead) next(); }, rest); };
    const cycle = (nextBlink: boolean) => play(nextBlink ? 'blink' : 'idle', () => wait(() => cycle(!nextBlink)));
    const asked = happyAsked !== lastCelebrate.current + lastTapped.current;
    lastCelebrate.current = celebrate;
    lastTapped.current = tapped;
    if (asked) {
      setHeld(false);
      play('happy', () => {
        if (holdHappy && happyStill) { setHeld(true); return; }
        wait(() => cycle(false));
      });
    } else if (!held) wait(() => cycle(false));
    return () => { dead = true; cancelAnimationFrame(raf); if (timer) clearTimeout(timer); };
    // `held` is read, not watched: it changes only inside this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, happyAsked, cum, rest, holdHappy, happyStill]);

  const m = motionRef.current;
  const restFrame = m.idle.frames[0];
  const current: ImageSourcePropType = shown.name ? m[shown.name].frames[shown.i] : held && happyStill ? happyStill : restFrame;
  const upcoming: ImageSourcePropType = shown.name ? m[shown.name].frames[shown.i + 1] ?? restFrame : restFrame;
  // Two image slots take turns: the visible one shows this frame, the hidden one already loads the next.
  const first = tick % 2 === 0;
  const fill = { position: 'absolute', left: 0, top: 0, width: size, height: size } as const;
  const body = (
    <View
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
      style={[{ width: size, height: size }, style]}
    >
      <Image testID="q-mascot-motion-a" source={first ? current : upcoming} fadeDuration={0} resizeMode="contain" style={[fill, { opacity: first ? 1 : 0 }]} />
      <Image testID="q-mascot-motion-b" source={first ? upcoming : current} fadeDuration={0} resizeMode="contain" style={[fill, { opacity: first ? 0 : 1 }]} />
    </View>
  );
  if (!tapHappy) return body;
  return <Pressable accessible={false} importantForAccessibility={label ? 'auto' : 'no-hide-descendants'} onPress={() => setTapped((n) => n + 1)}>{body}</Pressable>;
}
