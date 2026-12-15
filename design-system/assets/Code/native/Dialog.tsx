import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, QGround, qText, R, S, useQ } from './theme';
import { QButton } from './Button';

/* ---------------------------------------------------------------- Dialog */

/** A question that must be answered before going on: a card in the middle of the screen over the scrim.
 *  It eases in (dur-slow, ease-soft: opacity and a scale from 0.96) and out in dur-base. Use it when a
 *  choice cannot be undone and the QDeleteButton's in-place confirm does not fit; for a short task or
 *  a picker use the QSheet. Two buttons at most: the confirm (primary, or danger with `destructive`)
 *  and the cancel; `onConfirm` runs and the dialog closes. Tapping the scrim or the system back
 *  button cancels, unless `dismissible` is false. Every text is a prop, with Italian defaults.
 *  `onClose` is called once it has left; set visible to false there. */
export function QDialog({
  visible, onClose, title, message, children, confirmLabel = 'Conferma', cancelLabel = 'Annulla', onConfirm, destructive, dismissible = true,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  children?: React.ReactNode;
  confirmLabel?: string;
  /** Leave it empty ("") for a dialog with only the confirm button. */
  cancelLabel?: string;
  onConfirm?: () => void;
  destructive?: boolean;
  dismissible?: boolean;
}) {
  const { c, reduce, haptic } = useQ();
  const [mounted, setMounted] = useState(visible);
  const v = useSharedValue(0);
  const closing = useRef(false);
  const finish = useCallback(() => { closing.current = false; setMounted(false); onClose(); }, [onClose]);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reduce) { v.value = 0; finish(); return; }
    v.value = withTiming(0, { duration: D.base, easing: qEase.exit }, (done) => { if (done) runOnJS(finish)(); });
  }, [finish, reduce, v]);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      closing.current = false;
      v.value = reduce ? 1 : withTiming(1, { duration: D.slow, easing: qEase.soft });
    } else if (mounted && !closing.current) {
      close();
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps
  const scrim = useAnimatedStyle(() => ({ opacity: v.value }));
  const card = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ scale: 0.96 + 0.04 * v.value }] }));
  const cancel = () => { haptic('light'); close(); };
  return (
    <Modal transparent visible={mounted} animationType="none" onRequestClose={dismissible ? close : undefined} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }, scrim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismissible ? cancel : undefined} accessible={false} importantForAccessibility="no" />
      </Animated.View>
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'center', padding: S[5] }]}>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={title}
          style={[
            { alignSelf: 'center', width: '100%', maxWidth: 420, borderRadius: R.xl, backgroundColor: c.surfaceRaised, padding: S[5], gap: S[4] },
            { boxShadow: c.shadowFloat } as ViewStyle,
            card,
          ]}
        >
          <QGround color={c.surfaceRaised}>
            <Text accessibilityRole="header" style={[qText.title2, { color: c.ink }]}>{title}</Text>
            {message ? <Text style={[qText.body, { color: c.inkMuted }]}>{message}</Text> : null}
            {children}
            <View style={{ gap: S[3] }}>
              <QButton
                label={confirmLabel}
                variant={destructive ? 'danger' : 'primary'}
                block
                haptic={destructive ? 'warning' : 'medium'}
                onPress={() => { onConfirm?.(); close(); }}
              />
              {cancelLabel ? <QButton label={cancelLabel} variant="ghost" block onPress={cancel} /> : null}
            </View>
          </QGround>
        </Animated.View>
      </View>
    </Modal>
  );
}
