/**
 * Making a character: a model to start from, then each part of the look on its own, with the result
 * shown on several actions at once. Nothing is guessed from the child's name, language or country.
 * Used at the set-up (no board yet) and in the gallery: it needs only a language.
 */
import React, { useDeferredValue, useMemo } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { daltStrings } from '../../i18n/dalt';
import { coversHair, daltKey, encodeLook, HAIR_LENGTH_IDS, hairLengthOf, LOOK_CHOICES, PRESET_IDS, presetAvatar, withHairLength, type Avatar, type LookColor, type LookField } from '../../lib/dalt';
import type { UiLang } from '../../model/types';
import { checked } from '../a11y';
import { useNavRtl } from '../common';
import { SymbolView } from '../SymbolView';
import { C, radius } from '../theme';

/** What the preview shows: eat, drink, sleep, run, happy, sad (the drawings the board itself uses). */
const ACTIONS = ['eat.coils', 'drink.coils', 'sleep.coils', 'run.person', 'happy.person', 'sad.person'];
const FACE = 'wave.person';

/** The same few pictograms with a look ('o', 'n' or a character), side by side, on one line. */
export function LookPreview({ look, ui, size = 84 }: { look: string; ui: UiLang; size?: number }) {
  const t = daltStrings(ui);
  const { width } = useWindowDimensions();
  // Narrow screens: smaller, so that the six stay on one line.
  const fits = Math.min(size, Math.floor((width - 110) / ACTIONS.length) - 8);
  return (
    <View style={s.preview} accessibilityRole="image" accessibilityLabel={t.preview} accessibilityLiveRegion="none">
      {ACTIONS.map((id) => (
        <View key={id} style={s.previewCard}>
          <CharacterThumb art={id} look={look} size={fits} />
        </View>
      ))}
    </View>
  );
}

/** A character's picture (gallery, choices of a card, of the form). */
export const CharacterThumb = React.memo(function CharacterThumb({ look, size = 64, art = FACE }: { look: string; size?: number; art?: string }) {
  return <SymbolView symbol={{ kind: 'picto', key: daltKey(art), look }} size={size} />;
});

const SWATCHES: Record<LookColor, string[]> = {
  skin: ['#ffe0c7', '#ffc79e', '#f3ab72', '#e09a62', '#c98250', '#b96c3c', '#89452c', '#5c3121'],
  hair: ['#24202a', '#583637', '#754338', '#a5663a', '#d9a45b', '#f0cf86', '#c4532d', '#bec0cd', '#f4f4f6'],
  eyes: ['#24202a', '#623c27', '#8a6a3b', '#4b7d4f', '#3f79b5', '#7a8794'],
  clothes: ['#00b5ac', '#1487e7', '#364566', '#8b427c', '#f95b59', '#e25b4c', '#ffca16', '#89d537', '#fbfaf6', '#24202a'],
  pants: ['#364566', '#24202a', '#7a8794', '#8a6a4a', '#d9c7a3', '#4b7d4f', '#8b427c', '#c4532d'],
  cover: ['#f8f7f2', '#24202a', '#853f78', '#117e84', '#364566', '#e8a0b0', '#8a6a4a', '#d9c7a3'],
  checks: ['#d6474f', '#24202a', '#364566', '#4b7d4f'],
};

