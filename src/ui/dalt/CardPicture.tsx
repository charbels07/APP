/**
 * The picture of one card, when its word is a Dālt drawing: another drawing of the same word, another
 * character, the neutral version, or « follow the profile » again. Nothing else on the board changes.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { daltStrings } from '../../i18n/dalt';
import { canChangeLook, daltArt, daltArtOfKey, daltKey, daltOf, decodeLook, isDaltKey, NEUTRAL, ORIGINAL, presetAvatar, withPerson } from '../../lib/dalt';
import { hiddenParts } from '../../lib/daltDraw';
import { daltVariants, loadDaltIndex, type DaltIndex } from '../../lib/daltSearch';
import { symbolOf, wordPicture } from '../../lib/lexicon';
import type { CellPic } from '../../model/types';
import { useApp } from '../../state/AppState';
import { checked } from '../a11y';
import { Btn, Section, useNavRtl } from '../common';
import { SymbolView } from '../SymbolView';
import { C, radius } from '../theme';

export function CardPicture({ board, index }: { board: string; index: number }) {
  const app = useApp();
  const rtl = useNavRtl();
  const { profile } = app;
  const ui = profile.settings.uiLang;
  const t = daltStrings(ui);
  const cell = profile.boards[board]?.cells[index];
  const [dalt, setDalt] = useState<DaltIndex | null>(null);
  const word = cell ? wordPicture(profile, cell.concept) : {};
  const own = isDaltKey(word.key);
  useEffect(() => {
    let alive = true;
    if (own) loadDaltIndex().then((d) => alive && setDalt(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [own]);
  if (!cell || !own || !isDaltKey(word.key)) return null;

  const base = daltArtOfKey(word.key);
  if (!base) return null;
  const shown = (cell.pic?.art && daltArt(cell.pic.art)) || base;
  const now = symbolOf(profile, cell.concept, cell.pic);
  const look = now.kind === 'picto' ? now.look ?? ORIGINAL : ORIGINAL;
  const person = withPerson(shown.id);
  const changes = canChangeLook(shown.id);
  // A drawing that is another word in one of the languages (خال / عمّ) belongs to the word, not to one card.
  // The neutral twin of a drawing with a person is already offered above, as « Neutral version ».
  const variants = dalt ? daltVariants(dalt, base.id).filter((a) => a.id === base.id || (!a.localWord && !(a.style === 'neutral' && withPerson(a.id) !== a.id))) : [];
  // The same gesture drawn with several people (« manger »: scarf, ghutra, glasses…): each is shown, and kept, as that person.
  const model = (id: string) => {
    const pose = daltArt(id)?.name;
    return !!pose && daltArt(id)!.style === 'person' && variants.some((v) => v.id !== id && daltArt(v.id)?.name === pose);
  };
  const set = (pic: CellPic | undefined) =>
    app.update((p) => {
      const c = p.boards[board]?.cells[index];
      if (!c) return;
      if (pic) c.pic = pic;
      else delete c.pic;
    });
  const art = person !== base.id ? { art: person } : {};
  const looks: { key: string; name: string; look: string; who?: string }[] = [
    { key: ORIGINAL, name: t.original, look: ORIGINAL },
    { key: NEUTRAL, name: t.neutral, look: NEUTRAL },
    ...(daltOf(profile.settings).chars ?? []).map((c) => ({ key: c.id, name: c.name, look: c.look, who: c.id })),
  ];
  const fixed = !!cell.pic?.fixed;
  const avatar = decodeLook(look) ?? (daltArt(person)?.preset ? presetAvatar(daltArt(person)!.preset!) : undefined);
  const hidden = changes && look !== NEUTRAL && avatar ? hiddenParts(person, avatar) : [];
  const side = rtl ? ({ textAlign: 'right' } as const) : null;
  const wrap = [s.wrap, rtl && ({ flexDirection: 'row-reverse' } as const)];

  return (
    <Section title={t.thisCard}>
      <Text style={[s.note, side]}>{t.thisCardNote}</Text>
      {changes ? (
        <>
          {base.role && <Text style={[s.note, side]}>{t.whoFits}</Text>}
          <View style={wrap} accessibilityRole="radiogroup" accessibilityLabel={t.thisCard}>
            {looks.map((x) => {
              const on = fixed && look === x.look && (x.who ? cell.pic?.who === x.who : !cell.pic?.who);
              return (
                <Pressable
                  key={x.key}
                  onPress={() => set({ ...art, look: x.look, fixed: true, ...(x.who ? { who: x.who } : {}) })}
                  accessibilityRole="radio"
                  accessibilityLabel={x.name}
                  {...checked(on)}
                  style={({ pressed }) => [s.item, on && s.itemOn, pressed && { opacity: 0.7 }]}
                >
                  <SymbolView symbol={{ kind: 'picto', key: daltKey(person), look: x.look }} size={68} />
                  <Text style={s.name} numberOfLines={2}>{x.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <Text style={[s.note, side]}>{t.notCustom}</Text>
      )}
      {hidden.length > 0 && (
        <Text style={[s.note, side]}>{t.limits(hidden.map((k) => ((k in t.fields ? t.fields[k as keyof typeof t.fields] : t.colors[k as keyof typeof t.colors]) as string).toLowerCase()).join(', '))}</Text>
      )}
      {daltArt(person)?.original && <Text style={[s.note, side]}>{t.hasOriginal}</Text>}
      {variants.length > 1 && (
        <>
          <Text style={[s.label, side]}>{t.drawings}</Text>
          <View style={wrap} accessibilityRole="radiogroup" accessibilityLabel={t.drawings}>
            {variants.map((a) => {
              const one = model(a.id);
              const on = shown.id === a.id && (!one || look === ORIGINAL);
              const name = a.caption[ui];
              return (
                <Pressable
                  key={a.id}
                  onPress={() => set(one ? { art: a.id, look: ORIGINAL, fixed: true } : a.id === base.id ? undefined : { art: a.id, fixed: true, ...(cell.pic?.fixed && cell.pic.look && daltArt(a.id)?.style === 'person' ? { look: cell.pic.look, ...(cell.pic.who ? { who: cell.pic.who } : {}) } : {}) })}
                  accessibilityRole="radio"
                  accessibilityLabel={name}
                  {...checked(on)}
                  style={({ pressed }) => [s.item, on && s.itemOn, pressed && { opacity: 0.7 }]}
                >
                  <SymbolView symbol={symbolOf(profile, cell.concept, { art: a.id, fixed: true, ...(one ? { look: ORIGINAL } : {}) })} size={68} />
                  <Text style={s.name} numberOfLines={2}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
      {cell.pic ? (
        <Btn small icon="undo" label={t.followProfile} onPress={() => set(undefined)} />
      ) : changes && !base.role ? (
        <Text style={[s.note, side]}>{t.following}</Text>
      ) : null}
    </Section>
  );
}

const s = StyleSheet.create({
  note: { fontSize: 13, lineHeight: 18, color: C.textMuted },
  label: { fontSize: 14, fontWeight: '700', color: C.text },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: { width: 104, padding: 6, gap: 4, alignItems: 'center', borderRadius: radius.md, borderWidth: 2, borderColor: C.border, backgroundColor: C.surface },
  itemOn: { borderColor: C.accent, borderWidth: 3 },
  name: { fontSize: 12, fontWeight: '600', color: C.text, textAlign: 'center' },
});
