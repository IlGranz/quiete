import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { qFont, qScale, qText, S, useQ } from './theme';
import { Fluid, type FluidLook } from './Fluid';

export type QTabItem = { label: string; icon: (color: string, size: number) => React.ReactNode };
const TAB_BAR_HEIGHT = 2 * S[2] + 52; // track padding + cell

/** The room a QFloatingTabBar takes at the bottom of the screen. Add it to the bottom padding
 *  of every scrolling screen under the bar, so the last row can scroll clear of it. */
export function qTabBarSpace(bottomInset = 0) {
  return bottomInset + S[2] + TAB_BAR_HEIGHT + S[4];
}

/** The tab bar floating over the page: only the oval and its shadow, nothing behind them, so the
 *  page scrolls under the bar and shows all around it. Render it last, over the screens (as the
 *  custom tabBar of expo-router Tabs it floats on its own). bottomInset: the safe area bottom. */
export function QFloatingTabBar({ bottomInset = 0, ...props }: React.ComponentProps<typeof QTabBar> & { bottomInset?: number }) {
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: S[4], paddingBottom: bottomInset + S[2] }}>
      <QTabBar {...props} />
    </View>
  );
}

/** Bottom navigation: 3 to 5 items, a 22px icon and a one-word label each. With iconOnly the
 *  labels are hidden (24px icons) and stay as accessibility labels. */
export function QTabBar({ items, index = 0, onChange, style, iconOnly }: { items: QTabItem[]; index?: number; onChange?: (i: number) => void; style?: StyleProp<ViewStyle>; iconOnly?: boolean }) {
  const { c } = useQ();
  const look: FluidLook = {
    pad: S[2],
    cellHeight: 52,
    track: { backgroundColor: c.surface, boxShadow: c.shadowClay } as ViewStyle,
    pill: { backgroundColor: c.accentSoft, boxShadow: c.shadowClayPressed } as ViewStyle,
    base: c.inkMuted,
    selected: c.accentInk,
  };
  return (
    <View style={style}>
      <Fluid
        count={items.length}
        index={index}
        onChange={onChange}
        look={look}
        labels={items.map((it) => it.label)}
        role="tab"
        renderCell={(i, color) => (
          <View style={{ alignItems: 'center', gap: 2 }}>
            {items[i].icon(color, iconOnly ? 24 : 22)}
            {/* A long one-word label (e.g. "Allenamento") shrinks to fit its cell (not on the web). */}
            {iconOnly ? null : (
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={qScale.control} style={[qText.label, qFont('600'), { fontSize: 12, lineHeight: 16, color, paddingHorizontal: 2 }]}>{items[i].label}</Text>
            )}
          </View>
        )}
      />
    </View>
  );
}
