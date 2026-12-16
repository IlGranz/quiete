import Animated, { Easing, FadeInDown } from 'react-native-reanimated';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { B, qFont, qText, R, S, useQ } from './theme';
import { DISABLED } from './choice';
import { QSheet, useQSheet } from './Sheet';
import { QClayInset, qClay } from './clay';
import { DrawnCheck } from './icons';
import { QPressable } from './Pressable';
import type { QRadioOption } from './Radio';

/* ---------------------------------------------------------------- Select */

export type QSelectOption = QRadioOption;

/** Choose one value from a longer list (seven or more; fewer fit a QRadioGroup or a QSegment). The inset field opens a QSheet with a raised accent pill on the chosen row. `label` sits above the box and names the sheet; `placeholder` shows while nothing is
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
  const field = qClay(c.shadowClayPressed);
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
            minHeight: 54,
            flexDirection: 'row',
            alignItems: 'center',
            gap: S[3],
            paddingHorizontal: 20,
            backgroundColor: c.surfaceSunken,
            borderWidth: B.control,
            borderColor: error ? c.danger : open ? c.focus : 'transparent',
            borderRadius: R.full,
            opacity: pressed ? 0.8 : 1,
          },
          field.outer,
          disabled ? DISABLED : null,
        ]}
      >
        <QClayInset shadow={field.inset} radius={R.full} />
        <Text numberOfLines={1} style={[qText.body, chosen && qFont('700'), { flex: 1, color: chosen ? c.ink : c.inkMuted }]}>{chosen ? chosen.label : placeholder}</Text>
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

// C2 Morbido: keep the light on the upper left and the contact shadow close to the pill.
const pill = qClay('inset 3px 4px 7px rgba(216,237,183,0.24), inset -4px -6px 9px rgba(35,63,42,0.33), 1px 2px 3px rgba(51,73,40,0.16), 3px 6px 10px -3px rgba(64,86,55,0.32)');

function Choices({ options, value, onChange, label }: { options: QSelectOption[]; value: string | null; onChange: (v: string) => void; label: string }) {
  const { c, reduce } = useQ();
  const sheet = useQSheet();
  return (
    <View style={{ paddingBottom: S[2] }}>
      <Text accessibilityRole="header" style={[qText.title2, { color: c.ink, marginBottom: S[2] }]}>{label}</Text>
      <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ padding: 10 }} showsVerticalScrollIndicator={false}>
        <View accessibilityRole="radiogroup" accessibilityLabel={label}>
          {options.map((option, index) => {
            const on = option.value === value;
            return (
              <Animated.View key={option.value} entering={reduce ? undefined : FadeInDown
                .withInitialValues({ transform: [{ translateY: -6 }] })
                .duration(190).delay(Math.min(index, 6) * 19).easing(Easing.bezier(.2, .65, .3, 1))}>
                <QPressable
                  accessibilityRole="radio"
                  accessibilityLabel={option.meta ? option.label + ', ' + option.meta : option.label}
                  checked={on}
                  disabled={option.disabled}
                  squash={[0.973, 0.94]}
                  onPress={() => { if (!on) onChange(option.value); sheet.close(); }}
                  style={[
                    {
                      minHeight: 52, marginVertical: 1, paddingHorizontal: 21, paddingVertical: S[2],
                      flexDirection: 'row', alignItems: 'center', gap: S[3], borderRadius: R.full,
                      backgroundColor: on ? c.accent : 'transparent',
                    },
                    on ? pill.outer : null,
                    option.disabled ? DISABLED : null,
                  ]}
                >
                  {on && <QClayInset radius={R.full} shadow={pill.inset} />}
                  <View style={{ flex: 1 }}>
                    <Text style={[qText.body, on && qFont('700'), { color: on ? c.onAccent : c.ink }]}>{option.label}</Text>
                    {option.meta ? <Text style={[qText.caption, { color: on ? c.onAccent : c.inkMuted }]}>{option.meta}</Text> : null}
                  </View>
                  {on && <DrawnCheck size={22} color={c.onAccent} progress={1} />}
                </QPressable>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
