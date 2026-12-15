import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qFont, qScale, qText, R, S, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import { QPressable } from './Pressable';
import { DrawnAlert, DrawnCheck } from './icons';
import { QBreathe } from './Breathe';
import { QUnfold } from './Unfold';
import type { QHaptic } from './haptics';

/* ---------------------------------------------------------------- Loading button */

type MorphState = 'idle' | 'loading' | 'done' | 'error';
/** The Morph: the label shrinks into a clay circle with a small Breathe cloud, then a check (done)
 *  or an alert (error) with a short status line; after `hold` it grows back. */
export function QLoadingButton({
  label, onPress, doneText, errorText, soft, block, hold = 1500, pressHaptic, successHaptic = 'success',
}: {
  label: string;
  /** The task. Resolved means done, rejected means error (an Error message overrides errorText). */
  onPress: () => Promise<unknown>;
  doneText?: string;
  errorText?: string;
  soft?: boolean;
  /** Fills the width of its container at rest, instead of fitting the label. */
  block?: boolean;
  hold?: number;
  /** Haptic of the tap. Default: medium, or light with `soft`; null for none. */
  pressHaptic?: QHaptic | null;
  /** Haptic when the task resolves. Default: success; a softer one (light) for a routine task; null for none. */
  successHaptic?: QHaptic | null;
}) {
  const { c, reduce, haptic } = useQ();
  const [s, setS] = useState<MorphState>('idle');
  const [status, setStatus] = useState<string | null>(null);
  const [labelW, setLabelW] = useState(0);
  const [boxW, setBoxW] = useState(0);
  const idleW = block ? boxW : labelW;
  const w = useSharedValue(0);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => {
    if (!idleW) return;
    const target = s === 'idle' ? idleW : 52;
    w.value = reduce || w.value === 0 ? target : withTiming(target, { duration: D.slow, easing: qEase.glide });
  }, [s, idleW, reduce, w]);
  const run = async () => {
    if (s !== 'idle') return;
    haptic(pressHaptic !== undefined ? pressHaptic : soft ? 'light' : 'medium');
    setS('loading'); setStatus(null);
    try {
      await onPress();
      if (!alive.current) return;
      haptic(successHaptic);
      setS('done'); setStatus(doneText ?? null);
    } catch (e) {
      if (!alive.current) return;
      haptic('error');
      setS('error'); setStatus((e instanceof Error && e.message) || errorText || null);
    }
    setTimeout(() => { if (alive.current) { setS('idle'); setStatus(null); } }, hold);
  };
  const err = s === 'error';
  const fill = err || soft ? c.surface : c.accent;
  const fg = err ? c.danger : soft ? c.ink : c.onAccent;
  const box = useAnimatedStyle(() => (w.value ? { width: w.value } : {}));
  const labelStyle = [qText.callout, qFont('700'), { color: fg }];
  return (
    <View style={{ alignItems: 'center' }} onLayout={block ? (e) => setBoxW(Math.floor(e.nativeEvent.layout.width)) : undefined}>
      {/* measures the idle width once, off screen */}
      <Text
        maxFontSizeMultiplier={qScale.control}
        style={[labelStyle, { position: 'absolute', opacity: 0, paddingHorizontal: S[5] }]}
        onLayout={(e) => setLabelW(Math.ceil(e.nativeEvent.layout.width))}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >{label}</Text>
      <QPressable onPress={run} haptic={null} busy={s === 'loading'} accessibilityLabel={status ? `${label}, ${status}` : label}>
        <Animated.View
          style={[
            { height: 52, minWidth: 52, borderRadius: R.full, backgroundColor: fill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
            qClay(err || soft ? c.shadowClay : c.shadowClayAccent).outer,
            box,
          ]}
        >
          <QClayInset shadow={qClay(err || soft ? c.shadowClay : c.shadowClayAccent).inset} radius={R.full} />
          <Pop key={s}>
            {s === 'idle' ? <Text numberOfLines={1} maxFontSizeMultiplier={qScale.control} style={labelStyle}>{label}</Text>
              : s === 'loading' ? <QBreathe size={40} color={fg} spin={4.5} count={150} />
              : <DrawnStatus color={fg} check={s === 'done'} />}
          </Pop>
        </Animated.View>
      </QPressable>
      <FadeLine text={status} color={err ? c.danger : c.inkMuted} />
    </View>
  );
}
/** Enters with a fade and a small scale (from 0.6), on ease-settle. */
function Pop({ children }: { children: React.ReactNode }) {
  const { reduce } = useQ();
  const v = useSharedValue(reduce ? 1 : 0);
  useEffect(() => { if (!reduce) v.value = withTiming(1, { duration: D.base, easing: qEase.settle }); }, [reduce, v]);
  const anim = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value), transform: [{ scale: 0.6 + 0.4 * v.value }] }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}
function DrawnStatus({ color, check }: { color: string; check: boolean }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = withTiming(1, { duration: D.slow, easing: qEase.settle }); }, [v]);
  const end = useDerivedValue(() => Math.min(1, Math.max(0, v.value)));
  return check ? <DrawnCheck color={color} size={24} progress={end} /> : <DrawnAlert color={color} size={24} progress={end} />;
}
function FadeLine({ text, color }: { text: string | null; color: string }) {
  return (
    <QUnfold show={!!text}>
      <Text accessibilityLiveRegion="polite" style={[qText.caption, { color, marginTop: S[2], textAlign: 'center' }]}>{text}</Text>
    </QUnfold>
  );
}
