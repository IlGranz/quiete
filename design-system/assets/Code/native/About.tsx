import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { cancelAnimation, Easing, runOnJS, useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { type Transforms3d, BlurMask, Canvas, FilterMode, Group, Image as SkiaImage, MipmapMode, Oval, Shadow, Skia, useImage } from '@shopify/react-native-skia';
import { qFont, qText, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import type { QMotionGesture } from './MascotMotion';

/* ---------------------------------------------------------------- About page: "Sul bordo" */

/** The three scenes of the About page, one per app. Each plays once after three taps on the mascot
 *  and its last pose stays until the page is left.
 *  - gym, "In equilibrio" (1260 ms): Sassolino comes down onto the stack of weights, which only
 *    then sways, finds its balance and smiles. The stack keeps its size.
 *  - meals, "Sassolino nel cestino" (930 ms): the basket's own happy bounce (520 ms), then
 *    Sassolino rises among the vegetables (410 ms) and stays there.
 *  - health, "Spalla a spalla" (1340 ms): the heart's happy bounce (520 ms), then Sassolino comes
 *    beside it and the heart leans on him at its full size (820 ms). */
export type QAboutScene = 'gym' | 'meals' | 'health';

/** The pictures of a scene, from the app's own copies of the Quiete mascots.
 *  `idle`: the still mascot. `pose`: gym, the welcome pose (the smile on contact); meals and
 *  health, the still happy pose. `happy`: meals and health, the frames of the happy bounce
 *  (QMotionSet.happy). `pebble`: Sassolino, idle (also the signature). */
export type QAboutArt = { idle: ImageSourcePropType; pose: ImageSourcePropType; pebble: ImageSourcePropType; happy?: QMotionGesture };

const DURATION: Record<QAboutScene, number> = { gym: 1260, meals: 930, health: 1340 };
const HAPPY = 520; // the happy bounce of meals and health
const TAPS = 3;
const TAP_WINDOW = 1400; // taps further apart than this start counting again

/** Counts taps: `tap()` returns true on the third one within TAP_WINDOW ms of the one before. */
export function qTapCounter(taps = TAPS, windowMs = TAP_WINDOW) {
  let n = 0;
  let last = -Infinity;
  return {
    tap(now: number) {
      n = now - last > windowMs ? 1 : n + 1;
      last = now;
      if (n >= taps) { n = 0; last = -Infinity; return true; }
      return false;
    },
    reset() { n = 0; last = -Infinity; },
  };
}

type Phase = 'idle' | 'playing' | 'final';

/** The About page card, layout B "Sul bordo": the app's mascot rests on the top edge of a clay card
 *  with the app's name, its version (and an optional line under it), and the signature "Parte di
 *  Quiete" with a small Sassolino. Three taps on the mascot play the app's scene once; its last
 *  pose stays until `focused` turns false (the page is left), then the page starts again from the
 *  still mascot. Taps during the scene and on the last pose do nothing. With reduced motion the
 *  third tap shows the last pose at once. A screen reader plays it with one activation.
 *  The whole scene is drawn on one Skia canvas from one clock; nothing else moves it. */
export function QAbout({ scene, art, name, version, detail, focused = true, mascotLabel, finalLabel, width = 210, style }: {
  scene: QAboutScene;
  art: QAboutArt;
  name: string;
  /** The version as shown, e.g. "Versione 1.1.4" (read it from the running app, do not hard-code it). */
  version: string;
  /** A smaller line under the version (e.g. how the code was installed). */
  detail?: string;
  /** Pass false when the page is not in view: the scene stops and starts again from the beginning. */
  focused?: boolean;
  /** Screen-reader name of the mascot before the scene. */
  mascotLabel?: string;
  /** Screen-reader name of the last pose. */
  finalLabel?: string;
  /** Width of the mascot, dp. */
  width?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { c, reduce } = useQ();
  const t = useSharedValue(-1); // ms into the scene; -1 is the still mascot before it
  const [phase, setPhase] = useState<Phase>('idle');
  const phaseRef = useRef<Phase>('idle');
  const counter = useRef(qTapCounter());
  const total = DURATION[scene];

  const setBoth = useCallback((p: Phase) => { phaseRef.current = p; setPhase(p); }, []);
  const reset = useCallback(() => {
    cancelAnimation(t);
    t.value = -1;
    counter.current.reset();
    setBoth('idle');
  }, [t, setBoth]);
  useEffect(() => { if (!focused) reset(); }, [focused, reset]);
  useEffect(() => () => cancelAnimation(t), [t]);

  const play = useCallback(() => {
    if (phaseRef.current !== 'idle') return;
    counter.current.reset();
    if (reduce) { t.value = total; setBoth('final'); return; }
    setBoth('playing');
    t.value = 0;
    t.value = withTiming(total, { duration: total, easing: Easing.linear }, (done) => { if (done) runOnJS(setBoth)('final'); });
  }, [reduce, setBoth, t, total]);

  const onPress = () => {
    if (phaseRef.current !== 'idle') return;
    if (counter.current.tap(Date.now())) play();
  };

  const card = qClay(c.shadowClay);
  // The gym canvas is taller: Sassolino comes down from above the stack.
  const above = scene === 'gym' ? width * 0.25 : 0;
  const lift = 82; // how far the mascot rises above the card's top edge
  const k = width / 1024;
  const sampling = { filter: FilterMode.Linear, mipmap: MipmapMode.Linear };

  return (
    <View style={[{ paddingTop: lift + above, alignSelf: 'stretch' }, style]}>
      <View style={[{ backgroundColor: c.surface, borderRadius: 30, paddingHorizontal: 16, paddingBottom: 16, alignItems: 'center' }, card.outer]}>
        <QClayInset shadow={card.inset} radius={30} />
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={phase === 'final' ? (finalLabel ?? FINAL_LABEL[scene]) : (mascotLabel ?? `Mascotte di ${name}`)}
          accessibilityHint={phase === 'idle' ? 'Tocca tre volte per una sorpresa' : undefined}
          accessibilityState={{ disabled: phase !== 'idle' }}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'activate') play(); }}
          style={{ width, height: width, marginTop: -lift }}
        >
          <Canvas pointerEvents="none" style={{ position: 'absolute', left: 0, top: -above, width, height: width + above }}>
            {/* the soft ground shadow under the mascot */}
            <Oval x={width * 0.23} y={above + width * 0.82} width={width * 0.54} height={width * 0.07} color="rgba(52,39,22,0.19)">
              <BlurMask blur={7} style="normal" />
            </Oval>
            <Group transform={[{ scale: k }]}>
              {scene === 'gym' ? <GymScene t={t} art={art} sampling={sampling} /> : null}
              {scene === 'meals' ? <MealsScene t={t} art={art} sampling={sampling} /> : null}
              {scene === 'health' ? <HealthScene t={t} art={art} sampling={sampling} /> : null}
            </Group>
          </Canvas>
        </Pressable>
        <Text maxFontSizeMultiplier={1.6} style={[qFont('800'), { fontSize: 27, lineHeight: 33, letterSpacing: -1, color: c.ink, textAlign: 'center', marginBottom: 6 }]}>{name}</Text>
        <Text style={[qText.body, qFont('500'), { fontSize: 15, lineHeight: 24, color: c.inkMuted, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{version}</Text>
        {detail ? <Text style={[qText.caption, qFont('500'), { fontSize: 13, lineHeight: 18, color: c.inkMuted, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{detail}</Text> : null}
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 7, borderTopWidth: 1, borderTopColor: c.line, marginTop: 22, paddingTop: 12 }}>
          <Image source={art.pebble} accessibilityIgnoresInvertColors style={{ width: 46, height: 46 }} />
          <Text style={[qFont('500'), { fontSize: 15, lineHeight: 22, color: c.inkMuted }]}>
            Parte di <Text style={[qFont('800'), { color: c.accentInk }]}>Quiete</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const FINAL_LABEL: Record<QAboutScene, string> = {
  gym: 'Sassolino in equilibrio sulla pila di pesi, che sorride',
  meals: 'Sassolino nel cestino, tra le verdure',
  health: 'Il cuore e Sassolino, spalla a spalla',
};

/* ---------------------------------------------------------------- the scenes (1024 units wide) */

type Sampling = { filter: FilterMode; mipmap: MipmapMode };
type SceneProps = { t: SharedValue<number>; art: QAboutArt; sampling: Sampling };
const smooth = (x: number) => {
  'worklet';
  const v = Math.max(0, Math.min(1, x));
  return v * v * (3 - 2 * v);
};

/** One picture of a scene: drawn at (x, y, w, h) inside its group, which moves it. */
function Pic({ source, x, y, w, h = w, opacity, transform, shadow, sampling }: {
  source: ImageSourcePropType;
  x: number; y: number; w: number; h?: number;
  opacity?: { readonly value: number } | number;
  transform?: { readonly value: Transforms3d };
  shadow?: { dx: number; dy: number; color: string };
  sampling: Sampling;
}) {
  const image = useImage(source as number);
  return (
    <Group opacity={opacity as SharedValue<number>} transform={transform as SharedValue<Transforms3d>}>
      <SkiaImage image={image} x={x} y={y} width={w} height={h} fit="fill" sampling={sampling}>
        {shadow ? <Shadow dx={shadow.dx} dy={shadow.dy} blur={7.5} color={shadow.color} /> : null}
      </SkiaImage>
    </Group>
  );
}

/** The happy bounce of meals and health: one frame on screen at a time, by the scene's clock. */
function HappyFrames({ t, frames, sampling }: { t: SharedValue<number>; frames: QMotionGesture; sampling: Sampling }) {
  return (
    <>
      {frames.frames.map((f, i) => <Frame key={i} t={t} i={i} n={frames.frames.length} source={f} sampling={sampling} />)}
    </>
  );
}
function Frame({ t, i, n, source, sampling }: { t: SharedValue<number>; i: number; n: number; source: ImageSourcePropType; sampling: Sampling }) {
  const opacity = useDerivedValue<number>(() => {
    if (t.value < 0 || t.value >= HAPPY) return 0;
    return Math.min(n - 1, Math.floor((t.value * n) / HAPPY)) === i ? 1 : 0;
  });
  return <Pic source={source} x={0} y={0} w={1024} opacity={opacity} sampling={sampling} />;
}

const PEBBLE_SHADOW = { dx: 4, dy: 9, color: 'rgba(24,35,34,0.31)' };

function GymScene({ t, art, sampling }: SceneProps) {
  // p: 0 to 1 over the scene. Sassolino falls for the first 39%, then the stack sways (r).
  const m = useDerivedValue(() => {
    const p = Math.max(0, Math.min(1, t.value / DURATION.gym));
    const fall = Math.min(1, p / 0.39);
    const r = Math.max(0, (p - 0.39) / 0.61);
    const sway = Math.sin(2 * Math.PI * r) * Math.pow(Math.sin(Math.PI * r), 0.7);
    const tilt = -0.057 * sway;
    const offset = -99 * (1 - smooth(r)) + 42 * sway - 46 * (1 - fall);
    return { fall, r, sway, tilt, offset };
  });
  const stack = useDerivedValue<Transforms3d>(() => [{ translateX: 512 }, { translateY: 1107 }, { rotate: m.value.tilt }]);
  const idleOn = useDerivedValue<number>(() => (m.value.r > 0 ? 0 : 1));
  const smileOn = useDerivedValue<number>(() => (m.value.r > 0 ? 1 : 0));
  const pebble = useDerivedValue<Transforms3d>(() => {
    const { fall, r, sway, tilt, offset } = m.value;
    const x = 512 + 678 * Math.sin(tilt) + offset;
    const top = 1107 - 678 * Math.cos(tilt);
    return [{ translateX: x }, { translateY: top + 6 + offset * tilt - 112 * (1 - fall * fall) }, { rotate: -0.32 * (1 - smooth(r)) + 0.16 * sway }];
  });
  const pebbleOn = useDerivedValue<number>(() => (t.value < 0 ? 0 : smooth(m.value.fall * 1.9)));
  return (
    <>
      <Pic source={art.idle} x={-512} y={-851} w={1024} transform={stack} opacity={idleOn} sampling={sampling} />
      <Pic source={art.pose} x={-512} y={-851} w={1024} transform={stack} opacity={smileOn} sampling={sampling} />
      <Pic source={art.pebble} x={-201} y={-322} w={402} transform={pebble} opacity={pebbleOn} shadow={PEBBLE_SHADOW} sampling={sampling} />
    </>
  );
}

// The basket's front, drawn again over Sassolino so he sits inside it (1024 units).
const BASKET_FRONT = 'M280 460 L290 390 Q306 278 408 288 Q459 292 482 342 Q503 334 522 348 L556 368 L570 361 L580 349 L635 344 L666 369 L718 395 L760 460 V910 H280Z';
let basketFront: ReturnType<typeof Skia.Path.MakeFromSVGString> | undefined;

function MealsScene({ t, art, sampling }: SceneProps) {
  if (basketFront === undefined) basketFront = Skia.Path.MakeFromSVGString(BASKET_FRONT);
  const idleOn = useDerivedValue<number>(() => (t.value < 0 ? 1 : 0));
  const after = useDerivedValue<number>(() => (t.value >= HAPPY ? 1 : 0));
  const rise = useDerivedValue<Transforms3d>(() => {
    const u = Math.max(0, Math.min(1, (t.value - HAPPY) / (DURATION.meals - HAPPY)));
    return [{ translateX: 357 }, { translateY: 75 + 296 * Math.pow(1 - u, 3) - 9 * Math.sin(Math.PI * u) }];
  });
  return (
    <>
      <Pic source={art.idle} x={0} y={0} w={1024} opacity={idleOn} sampling={sampling} />
      {art.happy ? <HappyFrames t={t} frames={art.happy} sampling={sampling} /> : null}
      <Group opacity={after as SharedValue<number>}>
        <Pic source={art.pose} x={0} y={0} w={1024} sampling={sampling} />
        <Pic source={art.pebble} x={0} y={0} w={369} transform={rise} shadow={{ dx: 5, dy: 10, color: 'rgba(57,46,23,0.28)' }} sampling={sampling} />
        {basketFront ? (
          <Group clip={basketFront}>
            <Pic source={art.pose} x={0} y={0} w={1024} sampling={sampling} />
          </Group>
        ) : null}
      </Group>
    </>
  );
}

function HealthScene({ t, art, sampling }: SceneProps) {
  const idleOn = useDerivedValue<number>(() => (t.value < 0 ? 1 : 0));
  const m = useDerivedValue(() => {
    const p = Math.max(0, Math.min(1, (t.value - HAPPY) / (DURATION.health - HAPPY)));
    const u = smooth(p / 0.78);
    const v = smooth((p - 0.5) / 0.5);
    return { u, v, lean: 0.105 * v + 0.025 * Math.sin(Math.PI * v) };
  });
  const after = useDerivedValue<number>(() => (t.value >= HAPPY ? 1 : 0));
  const heart = useDerivedValue<Transforms3d>(() => [{ translateX: 512 - 104 * m.value.u }, { translateY: 869 }, { rotate: m.value.lean }]);
  const pebble = useDerivedValue<Transforms3d>(() => [
    { translateX: 824 - 102 * m.value.u },
    { translateY: 880 - 35 * Math.sin(Math.PI * m.value.u) },
    { rotate: -0.08 * (1 - m.value.v) },
  ]);
  const pebbleOn = useDerivedValue<number>(() => (t.value >= HAPPY ? m.value.u : 0));
  return (
    <>
      <Pic source={art.idle} x={0} y={0} w={1024} opacity={idleOn} sampling={sampling} />
      {art.happy ? <HappyFrames t={t} frames={art.happy} sampling={sampling} /> : null}
      <Pic source={art.pose} x={-512} y={-868} w={1024} transform={heart} opacity={after} sampling={sampling} />
      <Pic source={art.pebble} x={-253} y={-405} w={506} transform={pebble} opacity={pebbleOn} shadow={PEBBLE_SHADOW} sampling={sampling} />
    </>
  );
}

