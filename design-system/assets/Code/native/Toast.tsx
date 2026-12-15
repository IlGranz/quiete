import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { cancelAnimation, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, qText, R, S, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import { QButton } from './Button';
import { CircleCheck } from './icons';

/* ---------------------------------------------------------------- Toast */

/** Confirms what was just done, offers Undo, leaves by itself after ~2.5s. Show one at a time. */
export function QToast({
  message, actionLabel, onAction, onHide, icon, duration = 2500,
}: {
  /** null hides it. */
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  /** Called when it has left (after duration, or after the action). */
  onHide: () => void;
  icon?: (color: string) => React.ReactNode;
  duration?: number;
}) {
  const { c, reduce } = useQ();
  const v = useSharedValue(0);
  const [shown, setShown] = useState<string | null>(message);
  useEffect(() => {
    if (!message) return;
    setShown(message);
    cancelAnimation(v);
    v.value = 0;
    v.value = reduce ? 1 : withTiming(1, { duration: D.slow, easing: qEase.settle });
    const id = setTimeout(() => leave(), duration);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);
  const leave = () => {
    v.value = withTiming(2, { duration: D.base, easing: qEase.exit }, (done) => {
      if (done) runOnJS(onHide)();
    });
  };
  const anim = useAnimatedStyle(() => {
    const out = Math.max(0, v.value - 1);
    return {
      opacity: Math.min(1, v.value) * (1 - out),
      transform: [{ translateY: 24 * (1 - Math.min(1, v.value)) + 8 * out }, { scale: 1 - 0.04 * out }],
    };
  });
  if (!shown) return null;
  const toastClay = qClay(`${c.shadowClay}, ${c.shadowFloat}`);
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: S[3], minHeight: 56, paddingLeft: S[4], paddingRight: actionLabel ? S[2] : S[4], borderRadius: R.lg, backgroundColor: c.surfaceRaised },
        toastClay.outer,
        anim,
      ]}
    >
      <QClayInset shadow={toastClay.inset} radius={R.lg} />
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{icon ? icon(c.success) : <CircleCheck color={c.success} size={22} />}</View>
      <Text numberOfLines={2} style={[qText.callout, { color: c.ink, flex: 1 }]}>{shown}</Text>
      {actionLabel ? <QButton variant="ghost" small label={actionLabel} onPress={() => { onAction?.(); leave(); }} /> : null}
    </Animated.View>
  );
}
