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

type QContext = { c: QColors; theme: QThemeName; haptics: boolean };
const ThemeContext = createContext<QContext>({ c: qTokens.themes.recipes, theme: 'recipes', haptics: true });
/** The color behind the current content: QField uses it to cut its border cleanly. */
export const GroundContext = createContext<string | null>(null);

/** Each app has one fixed theme: wrap the app once. haptics: false turns every Quiete haptic
 *  off (for an in-app setting); the system haptics setting is respected either way. */
export function QuieteProvider({ theme, haptics = true, children }: { theme: QThemeName; haptics?: boolean; children: React.ReactNode }) {
  const value = useMemo(() => ({ c: qTokens.themes[theme], theme, haptics }), [theme, haptics]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
/** Colors of the app's theme, the tokens, whether the user asked for reduced motion, and
 *  haptic(kind), which plays a haptic unless the provider turned them off. */
export function useQ() {
  const { c, theme, haptics } = useContext(ThemeContext);
  const reduce = useReducedMotion();
  const haptic = useCallback((kind: QHaptic | null | undefined) => { if (haptics && kind) qHaptic(kind); }, [haptics]);
  return { c, theme, reduce, haptic, t: qTokens };
}

/** Sets the ground color for the fields inside (cards and the sheet already do it). */
export function QGround({ color, children }: { color: string; children: React.ReactNode }) {
  return <GroundContext.Provider value={color}>{children}</GroundContext.Provider>;
}
