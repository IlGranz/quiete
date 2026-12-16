import React, { createContext, useCallback, useContext, useMemo } from 'react';
import type { TextStyle } from 'react-native';
import { Easing, useReducedMotion } from 'react-native-reanimated';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
// @ts-ignore: plain JS tokens, generated from tokens.json
import { quiete } from '../quiete.tokens';
import { type QHaptic, qHaptic } from './haptics';

/* ---------------------------------------------------------------- tokens and theme */

export type QThemeName = 'recipes' | 'gymYellow' | 'gymBlue' | 'health';
export type QColors = {
  bg: string; surface: string; surfaceRaised: string; surfaceSunken: string;
  line: string; lineField: string; lineStrong: string;
  ink: string; inkMuted: string; inkFaint: string;
  accent: string; onAccent: string; accentInk: string; accentSoft: string;
  tintWarm: string; tintCool: string; focus: string;
  success: string; warning: string; danger: string; scrim: string;
  shadowClay: string; shadowClaySm: string; shadowClayLift: string; shadowClayAccent: string; shadowClayPressed: string; shadowFloat: string;
};

export const qTokens = quiete as unknown as {
  themes: Record<QThemeName, QColors>;
  space: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, number>;
  radius: { sm: number; md: number; lg: number; xl: number; full: number };
  border: { control: number };
  duration: { instant: number; quick: number; letter: number; base: number; slow: number; gentle: number; stagger: number };
  easing: Record<'soft' | 'glide' | 'settle' | 'exit' | 'sheet' | 'fluid', [number, number, number, number]>;
};
export const S = qTokens.space;
export const R = qTokens.radius;
export const D = qTokens.duration;
export const B = qTokens.border;
const ease = (k: keyof typeof qTokens.easing) => {
  const [a, b, c, d] = qTokens.easing[k];
  return Easing.bezier(a, b, c, d);
};
/** The six curves of the system, ready for withTiming. */
export const qEase = {
  soft: ease('soft'), glide: ease('glide'), settle: ease('settle'),
  exit: ease('exit'), sheet: ease('sheet'), fluid: ease('fluid'),
};

/** Pass to expo-font's useFonts before rendering any Quiete text. */
export const quieteFonts = {
  Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold,
};
const FAMILY: Record<string, string> = {
  '400': 'Manrope_400Regular', '500': 'Manrope_500Medium', '600': 'Manrope_600SemiBold',
  '700': 'Manrope_700Bold', '800': 'Manrope_800ExtraBold',
};
/** Manrope at a weight: custom fonts pick the weight by family name, not by fontWeight. */
export const qFont = (weight: '400' | '500' | '600' | '700' | '800' = '400'): TextStyle => ({ fontFamily: FAMILY[weight] });
type TypeKey = 'display' | 'title1' | 'title2' | 'headline' | 'body' | 'callout' | 'caption' | 'label';
const TYPE = (quiete as any).type as Record<string, { fontSize: number; lineHeight: number; fontWeight: string; letterSpacing?: number }>;
/** The type scale as React Native text styles. */
export const qText = Object.fromEntries(
  Object.entries(TYPE).map(([k, v]) => [k, {
    fontFamily: FAMILY[v.fontWeight] ?? FAMILY['400'],
    fontSize: v.fontSize,
    lineHeight: v.lineHeight,
    ...(v.letterSpacing ? { letterSpacing: v.letterSpacing } : null),
  } as TextStyle]),
) as Record<TypeKey, TextStyle> & Record<string, TextStyle>;

/* ---------------------------------------------------------------- provider */

/** The words Quiete says itself, only to screen readers: a close scrim, a loading state, a back button.
 *  Italian by default. Pass `strings` to QuieteProvider to translate them once for the whole app;
 *  a prop on a component (closeLabel, backLabel…) still wins for that one component. */
