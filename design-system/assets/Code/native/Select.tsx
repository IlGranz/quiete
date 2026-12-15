import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { B, qText, R, S, useQ } from './theme';
import { DISABLED } from './choice';
import { QSheet, useQSheet } from './Sheet';
import { QRadioGroup, type QRadioOption } from './Radio';

/* ---------------------------------------------------------------- Select */

export type QSelectOption = QRadioOption;

/** Choose one value from a longer list (seven or more; fewer fit a QRadioGroup or a QSegment). It looks
 *  like a QField, flat, with a chevron, and opens the list in a QSheet, which is easier on a thumb than
 *  a dropdown. `label` sits above the box and names the sheet; `placeholder` shows while nothing is
 *  chosen. `error` turns the border danger and shows the text below. */
export function QSelect({ options, value, onChange, label, placeholder = 'Scegli', error, disabled }: {
  options: QSelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}) {
  const { c, haptic } = useQ();
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.value === value);
  return (
    <View style={{ gap: S[1] }}>
      <Text style={[qText.caption, { color: error ? c.danger : c.inkMuted }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${chosen ? chosen.label : placeholder}`}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        disabled={disabled}
        onPress={() => { haptic('light'); setOpen(true); }}
        style={({ pressed }) => [
          {
            minHeight: 48,
            flexDirection: 'row',
            alignItems: 'center',
            gap: S[3],
            paddingHorizontal: 12,
            borderWidth: B.control,
            borderColor: error ? c.danger : open ? c.focus : c.lineField,
            borderRadius: R.md,
            opacity: pressed ? 0.8 : 1,
          },
          disabled ? DISABLED : null,
        ]}
      >
        <Text numberOfLines={1} style={[qText.body, { flex: 1, color: chosen ? c.ink : c.inkMuted }]}>{chosen ? chosen.label : placeholder}</Text>
        <Chevron color={c.inkMuted} />
      </Pressable>
      {error ? <Text style={[qText.caption, { color: c.danger }]}>{error}</Text> : null}
      <QSheet
        visible={open}
        onClose={() => setOpen(false)}
        label={label}
        pages={[<Choices key="list" options={options} value={value} onChange={onChange} label={label} />]}
      />
    </View>
  );
}

function Chevron({ color }: { color: string }) {
  const path = useMemo(() => {
    const k = 20 / 24, p = Skia.PathBuilder.Make();
    p.moveTo(6 * k, 9 * k); p.lineTo(12 * k, 15 * k); p.lineTo(18 * k, 9 * k);
    return p.detach();
  }, []);
  return (
    <Canvas style={{ width: 20, height: 20 }} pointerEvents="none">
      <Path path={path} color={color} style="stroke" strokeWidth={2.25 * 20 / 24} strokeCap="round" strokeJoin="round" />
    </Canvas>
  );
}

function Choices({ options, value, onChange, label }: { options: QSelectOption[]; value: string | null; onChange: (v: string) => void; label: string }) {
  const { c } = useQ();
  const sheet = useQSheet();
  return (
    <View style={{ paddingBottom: S[2] }}>
      <Text accessibilityRole="header" style={[qText.title2, { color: c.ink, marginBottom: S[2] }]}>{label}</Text>
      <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
        <QRadioGroup options={options} value={value} label={label} onChange={(v) => { onChange(v); sheet.close(); }} />
      </ScrollView>
    </View>
  );
}
