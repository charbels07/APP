/**
 * Settings → Personalisation → Character appearance: the characters of this child's profile, the one the
 * pictograms follow, and where a change of it applies. Each profile has its own.
 */
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { daltStrings } from '../../i18n/dalt';
import {
  applyLook, canRestore, countFollowing, countWith, daltOf, decodeLook, encodeLook, MAX_CHARACTERS, NEUTRAL, newCharacterId, ORIGINAL,
  presetAvatar, profileLook, removeCharacter, saveCharacter, type Avatar, type LookScope,
} from '../../lib/dalt';
import { wordPicture } from '../../lib/lexicon';
import type { DaltCharacter } from '../../model/types';
import { useApp, useBack } from '../../state/AppState';
import { useBoard, useProBoard } from '../../state/BoardContext';
import { Btn, Field, Panel, Toggle, useNavRtl } from '../common';
import { C, radius } from '../theme';
import { CharacterForm, CharacterThumb, LookPreview } from './CharacterForm';

/** The default character and the starting pictures touch the main board: the family decides. */
export function useMayChangePictures(): boolean {
  const board = useBoard();
  const pro = useProBoard();
  if (pro) return pro.access.owner || !!pro.access.perms.manager;
  return !board || board.manager;
}

/** Where a new look of the profile applies, with the number of cards it would change. */
function Scope({ look, onApply, onCancel, preview = true }: { look: string; preview?: boolean; onApply: (scope: LookScope) => void; onCancel: () => void }) {
  const { profile } = useApp();
  const t = daltStrings(profile.settings.uiLang);
  const rtl = useNavRtl();
  const [scope, setScope] = useState<LookScope | null>(null);
  const n = countFollowing(profile, look, wordPicture);
  const side = rtl ? ({ textAlign: 'right' } as const) : null;
  return (
    <View style={s.box}>
      <Text style={[s.head, side]} accessibilityRole="header">{t.scopeTitle}</Text>
      {preview && <LookPreview look={look} ui={profile.settings.uiLang} size={64} />}
      {([['linked', t.scopeLinked, t.scopeLinkedNote(n)], ['future', t.scopeFuture, t.scopeFutureNote]] as const).map(([v, label, note]) => (
        <View key={v} style={{ gap: 2 }}>
          <Btn kind={scope === v ? 'primary' : 'secondary'} selected={scope === v} icon={scope === v ? 'check' : undefined} label={label} style={s.scopeBtn} onPress={() => setScope(v)} />
          <Text style={[s.note, side]}>{note}</Text>
        </View>
      ))}
      <View style={s.row}>
        <Btn kind="success" icon="check" label={t.apply} disabled={!scope} onPress={() => scope && onApply(scope)} />
        <Btn kind="ghost" label={t.cancel} onPress={onCancel} />
      </View>
    </View>
  );
}

interface Editing {
  id: string;
  name: string;
  avatar: Avatar;
  isNew: boolean;
}

