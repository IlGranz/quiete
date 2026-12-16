// Quiete — React Native components (Expo). Written by hand next to quiete.tokens.js.
//
// The native stack for the Quiete apps. This file is the package's only entry point: it re-exports
// the public API from native/, one file per component (plus theme, haptics, clay, choice, icons).
// Apps import everything from 'quiete'; the files in native/ are not a public path.
//
//   QuieteProvider  picks the app's one theme; useQ() reads colors, tokens, reduced motion, haptic()
//   qHaptic         the haptics, by kind: selection, light, medium, heavy, success, warning, error;
//                   one place for all apps: duplicates within 120 ms are dropped (the stronger plays)
//   QHapticTester   buttons to try every haptic (a settings screen)
//   QNumber         a number or short text whose changed characters roll or fade (counters, dates)
//   useQTransitions screen options for the Page move (Expo Router / React Navigation stacks and tabs)
//   qText / qFont   the type scale with Manrope (load quieteFonts with expo-font's useFonts)
//   QButton QCard QChip QSwitch QToast    the base components
//   QHalo           the Halo: an accent glow breathes in behind a card whose task is complete
//   QField          floating label that rises letter by letter and cuts the border ("Rise")
//   QSegment QTabBar the fluid pill: slow start, faster in the middle, soft landing
//   QFloatingTabBar the tab bar floating over the page (qTabBarSpace: the room to leave)
//   QTopBar         the top bar: back, title and action, each in its own floating clay block
//   QLoadingButton  the Morph: label -> Breathe cloud -> check or alert -> back
//   QDeleteButton   the Melt: confirm without a dialog, a close dot melts out of the pill
//   QText QStack    type scale in theme colors; a column or row with one gap from the space scale
//   QDivider QProgress   the hairline; the sunken bar that fills (or slides, when unknown)
//   QRadioGroup QSlider QSelect   one of a few; a number on a line; one of many, in a sheet
//   QDialog         a question over the scrim that must be answered
//   QSheet          bottom sheet: rises softly, 1:1 drag, closes past 100px, swipeable pages
//   QBlurStack      the last few additions; new cards fly out of the add button
//   QFinishWave     the one loud moment: an iridescent wave and a dark frosted haze
//   QBreathe        the particle loader
//   QMascot         a family mascot or an illustration, breathing and bouncing by default (QEmpty takes one)
//   QMascotMotion   a mascot that breathes, blinks and bounces (one gesture at a time)
//   QAbout          the About page card: the mascot on its edge, name, version, "Parte di Quiete", a scene after three taps
//
// Dependencies (install with `npx expo install`): react-native-reanimated (with
// react-native-worklets), @shopify/react-native-skia, expo-blur, expo-haptics,
// @expo-google-fonts/manrope.
// They are native modules: use a development build, not Expo Go. On the web, load Skia's
// CanvasKit first (LoadSkiaWeb from @shopify/react-native-skia/lib/module/web).
//
// Differences from the web version, on purpose: the fluid pill blurs with the `filter` style,
// which works on the web and on Android 12+ only (elsewhere it just squashes), and the blur
// stack moves without motion blur. Everything else follows the same timings and curves as the web components.

export { qEase, qFont, qOverlay, qScale, qStringsIt, QGround, qText, qTokens, quieteFonts, QuieteProvider, useQ } from './native/theme';
export type { QColors, QStrings, QThemeName } from './native/theme';
export { qHaptic, qHapticKinds } from './native/haptics';
export { QHapticTester } from './native/HapticTester';
export { QNumber } from './native/Number';
export type { QHaptic } from './native/haptics';
export { qTransitions, useQTransitions } from './native/transitions';
export { qClay, QClayInset } from './native/clay';
export { QPressable } from './native/Pressable';
export { QButton } from './native/Button';
export type { QButtonVariant } from './native/Button';
export { QCard } from './native/Card';
export { QHalo } from './native/Halo';
export { qChoice } from './native/choice';
export { QChip } from './native/Chip';
export { QCheck, QCheckRow, QStrike } from './native/Check';
export { QIconButton } from './native/IconButton';
export type { QIconName } from './native/IconButton';
export { QStepper } from './native/Stepper';
export { QBadge } from './native/Badge';
export { QLabel } from './native/Label';
export { QEmpty } from './native/Empty';
export { QMascot } from './native/Mascot';
export { QMascotMotion } from './native/MascotMotion';
export { QAbout, qTapCounter } from './native/About';
export type { QAboutArt, QAboutScene } from './native/About';
export type { QMotionGesture, QMotionSet } from './native/MascotMotion';
export { QSkeleton } from './native/Skeleton';
export { QSwitch } from './native/Switch';
export { QToast } from './native/Toast';
export { QField } from './native/Field';
export { QSegment } from './native/Segment';
export { QDivider } from './native/Divider';
export { QProgress } from './native/Progress';
export { QRadio, QRadioGroup } from './native/Radio';
export type { QRadioOption } from './native/Radio';
export { QSlider } from './native/Slider';
export { QSelect } from './native/Select';
export type { QSelectOption } from './native/Select';
export { QDialog } from './native/Dialog';
export { QText } from './native/Text';
export type { QTextTone, QTextVariant } from './native/Text';
export { QStack } from './native/Stack';
export { QFloatingTabBar, QTabBar, qTabBarSpace } from './native/TabBar';
export type { QTabDimple, QTabItem } from './native/TabBar';
export { QTopBar, QTopBarAction, qTopBarHeight } from './native/TopBar';
export { QBreathe } from './native/Breathe';
export { QLoadingButton } from './native/LoadingButton';
export { QUnfold } from './native/Unfold';
export { QDeleteButton } from './native/DeleteButton';
export { QSheet, useQSheet } from './native/Sheet';
export { QBlurStack } from './native/BlurStack';
export type { QStackItem } from './native/BlurStack';
export { QFinishBig, QFinishEyebrow, QFinishRow, QFinishWave } from './native/FinishWave';
export type { QFinishWaveHandle, QViewRef } from './native/FinishWave';
