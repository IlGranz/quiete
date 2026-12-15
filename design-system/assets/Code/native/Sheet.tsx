import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, PanResponder, Pressable, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Animated, { interpolate, interpolateColor, runOnJS, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { D, qEase, QGround, R, S, useQ } from './theme';

/* ---------------------------------------------------------------- Sheet */

type SheetApi = { next: () => void; prev: () => void; go: (i: number) => void; close: () => void; page: number };
const SheetContext = createContext<SheetApi | null>(null);
/** Inside a QSheet page: move between pages or close the sheet. */
export function useQSheet(): SheetApi {
  const api = useContext(SheetContext);
  if (!api) throw new Error('useQSheet() must be used inside a QSheet page');
  return api;
}

/** The bottom sheet: rises softly, follows the finger 1:1 (closes past 100px or with a flick),
 *  closes on the scrim; with several pages its height follows the pages in view as you swipe. */
export function QSheet({
  visible, onClose, pages, label, closeLabel, onPageChange,
}: {
  visible: boolean;
  /** Called once it has left; set visible to false there. */
  onClose: () => void;
  pages: React.ReactNode[];
  /** Accessible name of the dialog. */
  label: string;
  /** Screen-reader label of the scrim that closes the sheet (default: strings.close). */
  closeLabel?: string;
  onPageChange?: (i: number) => void;
}) {
  const { c, reduce, haptic, strings } = useQ();
  const { width, height: screenH } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const [page, setPage] = useState(0);
  const ty = useSharedValue(screenH);
  const scrollX = useSharedValue(0);
  const heights = useSharedValue<number[]>([]);
  const scroller = useRef<Animated.ScrollView>(null);
  // true while a finger swipes the pages: only a swipe plays the selection haptic, since
  // next()/prev() come from a button that already played its own
  const swiping = useRef(false);
  const closing = useRef(false);

  const finish = useCallback(() => {
    closing.current = false;
    setMounted(false);
    setPage(0);
    scrollX.value = 0;
    onClose();
  }, [onClose]);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    ty.value = reduce ? screenH : withTiming(screenH, { duration: D.slow, easing: qEase.sheet }, (done) => { if (done) runOnJS(finish)(); });
    if (reduce) finish();
  }, [finish, reduce, screenH, ty]);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      closing.current = false;
      ty.value = screenH;
      ty.value = reduce ? 0 : withTiming(0, { duration: D.gentle, easing: qEase.sheet });
    } else if (mounted && !closing.current) {
      close();
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(pages.length - 1, i));
    scroller.current?.scrollTo({ x: n * width, animated: !reduce });
  }, [pages.length, reduce, width]);
  const api = useMemo<SheetApi>(() => ({ next: () => go(page + 1), prev: () => go(page - 1), go, close, page }), [go, close, page]);

  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 10 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => { ty.value = g.dy > 0 ? g.dy : -Math.pow(-g.dy, 0.7); },
    onPanResponderRelease: (_, g) => {
      if (g.dy > 100 || g.vy > 0.8) { haptic('light'); close(); }
      else ty.value = withTiming(0, { duration: D.base, easing: qEase.settle });
    },
    onPanResponderTerminate: () => { ty.value = withTiming(0, { duration: D.base, easing: qEase.settle }); },
  }), [close, ty, haptic]);

  const onScroll = useAnimatedScrollHandler((e) => { scrollX.value = e.contentOffset.x; });
  const settlePage = useCallback((i: number) => {
    if (swiping.current) haptic('selection');
    setPage(i); onPageChange?.(i);
  }, [onPageChange, haptic]);
  // the page in view: follows the scroll (finger, mouse or go()), once per change
  useAnimatedReaction(
    () => (width ? Math.round(scrollX.value / width) : 0),
    (i, before) => { if (before !== null && i !== before) runOnJS(settlePage)(i); },
  );
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: Math.max(-40, ty.value) }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: interpolate(ty.value, [0, screenH * 0.6], [1, 0], 'clamp') }));
  // Only the count goes into the worklet: capturing `pages` would make Reanimated copy the
  // pages' React elements to the UI thread on every render (slow, and a warning per element).
  const count = pages.length;
  const track = useAnimatedStyle(() => {
    const hs = heights.value;
    if (hs.length < count || count < 2) return {};
    const f = width ? scrollX.value / width : 0;
    const i = Math.max(0, Math.min(count - 1, Math.floor(f)));
    const j = Math.min(count - 1, i + 1);
    return { height: hs[i] + (hs[j] - hs[i]) * (f - i) };
  });
  const measure = (i: number) => (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    const next = heights.value.slice();
    next[i] = h;
    heights.value = next;
  };

  return (
    <Modal transparent visible={mounted} animationType="none" onRequestClose={close} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }, scrim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => { haptic('light'); close(); }} accessibilityLabel={closeLabel ?? strings.close} accessibilityRole="button" />
      </Animated.View>
      <Animated.View
        {...pan.panHandlers}
        accessibilityViewIsModal
        onAccessibilityEscape={close}
        accessibilityLabel={label}
        style={[
          { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%', backgroundColor: c.surfaceRaised, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, overflow: 'hidden', paddingBottom: S[4] },
          { boxShadow: c.shadowFloat } as ViewStyle,
          panel,
        ]}
      >
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 72, height: 4, marginTop: 14, marginBottom: 16, alignSelf: 'center', borderRadius: R.full, backgroundColor: c.lineStrong, opacity: 0.6 }} />
        <QGround color={c.surfaceRaised}>
          <SheetContext.Provider value={api}>
            <Animated.View style={[{ overflow: 'hidden' }, track]}>
              <Animated.ScrollView
                ref={scroller}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEnabled={pages.length > 1}
                onScroll={onScroll}
                onScrollBeginDrag={() => { swiping.current = true; }}
                onMomentumScrollEnd={() => { swiping.current = false; }}
                scrollEventThrottle={16}
                contentContainerStyle={{ alignItems: 'flex-start' }}
              >
                {pages.map((p, i) => (
                  <View key={i} style={{ width, paddingHorizontal: S[5] }} onLayout={measure(i)}>{p}</View>
                ))}
              </Animated.ScrollView>
            </Animated.View>
          </SheetContext.Provider>
        </QGround>
        {pages.length > 1 ? (
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: S[4] }}>
            {pages.map((_, i) => <SheetDot key={i} on={i === page} />)}
          </View>
        ) : null}
      </Animated.View>
    </Modal>
  );
}
function SheetDot({ on }: { on: boolean }) {
  const { c } = useQ();
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => { v.value = withTiming(on ? 1 : 0, { duration: D.base, easing: qEase.glide }); }, [on, v]);
  const line = c.lineStrong, ink = c.accentInk;
  const anim = useAnimatedStyle(() => ({ width: 6 + 12 * v.value, backgroundColor: interpolateColor(v.value, [0, 1], [line, ink]) }));
  return <Animated.View style={[{ height: 6, borderRadius: R.full }, anim]} />;
}
