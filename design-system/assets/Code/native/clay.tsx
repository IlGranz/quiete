import { StyleSheet, View, type ViewStyle } from 'react-native';

/* ---------------------------------------------------------------- Clay on Android */

/** A clay shadow split in two: `outer`, the drop shadow, for the view's own boxShadow, and
 *  `inset`, the inner light and shade, for a QClayInset inside it. Android blurs inset shadows
 *  again on every frame the screen is drawn: with a few dozen clay blocks on screen that took
 *  ~10 ms per frame and made scrolling stutter. On its own layer the inset is painted once. */
export function qClay(shadow?: string | null): { outer: ViewStyle | null; inset: string | null } {
  if (!shadow || shadow === 'none') return { outer: null, inset: null };
  const parts = shadow.split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
  const outer = parts.filter((x) => !x.startsWith('inset')).join(', ');
  const inset = parts.filter((x) => x.startsWith('inset')).join(', ');
  return { outer: outer ? ({ boxShadow: outer } as ViewStyle) : null, inset: inset || null };
}

/** The inset half of a clay shadow (from qClay), as the first child of the clay block. It fills
 *  the block and is a hardware layer: Android paints it once and then only moves it, so
 *  scrolling past it costs nothing. Give it the block's corner radius. */
export function QClayInset({ shadow, radius }: { shadow: string | null; radius: number }) {
  if (!shadow) return null;
  return (
    <View
      pointerEvents="none"
      renderToHardwareTextureAndroid
      style={[StyleSheet.absoluteFill, { borderRadius: radius, boxShadow: shadow } as ViewStyle]}
    />
  );
}