export function CharactersPanel() {
  const app = useApp();
  const back = useBack();
  const rtl = useNavRtl();
  const { profile } = app;
  const ui = profile.settings.uiLang;
  const t = daltStrings(ui);
  const may = useMayChangePictures();
  const d = daltOf(profile.settings);
  const chars = d.chars ?? [];
  const look = profileLook(profile.settings);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [pending, setPending] = useState<{ look: string; main?: string } | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [cards, setCards] = useState(false);
  const [asking, setAsking] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const side = rtl ? ({ textAlign: 'right' } as const) : null;
  const flip = rtl ? ({ flexDirection: 'row-reverse' } as const) : null;

  const choose = (next: string, main?: string) => {
    setMsg(null);
    // The same drawing under another name: nothing changes on the board, nothing to ask.
    if (next === look) {
      app.update((p) => applyLook(p, next, main, 'future', wordPicture));
      return setMsg({ ok: true, text: t.done });
    }
    setPending({ look: next, main });
  };
  const open = (e: Editing) => {
    setMsg(null);
    setPending(null);
    setRemoving(null);
    setCards(false);
    setAsking(false);
    setEditing(e);
  };

  if (editing) {
    const c: DaltCharacter = { id: editing.id, name: editing.name.trim().slice(0, 40), look: encodeLook(editing.avatar) };
    const changed = !editing.isNew && chars.find((x) => x.id === c.id)?.look !== c.look;
    const main = !editing.isNew && d.main === c.id;
    const made = countWith(profile, c.id);
    const keep = (scope?: LookScope) => {
      app.update((p) => {
        saveCharacter(p, c, cards);
        if (scope) applyLook(p, c.look, c.id, scope, wordPicture);
      });
      setEditing(null);
      // The first character made is most often the child's own: it is offered as the default at once.
      if (editing.isNew && !d.main && look !== c.look) setPending({ look: c.look, main: c.id });
      else setMsg({ ok: true, text: t.done });
    };
    return (
      <Panel key={asking ? 'ask' : 'edit'} title={editing.isNew ? t.newOne : editing.name || t.edit} onClose={() => app.setOverlay(null)} onBack={() => (asking ? setAsking(false) : setEditing(null))} tone="edit" pinned={<LookPreview look={c.look} ui={ui} size={72} />}
        // The page is long: Save stays in view.
        footer={asking ? undefined : (
          <View style={{ gap: 6 }}>
            {msg && !msg.ok && <Text style={[s.error, side]} accessibilityLiveRegion="polite">{msg.text}</Text>}
            <View style={[s.row, flip]}>
              <Btn
                kind="primary"
                icon="check"
                label={t.save}
                onPress={() => {
                  if (!c.name) return setMsg({ ok: false, text: t.needName });
                  setMsg(null);
                  // The character the profile follows: where the change applies is asked first.
                  if (main && changed) setAsking(true);
                  else keep();
                }}
              />
              <Btn kind="ghost" label={t.cancel} onPress={() => setEditing(null)} />
            </View>
          </View>
        )}
      >
        {!asking && <Field label={t.name} value={editing.name} onChangeText={(name) => setEditing({ ...editing, name })} maxLength={40} />}
        {!asking && <View style={[s.row, flip]}>
          {t.names.map((n) => (
            <Btn key={n} small label={n} onPress={() => setEditing({ ...editing, name: n })} />
          ))}
        </View>}
        {!asking && <CharacterForm preview={false} value={editing.avatar} onChange={(avatar) => setEditing({ ...editing, avatar })} ui={ui} />}
        {changed && made > 0 && <Toggle label={t.alsoCards(made)} value={cards} onChange={setCards} />}
        {asking && <Scope preview={false} look={c.look} onApply={keep} onCancel={() => setAsking(false)} />}
      </Panel>
    );
  }

  // Where a new default applies: a page of its own, with what it looks like above.
  if (pending) {
    const { look: next, main } = pending;
    return (
      <Panel key="scope" title={t.characters} onClose={() => app.setOverlay(null)} onBack={() => setPending(null)} tone="edit" pinned={<LookPreview look={next} ui={ui} size={72} />}>
        <Scope
          preview={false}
          look={next}
          onCancel={() => setPending(null)}
          onApply={(scope) => {
            app.update((p) => applyLook(p, next, main, scope, wordPicture));
            setPending(null);
            setMsg({ ok: true, text: t.done });
          }}
        />
      </Panel>
    );
  }

  const Line = ({ name, value, id }: { name: string; value: string; id?: string }) => {
    const on = id ? d.main === id : !d.main && look === value;
    return (
      <View style={[s.line, on && s.lineOn, flip]}>
        <CharacterThumb look={value} size={62} />
        <View style={{ flex: 1, flexBasis: 160, gap: 6 }}>
          <Text style={[s.head, side]}>{name}</Text>
          <View style={[s.row, flip]}>
            {on ? <Text style={s.badge}>{t.byDefault}</Text> : <Btn small icon="check" label={t.use} accessibilityLabel={`${t.use} : ${name}`} onPress={() => choose(value, id)} />}
            {id && (
              <>
                <Btn small icon="pencil" label={t.edit} accessibilityLabel={`${t.edit} : ${name}`} onPress={() => open({ id, name, avatar: decodeLook(value)!, isNew: false })} />
                <Btn small icon="clipboard" label={t.duplicate} accessibilityLabel={`${t.duplicate} : ${name}`} disabled={chars.length >= MAX_CHARACTERS} onPress={() => app.update((p) => saveCharacter(p, { id: newCharacterId(), name: t.copyOf(name).slice(0, 40), look: value }))} />
                <Btn small kind="danger" icon="trash" accessibilityLabel={`${t.remove} : ${name}`} onPress={() => setRemoving(id)} />
              </>
            )}
          </View>
          {id && removing === id && (
            <View style={{ gap: 6 }}>
              <Text style={[s.note, side]}>{t.removeAsk(name)}</Text>
              <View style={[s.row, flip]}>
                <Btn small kind="danger" icon="trash" label={t.remove} onPress={() => { app.update((p) => removeCharacter(p, id)); setRemoving(null); }} />
                <Btn small kind="ghost" label={t.cancel} onPress={() => setRemoving(null)} />
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <Panel key="list" title={t.characters} onClose={() => app.setOverlay(null)} onBack={back} tone="edit">
      <Text style={[s.note, side]}>{t.charactersNote}</Text>
      {!may ? (
        <Text style={[s.note, side]}>{t.onlyFamily}</Text>
      ) : (
        <>
          {profile.settings.symbolSet === 'emoji' && <Text style={[s.note, side]}>{t.emojiNote}</Text>}
          {msg && <Text style={[msg.ok ? s.ok : s.error, side]} accessibilityLiveRegion="polite">{msg.text}</Text>}
          {Line({ name: t.original, value: ORIGINAL })}
          {Line({ name: t.neutral, value: NEUTRAL })}
          {/* The profile keeps the look of a character that was deleted: said as it is. */}
          {!d.main && look !== ORIGINAL && look !== NEUTRAL && Line({ name: t.mine, value: look })}
          {chars.map((c) => <React.Fragment key={c.id}>{Line({ name: c.name, value: c.look, id: c.id })}</React.Fragment>)}
          {chars.length >= MAX_CHARACTERS ? (
            <Text style={[s.note, side]}>{t.tooMany}</Text>
          ) : (
            <Btn kind="primary" icon="plus" label={t.newOne} onPress={() => open({ id: newCharacterId(), name: chars.length ? '' : t.me, avatar: presetAvatar('child'), isNew: true })} />
          )}
          {/* Back to the drawings as Dālt made them; the characters themselves are kept. */}
          <View style={{ gap: 6 }}>
            <Btn icon="undo" label={t.restore} disabled={!canRestore(profile, wordPicture)} onPress={() => { setMsg(null); setPending({ look: ORIGINAL }); }} />
            <Text style={[s.note, side]}>{t.restoreNote}</Text>
          </View>
        </>
      )}
    </Panel>
  );
}

const s = StyleSheet.create({
  head: { fontSize: 16, fontWeight: '700', color: C.text },
  note: { fontSize: 13, lineHeight: 18, color: C.textMuted },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12, padding: 10, borderRadius: radius.md, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  lineOn: { borderColor: C.accent, borderWidth: 2 },
  box: { gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: C.surfaceAlt, borderWidth: 1, borderColor: C.border },
  // The sentence may take two lines on a phone.
  scopeBtn: { paddingVertical: 10 },
  badge: { fontSize: 13, fontWeight: '700', color: C.accent, backgroundColor: C.accentSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden' },
  ok: { fontSize: 14, fontWeight: '700', color: C.success },
  error: { fontSize: 14, fontWeight: '700', color: C.help },
});