function Choice({ on, label, onPress, children }: { on: boolean; label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      {...checked(on)}
      style={({ pressed }) => [s.choice, on && s.choiceOn, pressed && { opacity: 0.7 }]}
    >
      {children}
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

/** `preview` false: the page shows it itself, always in view (`pinned` of a panel or of a set-up page). */
export function CharacterForm({ value, onChange, ui, preview = true }: { value: Avatar; onChange: (a: Avatar) => void; ui: UiLang; preview?: boolean }) {
  const t = daltStrings(ui);
  const look = encodeLook(value);
  const models = useMemo(() => PRESET_IDS.map((id) => ({ id, avatar: presetAvatar(id), look: encodeLook(presetAvatar(id)) })), []);
  // The big preview changes at the touch; the small pictures of the choices follow just after.
  const drawn = useDeferredValue(value);
  /** One choice: the character as it would be, and its name. */
  const pick = (key: string, on: boolean, label: string, next: (a: Avatar) => Avatar, shown: (a: Avatar) => Avatar = next) => (
    <Choice key={key} on={on} label={label} onPress={() => onChange(next(value))}>
      <CharacterThumb look={encodeLook(shown(drawn))} size={54} />
      <Text style={[s.pickText, on && { color: C.accent }]}>{label}</Text>
    </Choice>
  );
  const field = (k: LookField, shown: (a: Avatar) => Avatar = (a) => a) => (
    <Row title={t.fields[k]}>
      {(LOOK_CHOICES[k] as readonly string[]).map((v) => {
        const next = (a: Avatar) => ({ ...a, [k]: v }) as Avatar;
        return pick(v, value[k] === v, t.options[k][v], next, (a) => next(shown(a)));
      })}
    </Row>
  );
  const color = (k: LookColor) => (
    <Row title={t.colors[k]}>
      {/* The colour of the model stays in the list even when it is not one of these. */}
      {[...new Set([...SWATCHES[k], value.colors[k]])].map((c, i) => (
        <Choice key={c} on={value.colors[k] === c} label={`${t.colors[k]}, ${t.shade(i + 1)}`} onPress={() => onChange({ ...value, colors: { ...value.colors, [k]: c } })}>
          <View style={[s.swatch, { backgroundColor: c }]} />
        </Choice>
      ))}
    </Row>
  );
  // The hair choices are drawn without what would cover them.
  const bare = (a: Avatar): Avatar => ({ ...a, headwear: 'none' });
  const length = hairLengthOf(value.hairStyle);
  const rtl = useNavRtl();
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
      {field('age')}
      {field('gender')}
      {color('skin')}
      {coversHair(value) && <Text style={[s.note, rtl && { textAlign: 'right' }]}>{t.hairHidden}</Text>}
      <Row title={t.hairLength}>
        {HAIR_LENGTH_IDS.map((k) => pick(k, length === k, t.hairLengths[k], (a) => withHairLength(a, k), (a) => bare(withHairLength(a, k))))}
      </Row>
      {field('hairStyle', bare)}
      {value.hairStyle !== 'bald' && color('hair')}
      {color('eyes')}
      {field('glasses')}
      {field('beard')}
      {field('headwear')}
      {(value.headwear === 'ghutra' || value.headwear === 'shemagh') && (
        <Row title={t.fields.agal}>
          {pick('with', value.agal, t.withAgal, (a) => ({ ...a, agal: true }))}
          {pick('without', !value.agal, t.noAgal, (a) => ({ ...a, agal: false }))}
        </Row>
      )}
      {/* The colours of what is worn only: no colour for a headwear that is not there. */}
      {value.headwear !== 'none' && color('cover')}
      {value.headwear === 'shemagh' && color('checks')}
      {field('outfit')}
      {color('clothes')}
      {color('pants')}
    </View>
  );
}

const s = StyleSheet.create({
  preview: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  previewCard: { padding: 3, borderRadius: radius.md, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  label: { fontSize: 14, fontWeight: '700', color: C.text },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 44, minWidth: 44, paddingHorizontal: 8, paddingVertical: 5, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 2, borderColor: C.border, backgroundColor: C.surface },
  choiceOn: { borderColor: C.accent, borderWidth: 3, backgroundColor: C.accentSoft },
  pickText: { fontSize: 13, fontWeight: '600', color: C.text, textAlign: 'center', maxWidth: 92 },
  note: { fontSize: 13, lineHeight: 18, color: C.textMuted },
  swatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: C.inputBorder },
});
