import { useMemo } from 'react';
import { Easing as RNEasing, type Animated as RNAnimated } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { D } from './theme';

/* ---------------------------------------------------------------- page transitions */

/** The Page move as screen options for Expo Router / React Navigation, so every change of page
 *  animates the same way in every app. Spread them into the navigator's screenOptions:
 *    const { stack, tabs } = useQTransitions();
 *    <Stack screenOptions={{ ...stack, headerStyle: … }}>   <Tabs screenOptions={{ ...tabs, … }}>
 *  stack  a new page rises a little and fades in over the old one (the Breath at page size),
 *         and going back plays it in reverse. dur-slow on iOS; Android runs it on the system's
 *         clock.
 *  tabs   the new tab slides 24px in from the side of its tab while it fades in, and the old one
 *         leaves the other way, in dur-slow with ease-soft: it travels with the fluid pill.
 *  With reduced motion both become a dur-quick fade. */
export function useQTransitions() {
  const reduce = useReducedMotion();
  return useMemo(() => qTransitions(reduce), [reduce]);
}
type QTabSceneProps = { current: { progress: RNAnimated.AnimatedInterpolation<number> } };
export function qTransitions(reduce: boolean) {
  const soft = RNEasing.bezier(0.22, 1, 0.36, 1);
  const stack = reduce
    ? { animation: 'fade' as const, animationDuration: D.quick }
    : { animation: 'fade_from_bottom' as const, animationDuration: D.slow };
  const tabs = {
    animation: reduce ? ('fade' as const) : ('shift' as const),
    transitionSpec: {
      animation: 'timing' as const,
      config: reduce ? { duration: D.quick, easing: RNEasing.linear } : { duration: D.slow, easing: soft },
    },
    sceneStyleInterpolator: ({ current }: QTabSceneProps) => ({
      sceneStyle: {
        // progress: -1 for a tab left of the active one, 0 active, 1 right of it
        opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
        transform: reduce ? [] : [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-24, 0, 24] }) }],
      },
    }),
  };
  return { stack, tabs };
}
