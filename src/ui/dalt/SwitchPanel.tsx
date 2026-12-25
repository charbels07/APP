/**
 * A board made before the Dālt pictograms: its words that still have their starting picture, with
 * the Dālt one beside it. Nothing changes until the person confirms, and it can be undone.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DALT_WORDS } from '../../data/daltWords';
import { daltStrings } from '../../i18n/dalt';
import { daltKey, daltOf, daltSymbol, replaceable, undoDalt, useDaltFor } from '../../lib/dalt';
import { label, symbolOf } from '../../lib/lexicon';
import { useApp, useBack } from '../../state/AppState';
import { checked } from '../a11y';
import { Btn, Panel, useNavRtl } from '../common';
import { Icon } from '../Icon';
import { SymbolView } from '../SymbolView';
import { C, radius } from '../theme';
import { useMayChangePictures } from './CharactersPanel';

export function SwitchPanel() {
  const app = useApp();
  const back = useBack();
  const rtl = useNavRtl();
  const { profile, lang } = app;
  const t = daltStrings(profile.settings.uiLang);
  const may = useMayChangePictures();
  const ids = useMemo(() => replaceable(profile).sort((a, b) => label(profile, a, lang).localeCompare(label(profile, b, lang))), [profile, lang]);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [sure, setSure] = useState(false);
  const [done, setDone] = useState(false);
  const take = ids.filter((id) => !off.has(id));
  const side = rtl ? ({ textAlign: 'right' } as const) : null;
  return (
    <Panel title={t.switchTitle} onClose={() => app.setOverlay(null)} onBack={back} tone="edit">
      {!may ? (
        <Text style={[s.note, side]}>{t.onlyFamily}</Text>
      ) : (
        <>
          <Text style={[s.note, side]}>{ids.length ? t.switchIntro : t.switchNothing}</Text>
          {done && <Text style={[s.ok, side]} accessibilityLiveRegion="polite">{t.done}</Text>}
          {ids.length > 0 && (
            <>
              <View style={s.row}>
                <Btn small label={t.checkAll} onPress={() => setOff(new Set())} />
                <Btn small label={t.checkNone} onPress={() => setOff(new Set(ids))} />
              </View>
              <View style={s.grid}>
                {ids.map((id) => {
                  const on = !off.has(id);
                  return (
                    <Pressable
                      key={id}
                      onPress={() => setOff((x) => { const n = new Set(x); if (!n.delete(id)) n.add(id); return n; })}
                      accessibilityRole="checkbox"
                      accessibilityLabel={label(profile, id, lang)}
                      {...checked(on)}
                      style={({ pressed }) => [s.card, on && s.cardOn, pressed && { opacity: 0.7 }]}
                    >
                      <View style={s.pair}>
                        <SymbolView symbol={symbolOf(profile, id)} size={48} />
                        <Icon name="chevronRight" size={18} color={C.textMuted} />
                        <SymbolView symbol={daltSymbol(profile.settings, daltKey(DALT_WORDS[id]))} size={48} />
                      </View>
                      <Text style={[s.word, on && { color: C.accent }]} numberOfLines={2}>{on ? '✓ ' : ''}{label(profile, id, lang)}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={s.row}>
                <Btn kind="primary" icon="check" label={t.switchApply(take.length)} disabled={!take.length} onPress={() => { app.update((p) => useDaltFor(p, take)); setDone(true); }} />
                <Btn kind="ghost" label={t.cancel} onPress={() => (back ? back() : app.setOverlay(null))} />
              </View>
            </>
          )}
          {daltOf(profile.settings).std && (
            <View style={{ gap: 6, marginTop: 8 }}>
              <Text style={[s.note, side]}>{t.switchUndoNote}</Text>
              <View style={s.row}>
                <Btn small icon="undo" kind={sure ? 'danger' : 'secondary'} label={t.switchUndo} onPress={() => { if (!sure) return setSure(true); app.update(undoDalt); setSure(false); setDone(true); }} />
                {sure && <Btn small kind="ghost" label={t.cancel} onPress={() => setSure(false)} />}
              </View>
            </View>
          )}
        </>
      )}
    </Panel>
  );
}

const s = StyleSheet.create({
  note: { fontSize: 14, lineHeight: 20, color: C.textMuted },
  ok: { fontSize: 14, fontWeight: '700', color: C.success },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { width: 150, padding: 8, gap: 4, alignItems: 'center', borderRadius: radius.md, borderWidth: 2, borderColor: C.border, backgroundColor: C.surface },
  cardOn: { borderColor: C.accent },
  pair: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  word: { fontSize: 13, fontWeight: '600', color: C.text, textAlign: 'center' },
});
