import React, { useRef, useState } from 'react';
import { Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { qFont, qScale, qText, R, S, useQ } from './theme';
import { qClay, QClayInset } from './clay';
import { QPressable } from './Pressable';
import { QButton } from './Button';

/* ---------------------------------------------------------------- Top bar */

/** The height of a top bar block: the back circle, the title oval and the action. */
const TOP_BAR_BLOCK = 44;

/** The room to leave at the top of a page under a QTopBar, safe area included: put it in the
 *  scroll content's top padding, as qTabBarSpace at the bottom. */
export function qTopBarHeight(topInset = 0) {
  return topInset + S[2] + TOP_BAR_BLOCK + S[3];
}

/** The back arrow, drawn with two borders so Quiete needs no icon font. */
function BackChevron({ color }: { color: string }) {
  return (
    <View
      style={{
        width: 11, height: 11, marginLeft: 4, borderLeftWidth: 2.5, borderBottomWidth: 2.5,
        borderColor: color, borderBottomLeftRadius: 2, transform: [{ rotate: '45deg' }],
      }}
    />
  );
}

/** The action block of a QTopBar: a small QButton at the height of the other blocks. Pass it as
 *  `right`. It has the button's own haptic; pass haptic={null} when the action plays its own. */
export function QTopBarAction(props: Omit<React.ComponentProps<typeof QButton>, 'small'>) {
  return <QButton {...props} small style={[{ minHeight: TOP_BAR_BLOCK }, props.style]} />;
}

/** The top bar. No strip: each control is its own clay block floating over the page. The back
 *  button sits in its own circle, the title in its own oval at the center, and an optional action
 *  (a QTopBarAction) in its own block on the right. The title stays centered on the screen and
 *  keeps clear of the side blocks: a long title ends in "…" instead of stretching the oval under
 *  them. Like QFloatingTabBar, the bar has no background: the page scrolls under it and touches
 *  between the blocks reach the page. Start the page's content below it with qTopBarHeight. Use
 *  one bar for every screen: as the `header` option of the Expo Router stacks and tabs, with
 *  headerTransparent. topInset: the safe area top. */
export function QTopBar({
  title, onBack, right, topInset = 0, backLabel, style,
}: {
  title: string;
  /** Shows the back circle. */
  onBack?: () => void;
  /** The action block, usually a QTopBarAction. */
  right?: React.ReactNode;
  topInset?: number;
  backLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { c, strings } = useQ();
  // The widest side block decides the title's room on both sides, so the oval stays centered.
  const widths = useRef<[number, number]>([0, 0]);
  const [side, setSide] = useState(TOP_BAR_BLOCK);
  const measure = (i: 0 | 1) => (e: LayoutChangeEvent) => {
    widths.current[i] = e.nativeEvent.layout.width;
    const next = Math.max(TOP_BAR_BLOCK, widths.current[0], widths.current[1]);
    if (next !== side) setSide(next);
  };
  const clay = qClay(c.shadowClaySm);
  const block = [{ height: TOP_BAR_BLOCK, borderRadius: R.full, backgroundColor: c.surface } as ViewStyle, clay.outer];
  return (
    <View pointerEvents="box-none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: topInset + S[2], paddingHorizontal: S[4], zIndex: 1 }, style]}>
      <View pointerEvents="box-none" style={{ height: TOP_BAR_BLOCK, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View onLayout={measure(0)}>
          {onBack ? (
            <QPressable onPress={onBack} accessibilityLabel={backLabel ?? strings.back} style={[...block, { width: TOP_BAR_BLOCK, alignItems: 'center', justifyContent: 'center' }]}>
              <QClayInset shadow={clay.inset} radius={R.full} />
              <BackChevron color={c.ink} />
            </QPressable>
          ) : null}
        </View>
        <View onLayout={measure(1)}>{right}</View>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: side + S[2], right: side + S[2], alignItems: 'center', justifyContent: 'center' }}>
          <View accessible accessibilityRole="header" accessibilityLabel={title} style={[...block, { maxWidth: '100%', paddingHorizontal: S[5], justifyContent: 'center' }]}>
            <QClayInset shadow={clay.inset} radius={R.full} />
            <Text numberOfLines={1} maxFontSizeMultiplier={qScale.control} style={[qText.headline, qFont('700'), { color: c.ink }]}>{title}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
