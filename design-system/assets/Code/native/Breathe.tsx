import { useEffect, useMemo } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { Canvas, Picture, PointMode, Skia, StrokeCap, useClock, vec } from '@shopify/react-native-skia';
import { useQ } from './theme';

/* ---------------------------------------------------------------- Breathe */

type BreatheBase = { pts: number[]; n: number };
function breatheBase(n: number): BreatheBase {
  const pts: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2, rr = Math.sqrt(1 - y * y), th = golden * i;
    let h = Math.sin(i * 12.9898) * 43758.5453; h -= Math.floor(h);
    let j = Math.sin(i * 78.233) * 12543.31; j -= Math.floor(j);
    // a little jitter so the points never read as a grid
    pts.push(Math.cos(th) * rr + (h - 0.5) * 0.03, y + (j - h) * 0.02, Math.sin(th) * rr + (j - 0.5) * 0.03, 0.5 + h * 0.8);
  }
  return { pts, n };
}

/** The Quiete loader: a cloud of points on a slowly turning sphere that breathes in and out
 *  (one breath every 4.2 s) while two ripples travel over it. Pair it with a line of text. */
export function QBreathe({
  size = 160, color, spin = 1, count, running = true, style, label,
}: {
  /** When it stands for loading on its own, what is loading (read as a progress bar). Leave it out
   *  inside a control that already says so (the loading button). */
  label?: string;
  size?: number;
  /** accent-ink by default. */
  color?: string;
  /** Turning speed, × the calm default (the loading button uses 4.5). */
  spin?: number;
  count?: number;
  running?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c, reduce } = useQ();
  const ink = color ?? c.accentInk;
  const n = count ?? Math.max(90, Math.min(1800, Math.round(size * size * 0.085)));
  const base = useMemo(() => breatheBase(n), [n]);
  const clock = useClock();
  const frozen = useSharedValue(0);
  const live = running && !reduce;
  useEffect(() => { if (!live) frozen.value = clock.value; }, [live, clock, frozen]);
  const picture = useDerivedValue(() => {
    const W = size, H = size, LAYERS = 9;
    const t = (live ? clock.value : frozen.value) / 1000;
    const small = size < 80, floor = small ? 0.35 : 0.1;
    const Rr = size * 0.33, dot = Math.max(small ? 0.9 : 0.55, Rr / 120);
    const inhale = 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 4.2);
    const swell = 1 + 0.09 * inhale, ripple = 0.06 + 0.09 * inhale, twist = 0.55 * Math.sin(t * 0.45);
    const ay = t * 0.32 * spin, ax = 0.42 + 0.1 * Math.sin(t * 0.27);
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    // two size buckets per depth layer
    const buckets: { x: number; y: number }[][] = [];
    for (let b = 0; b < LAYERS * 2; b++) buckets.push([]);
    const p = base.pts;
    for (let i = 0; i < base.n; i++) {
      const k = i * 4;
      let x = p[k], y = p[k + 1], z = p[k + 2];
      const d = swell + ripple * Math.sin(2.6 * x + 1.5 * t) * Math.cos(2.2 * y - 1.2 * t) + 0.035 * Math.sin(4.4 * z + 3.1 * y + 2.1 * t);
      x *= d * 1.08; y *= d * 0.9; z *= d;
      const tw = twist * y, ct = Math.cos(tw), st = Math.sin(tw), xt = x * ct + z * st;
      z = z * ct - x * st; x = xt;
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
      const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      const f = 3 / (3 - z2);
      let l = Math.floor(((z2 + 1.2) / 2.4) * LAYERS);
      l = l < 0 ? 0 : l >= LAYERS ? LAYERS - 1 : l;
      buckets[l * 2 + (p[k + 3] > 0.9 ? 1 : 0)].push({ x: W / 2 + x1 * Rr * f, y: H / 2 + y1 * Rr * f });
    }
    const rec = Skia.PictureRecorder();
    const canvas = rec.beginRecording(Skia.XYWHRect(0, 0, W, H));
    const paint = Skia.Paint();
    paint.setColor(Skia.Color(ink));
    paint.setStrokeCap(StrokeCap.Round);
    for (let L = 0; L < LAYERS; L++) {
      const zc = (L + 0.5) / LAYERS * 2.4 - 1.2, f = 3 / (3 - zc);
      paint.setAlphaf(floor + ((0.9 - floor) * L) / (LAYERS - 1));
      for (let b = 0; b < 2; b++) {
        const pts = buckets[L * 2 + b];
        if (!pts.length) continue;
        const s = dot * (b ? 1.1 : 0.7) * f * (0.75 + (0.35 * L) / (LAYERS - 1));
        paint.setStrokeWidth(s * 2);
        canvas.drawPoints(PointMode.Points, pts.map((q) => vec(q.x, q.y)), paint);
      }
    }
    // a few motes drifting on a wide orbit
    const mote = Skia.Paint();
    mote.setColor(Skia.Color(ink));
    for (let m = 0; m < 14; m++) {
      const ang = m * 2.39996 + t * 0.12, orb = Rr * (1.32 + 0.08 * Math.sin(t * 0.3 + m));
      mote.setAlphaf(0.15 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.6 + m * 1.7)));
      canvas.drawCircle(W / 2 + Math.cos(ang) * orb * 1.06, H / 2 + Math.sin(ang) * orb * 0.86, dot * 0.9, mote);
    }
    return rec.finishRecordingAsPicture();
  });
  return (
    <Canvas style={StyleSheet.flatten([{ width: size, height: size }, style])} pointerEvents="none" accessibilityElementsHidden={!label} accessible={!!label} accessibilityRole={label ? 'progressbar' : undefined} accessibilityLabel={label}>
      <Picture picture={picture} />
    </Canvas>
  );
}
