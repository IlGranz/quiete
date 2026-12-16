import { useEffect, useState } from 'react';
import { AppState, Image, Pressable, StyleSheet, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useQ } from './theme';

// Style keys that belong to the box the parent lays out (they go to the moving wrapper); the rest
// is the picture's own style. Width limits go to the wrapper too, so a percentage such as
// maxWidth '100%' is measured against the parent.
const LAYOUT = /^(margin|align|flex|position|top|left|right|bottom|zIndex|width|minWidth|maxWidth)/;

/** A family mascot (or an illustration) from design-system/assets/Mascots/. Pass the image of the
 *  one pose the screen needs, so an app bundles only its own family:
 *  `<QMascot source={require('quiete/assets/Mascots/gym/weights-focused.png')} size={116} />`.
 *  `size` is the width in dp; `ratio` is width / height (1 for the 1024 px poses, 4 / 3 for the
 *  1200 x 900 empty-state illustrations). The image keeps its shape: no crop and no tint.
 *
 *  Every mascot is alive by default: a slow breath (a 2.5% swell and a small rise, about 4.4 s a
 *  round, delicate like the Idle frames) and a small bounce when it is tapped. That way the pose keeps
 *  its expression and no screen has a still mascot. It runs nothing with reduced motion, while
 *  `paused` is true (pass the screen's "not in view" state) or the app is in the background.
 *  `animated={false}` for a mascot that must stay still (one that another animation owns).
 *  It is decorative by default (the title or text beside it says the state); with `label` it is
 *  an image for screen readers. */
export function QMascot({ source, size = 120, ratio = 1, label, style, animated = true, paused = false, tapBounce = true }: {
  source: ImageSourcePropType;
  size?: number;
  ratio?: number;
  label?: string;
  style?: StyleProp<ImageStyle>;
  /** Breathe and bounce (default). `false` keeps the picture still. */
  animated?: boolean;
  /** True while the screen is not in view: the breath stops. */
  paused?: boolean;
  /** A tap makes a small bounce (default). */
  tapBounce?: boolean;
}) {
  const { reduce } = useQ();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setForeground(s !== 'background'));
    return () => sub.remove();
  }, []);
  const live = animated && !reduce;
  const breathing = live && foreground && !paused;

  const breath = useSharedValue(0);
  const bounce = useSharedValue(0);
  useEffect(() => {
    if (!breathing) { cancelAnimation(breath); breath.value = withTiming(0, { duration: 180 }); return; }
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
    return () => cancelAnimation(breath);
  }, [breathing, breath]);

  const move = useAnimatedStyle(() => ({
    transform: [
      { translateY: -size * 0.012 * breath.value - size * 0.05 * bounce.value },
      { scale: 1 + 0.025 * breath.value + 0.08 * bounce.value },
    ],
  }));

  const flat = StyleSheet.flatten(style) ?? {};
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat)) (LAYOUT.test(k) ? outer : inner)[k] = v;

  const picture = (
    <Image
      source={source}
      resizeMode="contain"
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
      style={[{ width: size, height: size / ratio }, inner as ImageStyle]}
    />
  );
  // Fixed numbers on both the wrapper and the picture, like QMascotMotion. In 0.9.0 the picture
  // had only a width and an aspect ratio inside the moving wrapper, and on Android it was drawn far
  // larger than its box, covering the screen and the text beside it.
  const box = [{ width: size, height: size / ratio }, outer];
  if (!live) return <Animated.View style={box}>{picture}</Animated.View>;
  const tap = () => {
    if (!tapBounce) return;
    cancelAnimation(bounce);
    bounce.value = withSequence(withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }), withSpring(0, { damping: 9, stiffness: 160 }));
  };
  return (
    <Animated.View style={[box, move]}>
      {tapBounce ? (
        <Pressable accessible={false} importantForAccessibility={label ? 'auto' : 'no-hide-descendants'} onPress={tap}>{picture}</Pressable>
      ) : picture}
    </Animated.View>
  );
}