export type QStrings = {
  close: string; loading: string; back: string; add: string;
  delete: string; confirm: string; cancel: string;
  /** Screen-reader label of the − and + buttons of a QStepper, given what is counted. */
  decrease: (what: string) => string; increase: (what: string) => string;
};
export const qStringsIt: QStrings = {
  close: 'Chiudi', loading: 'Caricamento', back: 'Indietro', add: 'Aggiungi',
  delete: 'Elimina', confirm: 'Conferma', cancel: 'Annulla',
  decrease: (what) => `Diminuisci ${what}`, increase: (what) => `Aumenta ${what}`,
};

/** Colors that do not follow the theme, because they sit over a photo-like or dimmed backdrop:
 *  the shadow of the delete button, the dark haze of the finish wave and the text on it, the iris
 *  ring. `scripts/check-colors.js` checks onHaze on the haze over every theme's background. */
export const qOverlay = {
  shadow: 'rgba(0,0,0,0.12)',
  haze: '#120F0D',
  hazeAlpha: 0.6,
  onHaze: '#F6F2EA',
  rule: 'rgba(255,255,255,0.14)',
  iris: ['#F6C3D8', '#CFC6FF', '#B8DFF2', '#C3ECD6', '#FBE0B6', '#F6C3D8'],
} as const;

/** The dimple of the selected tab (Sassolino's, pressed into the clay): a shade inside the pill,
 *  darker at its top, with a thin catch of light under its lower lip. On a light surface it is an
 *  olive shade with a white lip (the recipes theme); on a dark one, near-black with a faint lip. */
export function qDimple(surface: string): { fill: string; shadow: string } {
  const h = surface.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
  return light
    ? { fill: 'rgba(66,83,47,0.2)', shadow: 'inset 0.6px 1.3px 2.5px rgba(71,81,57,0.3), 0 0.6px 1px rgba(255,255,255,0.58)' }
    : { fill: 'rgba(0,3,8,0.34)', shadow: 'inset 0.8px 1.7px 2.8px rgba(0,0,0,0.4), 0 0.7px 0.9px rgba(219,241,255,0.09)' };
}

/** How far system text size may grow a text, by where it sits. `control`: inside a control of fixed
 *  height (a button, a tab, the top bar); `tight`: where there is almost no room (a badge, a
 *  floating field label). Everything else follows the system setting without a limit. */
export const qScale = { control: 1.3, tight: 1.15 } as const;

type QContext = { c: QColors; theme: QThemeName; haptics: boolean; strings: QStrings };
const ThemeContext = createContext<QContext>({ c: qTokens.themes.recipes, theme: 'recipes', haptics: true, strings: qStringsIt });
/** The color behind the current content: QField uses it to cut its border cleanly. */
export const GroundContext = createContext<string | null>(null);

/** Each app has one fixed theme: wrap the app once. haptics: false turns every Quiete haptic
 *  off (for an in-app setting); the system haptics setting is respected either way. */
export function QuieteProvider({ theme, haptics = true, strings, children }: { theme: QThemeName; haptics?: boolean; strings?: Partial<QStrings>; children: React.ReactNode }) {
  const value = useMemo(() => ({ c: qTokens.themes[theme], theme, haptics, strings: { ...qStringsIt, ...strings } }), [theme, haptics, strings]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
/** Colors of the app's theme, the tokens, whether the user asked for reduced motion, and
 *  haptic(kind), which plays a haptic unless the provider turned them off. */
export function useQ() {
  const { c, theme, haptics, strings } = useContext(ThemeContext);
  const reduce = useReducedMotion();
  const haptic = useCallback((kind: QHaptic | null | undefined) => { if (haptics && kind) qHaptic(kind); }, [haptics]);
  return { c, theme, reduce, haptic, strings, t: qTokens };
}

/** Sets the ground color for the fields inside (cards and the sheet already do it). */
export function QGround({ color, children }: { color: string; children: React.ReactNode }) {
  return <GroundContext.Provider value={color}>{children}</GroundContext.Provider>;
}
