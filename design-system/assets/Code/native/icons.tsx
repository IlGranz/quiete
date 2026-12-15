import { useMemo } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';

/* ---------------------------------------------------------------- small drawn icons */

/** Stroke widths at 24px, scaled with the size. `mark`: the functional marks (check, plus, minus, close,
 *  alert), a little heavier so they stay clear at 16 to 20px. `icon`: a full icon, as Lucide (1.75). */
const STROKE = { mark: 2.25, icon: 1.75 };

export function DrawnCheck({ color, size, progress }: { color: string; size: number; progress: number | SharedValue<number> }) {
  const path = useMemo(() => {
    const s = size / 24;
    const p = Skia.PathBuilder.Make();
    p.moveTo(5 * s, 12.5 * s); p.lineTo(9.5 * s, 17 * s); p.lineTo(19 * s, 7.5 * s);
    return p.detach();
  }, [size]);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={STROKE.mark * size / 24} strokeCap="round" strokeJoin="round" start={0} end={progress} />
    </Canvas>
  );
}
export function DrawnAlert({ color, size, progress }: { color: string; size: number; progress: SharedValue<number> }) {
  const path = useMemo(() => {
    const s = size / 24;
    const p = Skia.PathBuilder.Make();
    p.moveTo(12 * s, 6 * s); p.lineTo(12 * s, 14 * s); p.moveTo(12 * s, 18 * s); p.lineTo(12 * s, 18.01 * s);
    return p.detach();
  }, [size]);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={STROKE.mark * size / 24} strokeCap="round" start={0} end={progress} />
    </Canvas>
  );
}
export function CircleCheck({ color, size }: { color: string; size: number }) {
  const path = useMemo(() => {
    const s = size / 24;
    const p = Skia.PathBuilder.Make();
    p.addCircle(12 * s, 12 * s, 10 * s);
    p.moveTo(8.5 * s, 12.2 * s); p.lineTo(11 * s, 14.7 * s); p.lineTo(15.8 * s, 9.6 * s);
    return p.detach();
  }, [size]);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={STROKE.icon * size / 24} strokeCap="round" strokeJoin="round" />
    </Canvas>
  );
}

export function CloseX({ color, size }: { color: string; size: number }) {
  const path = useMemo(() => {
    const s = size / 24, p = Skia.PathBuilder.Make();
    p.moveTo(6 * s, 6 * s); p.lineTo(18 * s, 18 * s); p.moveTo(18 * s, 6 * s); p.lineTo(6 * s, 18 * s);
    return p.detach();
  }, [size]);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={STROKE.mark * size / 24} strokeCap="round" />
    </Canvas>
  );
}

export function Minus({ color, size }: { color: string; size: number }) {
  const path = useMemo(() => {
    const s = size / 24, p = Skia.PathBuilder.Make();
    p.moveTo(5 * s, 12 * s); p.lineTo(19 * s, 12 * s);
    return p.detach();
  }, [size]);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={STROKE.mark * size / 24} strokeCap="round" />
    </Canvas>
  );
}
export function Plus({ color, size }: { color: string; size: number }) {
  const path = useMemo(() => {
    const s = size / 24, p = Skia.PathBuilder.Make();
    p.moveTo(12 * s, 5 * s); p.lineTo(12 * s, 19 * s); p.moveTo(5 * s, 12 * s); p.lineTo(19 * s, 12 * s);
    return p.detach();
  }, [size]);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={STROKE.mark * size / 24} strokeCap="round" />
    </Canvas>
  );
}
