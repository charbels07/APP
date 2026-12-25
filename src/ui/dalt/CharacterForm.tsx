/**
 * Making a character: a model to start from, then each part of the look on its own, with the result
 * shown on several actions at once. Nothing is guessed from the child's name, language or country.
 * Used at the set-up (no board yet) and in the gallery: it needs only a language.
 */
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { daltStrings } from '../../i18n/dalt';
import { daltKey, encodeLook, LOOK_CHOICES, LOOK_FIELDS, PRESET_IDS, presetAvatar, type Avatar, type LookColor } from '../../lib/dalt';
import type { UiLang } from '../../model/types';
import { checked } from '../a11y';
import { useNavRtl } from '../common';
import { SymbolView } from '../SymbolView';
import { C, radius } from '../theme';

/** Actions that show the whole person: standing, seated, near a book, playing, asleep. */
const ACTIONS = ['wave.person', 'n20.walk.person', 'read.person', 'play.person', 'sit.person', 'n15.asleep.person'];
const FACE = 'wave.person';

/** The same few actions with a look ('o', 'n' or a character), side by side. */
export function LookPreview({ look, ui, size = 84 }: { look: string; ui: UiLang; size?: number }) {
  const t = daltStrings(ui);
  return (
    <View style={s.preview} accessibilityRole="image" accessibilityLabel={t.preview}>
      {ACTIONS.map((id) => (
        <View key={id} style={s.previewCard}>
          <SymbolView symbol={{ kind: 'picto', key: daltKey(id), look }} size={size} />
        </View>
      ))}
    </View>
  );
}

/** A character's picture (gallery, choices of a card). */
export const CharacterThumb = ({ look, size = 64, art = FACE }: { look: string; size?: number; art?: string }) => <SymbolView symbol={{ kind: 'picto', key: daltKey(art), look }} size={size} />;

const SWATCHES: Record<LookColor, string[]> = {
  skin: ['#ffe0c7', '#ffc79e', '#f3ab72', '#e09a62', '#c98250', '#b96c3c', '#89452c', '#5c3121'],
  hair: ['#24202a', '#583637', '#754338', '#a5663a', '#d9a45b', '#f0cf86', '#c4532d', '#bec0cd', '#f4f4f6'],
  eyes: ['#24202a', '#623c27', '#8a6a3b', '#4b7d4f', '#3f79b5', '#7a8794'],
  clothes: ['#00b5ac', '#1487e7', '#364566', '#8b427c', '#f95b59', '#e25b4c', '#ffca16', '#89d537', '#fbfaf6', '#24202a'],
  pants: ['#364566', '#24202a', '#7a8794', '#8a6a4a', '#d9c7a3', '#4b7d4f', '#8b427c', '#c4532d'],
  cover: ['#f8f7f2', '#24202a', '#853f78', '#117e84', '#364566', '#e8a0b0', '#8a6a4a', '#d9c7a3'],
  checks: ['#d6474f', '#24202a', '#364566', '#4b7d4f'],
};

function Choice({ on, label, onPress, children }: { on: boolean; label: string; onPress: () => void; children?: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      {...checked(on)}
      style={({ pressed }) => [s.choice, on && s.choiceOn, pressed && { opacity: 0.7 }]}
    >
      {children ?? <Text style={[s.choiceText, on && { color: C.accent }]}>{label}</Text>}
    </Pressable>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  const rtl = useNavRtl();
  return (
    <View style={{ gap: 6 }}>
      <Text style={[s.label, rtl && { textAlign: 'right' }]}>{title}</Text>
      <View style={[s.wrap, rtl && { flexDirection: 'row-reverse' }]} accessibilityRole="radiogroup" accessibilityLabel={title}>
        {children}
      </View>
    </View>
  );
}

export function CharacterForm({ value, onChange, ui, preview = true }: { value: Avatar; onChange: (a: Avatar) => void; ui: UiLang; preview?: boolean }) {
  const t = daltStrings(ui);
  const look = encodeLook(value);
  const models = useMemo(() => PRESET_IDS.map((id) => ({ id, avatar: presetAvatar(id), look: encodeLook(presetAvatar(id)) })), []);
  // The colours of what is worn only: no colour for a headwear that is not there.
  const colors: LookColor[] = ['skin', 'hair', 'eyes', 'clothes', 'pants', ...(value.headwear !== 'none' ? (['cover'] as const) : []), ...(value.headwear === 'shemagh' ? (['checks'] as const) : [])];
  return (
    <View style={{ gap: 14, width: '100%' }}>
      {preview && <LookPreview look={look} ui={ui} />}
      <Row title={t.start}>
        {models.map((m) => (
          <Choice key={m.id} on={m.look === look} label={t.presets[m.id] ?? m.id} onPress={() => onChange(m.avatar)}>
            <CharacterThumb look={m.look} size={58} />
          </Choice>
        ))}
      </Row>
      {LOOK_FIELDS.map((k) => (
        <React.Fragment key={k}>
          <Row title={t.fields[k]}>
            {(LOOK_CHOICES[k] as readonly string[]).map((v) => (
              <Choice key={v} on={value[k] === v} label={t.options[k][v]} onPress={() => onChange({ ...value, [k]: v } as Avatar)} />
            ))}
          </Row>
          {k === 'headwear' && (value.headwear === 'ghutra' || value.headwear === 'shemagh') && (
            <Row title={t.fields.agal}>
              <Choice on={value.agal} label={t.withAgal} onPress={() => onChange({ ...value, agal: true })} />
              <Choice on={!value.agal} label={t.noAgal} onPress={() => onChange({ ...value, agal: false })} />
            </Row>
          )}
        </React.Fragment>
      ))}
      {/* Seen again beside the colours: the first preview is then far above. */}
      <LookPreview look={look} ui={ui} size={64} />
      {colors.map((k) => (
        <Row key={k} title={t.colors[k]}>
          {/* The colour of the model stays in the list even when it is not one of these. */}
          {[...new Set([...SWATCHES[k], value.colors[k]])].map((c, i) => (
            <Choice key={c} on={value.colors[k] === c} label={`${t.colors[k]}, ${t.shade(i + 1)}`} onPress={() => onChange({ ...value, colors: { ...value.colors, [k]: c } })}>
              <View style={[s.swatch, { backgroundColor: c }]} />
            </Choice>
          ))}
        </Row>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  preview: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  previewCard: { padding: 6, borderRadius: radius.md, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  label: { fontSize: 14, fontWeight: '700', color: C.text },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 44, minWidth: 44, paddingHorizontal: 8, paddingVertical: 5, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 2, borderColor: C.border, backgroundColor: C.surface },
  choiceOn: { borderColor: C.accent, borderWidth: 3, backgroundColor: C.accentSoft },
  choiceText: { fontSize: 15, fontWeight: '600', color: C.text },
  swatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: C.inputBorder },
});
