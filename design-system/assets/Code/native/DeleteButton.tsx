import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { BlurMask, Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import { D, qEase, qFont, qOverlay, qScale, qText, useQ } from './theme';
import { CloseX } from './icons';

/* ---------------------------------------------------------------- Delete button (Melt) */

/** The bridge between two circles, metaball style: full while they overlap, its neck thinning to
 *  nothing once they are maxGap apart. Returns the four points and handles, or null. */
function metaball(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number, maxGap: number) {
  'worklet';
  const dx = x2 - x1, dy = y2 - y1;
  const d = Math.hypot(dx, dy), touch = r1 + r2;
  if (d < 0.5 || d <= Math.abs(r1 - r2) || d >= touch + maxGap) return null;
  const v = 0.5 * (1 - Math.min(1, Math.max(0, (d - touch) / maxGap)));
  if (v < 0.01) return null;
  let u1 = 0, u2 = 0;
  if (d < touch) {
    u1 = Math.acos(Math.min(1, Math.max(-1, (r1 * r1 + d * d - r2 * r2) / (2 * r1 * d))));
    u2 = Math.acos(Math.min(1, Math.max(-1, (r2 * r2 + d * d - r1 * r1) / (2 * r2 * d))));
  }
  const angle = Math.atan2(dy, dx);
  const spread = Math.acos(Math.min(1, Math.max(-1, (r1 - r2) / d)));
  const a1 = angle + u1 + (spread - u1) * v;
  const a2 = angle - u1 - (spread - u1) * v;
  const a3 = angle + Math.PI - u2 - (Math.PI - u2 - spread) * v;
  const a4 = angle - Math.PI + u2 + (Math.PI - u2 - spread) * v;
  const at = (cx: number, cy: number, a: number, r: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const p1 = at(x1, y1, a1, r1), p2 = at(x1, y1, a2, r1), p3 = at(x2, y2, a3, r2), p4 = at(x2, y2, a4, r2);
  const k = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / touch) * Math.min(1, (d * 2) / touch);
  const h1 = at(p1[0], p1[1], a1 - Math.PI / 2, r1 * k), h2 = at(p2[0], p2[1], a2 + Math.PI / 2, r1 * k);
  const h3 = at(p3[0], p3[1], a3 + Math.PI / 2, r2 * k), h4 = at(p4[0], p4[1], a4 - Math.PI / 2, r2 * k);
  return { p1, p2, p3, p4, h1, h2, h3, h4 };
}

/** The Melt: delete with confirmation, without a dialog. The first tap slides the pill left, turns
 *  it dark and makes it read confirmLabel while a round close button melts out of its right end
 *  and comes clean away. The second tap confirms; the close button disarms it. */
export function QDeleteButton({
  onConfirm, label, confirmLabel, cancelLabel,
}: { onConfirm: () => void; label?: string; confirmLabel?: string; cancelLabel?: string }) {
  const { c, reduce, haptic, strings } = useQ();
  label = label ?? strings.delete; confirmLabel = confirmLabel ?? strings.confirm; cancelLabel = cancelLabel ?? strings.cancel;
  const [armed, setArmed] = useState(false);
  const [labelW, setLabelW] = useState(0);
  const h = 52, gap = 16, rest = (gap + h) / 2, M = 20;
  const pillW = Math.max(140, labelW + 56);
  const slide = useSharedValue(0), tint = useSharedValue(0), show = useSharedValue(0);
  const pressPill = useSharedValue(1), pressDot = useSharedValue(1);
  const arm = (on: boolean) => {
    setArmed(on);
    if (reduce) { slide.value = tint.value = show.value = on ? 1 : 0; return; }
    slide.value = withTiming(on ? 1 : 0, { duration: D.slow, easing: qEase.settle });
    tint.value = withTiming(on ? 1 : 0, { duration: 300, easing: qEase.soft });
    show.value = on ? withDelay(D.slow * 0.45, withTiming(1, { duration: D.slow * 0.55 })) : withTiming(0, { duration: D.base });
  };
  const press = (sv: SharedValue<number>, down: boolean) => {
    sv.value = withTiming(down ? 0.95 : 1, down ? { duration: D.instant, easing: qEase.soft } : { duration: D.base, easing: qEase.settle });
  };
  const danger = c.danger, ink = c.ink;
  const pillX = useDerivedValue(() => rest * (1 - slide.value));
  const dotX = useDerivedValue(() => rest + (pillW - h) / 2 + (pillW + gap - (rest + (pillW - h) / 2)) * slide.value);
  const color = useDerivedValue(() => interpolateColor(tint.value, [0, 1], [danger, ink]));
  const pillPath = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    const s = pressPill.value, r = h / 2, cx = pillX.value + pillW / 2;
    p.addRRect(Skia.RRectXY(Skia.XYWHRect(cx - (pillW * s) / 2, r - (h * s) / 2, pillW * s, h * s), r * s, r * s));
    return p.detach();
  });
  const dotPath = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    p.addCircle(dotX.value + h / 2, h / 2, (h / 2) * pressDot.value);
    return p.detach();
  });
  const bridgePath = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    const r = h / 2, cx = pillX.value + pillW / 2;
    const capX = cx + (pillW / 2 - r) * pressPill.value;
    const m = metaball(capX, r, r * pressPill.value, dotX.value + r, r, r * pressDot.value, 14);
    if (m) {
      p.moveTo(m.p1[0], m.p1[1]);
      p.cubicTo(m.h1[0], m.h1[1], m.h3[0], m.h3[1], m.p3[0], m.p3[1]);
      p.lineTo(m.p4[0], m.p4[1]);
      p.cubicTo(m.h4[0], m.h4[1], m.h2[0], m.h2[1], m.p2[0], m.p2[1]);
      p.close();
    }
    return p.detach();
  });
  const pillBox = useAnimatedStyle(() => ({ transform: [{ translateX: pillX.value }, { scale: pressPill.value }] }));
  const dotBox = useAnimatedStyle(() => ({ transform: [{ translateX: dotX.value }, { scale: pressDot.value }], opacity: show.value }));
  const out = useAnimatedStyle(() => ({ opacity: 1 - tint.value, transform: [{ translateY: -8 * tint.value }] }));
  const inn = useAnimatedStyle(() => ({ opacity: tint.value, transform: [{ translateY: 8 * (1 - tint.value) }] }));
  const textStyle = [qText.callout, qFont('700'), { color: c.bg }];
  const W = pillW + gap + h;
  return (
    <View style={{ width: W, height: h }}>
      <Text
        maxFontSizeMultiplier={qScale.control}
        style={[textStyle, { position: 'absolute', opacity: 0 }]}
        onLayout={(e) => setLabelW(Math.max(labelW, Math.ceil(e.nativeEvent.layout.width)))}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >{label.length > confirmLabel.length ? label : confirmLabel}</Text>
      {/* The canvas overflows the button by M on each side, so the soft shadow and the round ends
          are not cut when the armed pill and the close button touch the edges. */}
      <Canvas style={{ position: 'absolute', left: -M, top: -12, width: W + 2 * M, height: h + 30 }} pointerEvents="none">
        <Group transform={[{ translateX: M }, { translateY: 12 }]}>
          <Group transform={[{ translateY: 6 }]} color={qOverlay.shadow}>
            <BlurMask blur={6} style="normal" />
            <Path path={pillPath} />
            <Path path={dotPath} />
            <Path path={bridgePath} />
          </Group>
          <Path path={pillPath} color={color} />
          <Path path={dotPath} color={color} />
          <Path path={bridgePath} color={color} />
        </Group>
      </Canvas>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: h, height: h }, dotBox]} pointerEvents={armed ? 'auto' : 'none'}>
        <Pressable
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
          onPressIn={() => press(pressDot, true)}
          onPressOut={() => press(pressDot, false)}
          onPress={() => { haptic('light'); arm(false); }}
        >
          <CloseX color={c.bg} size={20} />
        </Pressable>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: pillW, height: h }, pillBox]}>
        <Pressable
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          accessibilityRole="button"
          accessibilityLabel={armed ? confirmLabel : label}
          onPressIn={() => press(pressPill, true)}
          onPressOut={() => press(pressPill, false)}
          onPress={() => {
            if (armed) { haptic('warning'); onConfirm(); } else { haptic('medium'); arm(true); }
          }}
        >
          <Animated.Text maxFontSizeMultiplier={qScale.control} style={[textStyle, { position: 'absolute' }, out]}>{label}</Animated.Text>
          <Animated.Text maxFontSizeMultiplier={qScale.control} style={[textStyle, { position: 'absolute' }, inn]}>{confirmLabel}</Animated.Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
