import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { BlurMask, Canvas, Circle, Group, SweepGradient, useClock, vec } from '@shopify/react-native-skia';
import { BlurTargetView, BlurView } from 'expo-blur';
import { D, qEase, qFont, qText, S, useQ } from './theme';

/* ---------------------------------------------------------------- Finish wave */

/** The ref type of a React Native View (pass one to QFinishWave.play). */
export type QViewRef = React.ComponentRef<typeof View>;
const IRIS = ['#F6C3D8', '#CFC6FF', '#B8DFF2', '#C3ECD6', '#FBE0B6', '#F6C3D8'];
export type QFinishWaveHandle = {
  /** Plays the wave from the centre of `from` (the button that ended the task), or from a point. */
  play: (from?: React.RefObject<QViewRef | null> | { x: number; y: number }) => void;
  reset: () => void;
};
/** The one loud moment of the system: a soft iridescent aura lights up on the pressed button, a
 *  wave rolls out of it over the whole area leaving a dark frosted haze, and the summary breathes
 *  in line by line. Use it once per flow. */
export const QFinishWave = forwardRef<QFinishWaveHandle, {
  children: React.ReactNode;
  /** Lines of the summary, top to bottom (use QFinishEyebrow, QFinishBig, QFinishRow, buttons). */
  summary: React.ReactNode[];
  onFinish?: () => void;
  style?: StyleProp<ViewStyle>;
}>(function QFinishWave({ children, summary, onFinish, style }, ref) {
  const { reduce, haptic } = useQ();
  const box = useRef<QViewRef>(null);
  // On Android the blur reads what is inside this target (expo-blur's BlurTargetView); without
  // one it falls back to a plain translucent layer, so the haze would not blur at all.
  const target = useRef<QViewRef>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState(false);
  const [lines, setLines] = useState(false);
  const ox = useSharedValue(0), oy = useSharedValue(0), far = useSharedValue(0);
  const p = useSharedValue(0), auraIn = useSharedValue(0), dim = useSharedValue(0), leave = useSharedValue(0);
  const clock = useClock();
  const buzz = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(buzz.current), []);

  const start = useCallback((x: number, y: number) => {
    const { w, h } = size;
    ox.value = x; oy.value = y;
    far.value = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
    leave.value = 0; dim.value = 0; p.value = 0; auraIn.value = 0;
    setLines(false);
    setActive(true);
    // The one loud moment also has the strongest outcome haptic, as the wave sets off. Give the
    // button that plays it haptic={null}, so the tap does not buzz first.
    clearTimeout(buzz.current);
    buzz.current = setTimeout(() => haptic('success'), reduce ? 0 : D.instant);
    if (reduce) { p.value = 1; auraIn.value = 0; setLines(true); onFinish?.(); return; }
    auraIn.value = withTiming(1, { duration: D.base, easing: qEase.soft });
    p.value = withDelay(D.instant, withTiming(1, { duration: D.gentle * 1.9, easing: Easing.linear }));
  }, [size, reduce, haptic, onFinish, ox, oy, far, leave, dim, p, auraIn]);

  useImperativeHandle(ref, () => ({
    play: (from) => {
      if (active) return;
      if (from && 'current' in from) {
        const node = from.current;
        if (node && box.current) {
          node.measureLayout(box.current as any, (x: number, y: number, w: number, h: number) => start(x + w / 2, y + h / 2), () => start(size.w / 2, size.h / 2));
          return;
        }
      } else if (from) return start(from.x, from.y);
      start(size.w / 2, size.h / 2);
    },
    reset: () => {
      if (!active) return;
      leave.value = withTiming(1, { duration: 360 }, (done) => {
        if (done) runOnJS(setActive)(false);
      });
    },
  }), [active, start, size, leave]);

  const showLines = useCallback(() => { setLines(true); dim.value = withTiming(1, { duration: D.slow }); onFinish?.(); }, [onFinish, dim]);
  useAnimatedReaction(() => p.value > 0.62, (now, before) => { if (now && !before && !reduce) runOnJS(showLines)(); });

  const r = useDerivedValue(() => {
    const e = 0.22 * p.value + 0.78 * p.value * p.value; // sets off at once, then gathers speed
    return reduce ? far.value + 400 : 16 + (far.value + 260 - 16) * e;
  });
  const band = useDerivedValue(() => 22 + r.value * 0.14);
  const haze = useAnimatedStyle(() => {
    const rh = Math.max(0, r.value - band.value * 0.5);
    return { left: ox.value - rh, top: oy.value - rh, width: rh * 2, height: rh * 2, borderRadius: rh };
  });
  // The blur keeps the size of the whole area and only its round window grows: resizing a native
  // blur on every frame is slow on Android.
  const hazeInner = useAnimatedStyle(() => {
    const rh = Math.max(0, r.value - band.value * 0.5);
    return { left: rh - ox.value, top: rh - oy.value };
  });
  const fadeAll = useAnimatedStyle(() => ({ opacity: 1 - leave.value }));
  const center = useDerivedValue(() => vec(ox.value, oy.value));
  const turn = useDerivedValue(() => [{ rotate: ((clock.value / 6000) % 1) * Math.PI * 2 }]);
  const ringR = useDerivedValue(() => Math.max(0, r.value - band.value * 0.6));
  const ringW = useDerivedValue(() => band.value * 1.1);
  const ringOpacity = useDerivedValue(() => (p.value > 0 && p.value < 1 ? 0.9 : 0));
  const auraR = useDerivedValue(() => {
    const breathe = 0.5 - 0.5 * Math.cos((2 * Math.PI * (clock.value / 1000)) / 5.2);
    return 100 * (0.2 + 0.8 * auraIn.value) * (1 + 0.18 * breathe);
  });
  const auraOpacity = useDerivedValue(() => 0.95 * auraIn.value * (1 - 0.42 * dim.value));

  return (
    <View
      ref={box}
      collapsable={false}
      style={[{ overflow: 'hidden' }, style]}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <BlurTargetView ref={target} style={{ flexGrow: 1, flexShrink: 1, alignSelf: 'stretch' }}>
        {children}
      </BlurTargetView>
      {active ? (
        <Animated.View style={[StyleSheet.absoluteFill, fadeAll]}>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', overflow: 'hidden' }, haze]}>
            <Animated.View style={[{ position: 'absolute', width: size.w, height: size.h }, hazeInner]}>
              <BlurView
                intensity={80}
                tint="dark"
                blurTarget={target}
                blurMethod="dimezisBlurViewSdk31Plus"
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18,15,13,0.5)' }]} />
          </Animated.View>
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <Group transform={turn} origin={center}>
              <Circle c={center} r={ringR} style="stroke" strokeWidth={ringW} opacity={ringOpacity} blendMode="screen">
                <SweepGradient c={center} colors={IRIS} />
                <BlurMask blur={6} style="normal" />
              </Circle>
              <Circle c={center} r={auraR} opacity={auraOpacity} blendMode="screen">
                <SweepGradient c={center} colors={IRIS} />
                <BlurMask blur={26} style="normal" />
              </Circle>
            </Group>
          </Canvas>
          <View pointerEvents={lines ? 'box-none' : 'none'} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: S[5], gap: S[2] }]}>
            {lines ? summary.map((line, i) => <BreathIn key={i} index={i}>{line}</BreathIn>) : null}
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
});
function BreathIn({ index, children }: { index: number; children: React.ReactNode }) {
  const { reduce } = useQ();
  const v = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) v.value = withDelay(D.stagger * 2 * index, withTiming(1, { duration: D.slow, easing: qEase.soft }));
  }, [index, reduce, v]);
  const anim = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: 12 * (1 - v.value) }] }));
  return <Animated.View style={[{ alignSelf: 'stretch', alignItems: 'center' }, anim]}>{children}</Animated.View>;
}
const ON_HAZE = '#F6F2EA';
/** Summary pieces for QFinishWave. */
export function QFinishEyebrow({ children }: { children: string }) {
  return <Text style={[qText.caption, qFont('600'), { color: ON_HAZE, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.75 }]}>{children}</Text>;
}
export function QFinishBig({ children }: { children: string }) {
  return <Text style={[qFont('800'), { color: ON_HAZE, fontSize: 44, lineHeight: 48, letterSpacing: -0.9, marginBottom: S[3], fontVariant: ['tabular-nums'] }]}>{children}</Text>;
}
export function QFinishRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', maxWidth: 280, paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.14)' }}>
      <Text style={[qText.callout, { color: ON_HAZE }]}>{label}</Text>
      <Text style={[qText.callout, qFont('700'), { color: ON_HAZE, fontVariant: ['tabular-nums'] }]}>{value}</Text>
    </View>
  );
}
