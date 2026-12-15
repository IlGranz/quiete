import { Text, type ViewStyle } from 'react-native';
import { qFont, qScale, qText, S, useQ } from './theme';
import { Fluid, type FluidLook } from './Fluid';

/** Two to four views of the same content. Default: accent pill; soft: raised surface pill. */
export function QSegment({ labels, index = 0, onChange, soft }: { labels: string[]; index?: number; onChange?: (i: number) => void; soft?: boolean }) {
  const { c } = useQ();
  const look: FluidLook = {
    pad: 4,
    cellHeight: 44,
    track: { backgroundColor: c.surfaceSunken, boxShadow: c.shadowClayPressed } as ViewStyle,
    pill: (soft
      ? { backgroundColor: c.surfaceRaised, boxShadow: c.shadowClaySm }
      : { backgroundColor: c.accent, boxShadow: c.shadowClayAccent }) as ViewStyle,
    base: c.inkMuted,
    selected: soft ? c.accentInk : c.onAccent,
  };
  return (
    <Fluid
      count={labels.length}
      index={index}
      onChange={onChange}
      look={look}
      labels={labels}
      role="tab"
      renderCell={(i, color) => (
        <Text numberOfLines={1} maxFontSizeMultiplier={qScale.control} style={[qText.callout, qFont('600'), { fontSize: 14, lineHeight: 20, color, paddingHorizontal: S[3] }]}>{labels[i]}</Text>
      )}
    />
  );
}
