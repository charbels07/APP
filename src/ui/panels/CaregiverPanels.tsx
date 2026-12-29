import { openLockSettings, opensDeviceSettings } from '../../lib/lockSettings';
import { useBoard, useProBoard } from '../../state/BoardContext';
import { useSession } from '../../state/Session';
import { PictoCredit } from '../PictoCredits';
import { onboardingStrings } from '../../i18n/onboarding';
import { editStrings } from '../../i18n/edit';
import { boardToolsStrings } from '../../i18n/boardTools';
import { folderStrings } from '../../i18n/folders';
import { setFolderImage } from '../../lib/boardFolders';
import { accessStrings } from '../../i18n/access';
import { DWELL_TIMES } from '../../lib/dwell';
import { SCAN_LOOPS, SCAN_SPEEDS, scanOf } from '../../lib/scanning';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { DIALECT_ORDER, dialectName } from '../../data/dialects';
import { VOICE_INDEX, VOICE_PROVIDERS } from '../../data/voicePackIndex';

import { CLASS_NAMES, CLASS_ORDER, CLASS_COLORS, C, radius } from '../theme';
import { allConceptIds, availableLangs, display, getConcept, isRtl, label, langName, symbolOf, wordClass } from '../../lib/lexicon';
import { deleteMedia } from '../../lib/media';
import { eraseLater } from '../../lib/mediaKeep';
import { libraryAccess, pickPhoto, type LibraryAccess } from '../../lib/photos';
import { APP_PRESETS, appLinkOf, isIncomplete, openAppUrl } from '../../lib/appLinks';
import { exportPdf, printDocument } from '../../lib/platform';
import { boardCells, buildPrintHtml, conceptCell, printCancelled, type PrintOptions } from '../../lib/printHtml';
import { canSpan } from '../../lib/boardOps';
import { removeCells } from '../../lib/cellActions';
import { binItems } from '../../lib/wordBin';
import { backupStrings } from '../../i18n/backup';
import { pictoCredit, pictoRef } from '../../lib/pictoLibrary';
import { countFeature, reportProblem } from '../../lib/product';
import { prepareVoices, speakText } from '../../lib/speech';
import { arabicVoices, optionParts, voiceIn, voiceOption, type VoiceOption } from '../../lib/voices';
import type { VoiceChoice } from '../../lib/voices';
import { UI_LANG_NAMES } from '../../i18n/ui';
import type { AppLink, ArabicDialect, CellDisplay, Lang, Profile, SymbolRef, UiLang, WordClass } from '../../model/types';
import { useApp, useBack, type SettingsStash } from '../../state/AppState';
import { Btn, Field, Panel, Section, Segmented, Toggle, useNavRtl } from '../common';
import { Icon, type IconName } from '../Icon';
import { checked, expanded } from '../a11y';
import { PictoSearch } from '../PictoPicker';
import { useSeen } from '../Seen';
import { VoiceButton } from '../VoiceButton';
import { NoVoiceWarning } from '../VoiceCheck';
import { PrintPreview } from '../PrintPreview';
import { ObzExportButton } from '../settings/ObzExport';
import { BoardExportButton } from '../settings/BoardExport';
import { useProof } from '../ProveItsYou';
import { resetKeeping } from '../../lib/resetBoard';
import { eraseMediaOf } from '../../lib/deviceData';
import { SymbolView, useMediaUri } from '../SymbolView';
import { SceneImage } from '../SceneImage';
import { useWiggle } from '../wiggle';
import { scheduleTitle } from '../screens/ScheduleScreen';
import { CellMenu, MoveToTlaPanel, ShareTlaPanel, TlaMenu } from './EditMenus';
import { Recorder } from './Recorder';
import { CardPicture } from '../dalt/CardPicture';
import { daltStrings } from '../../i18n/dalt';
import { daltArtOfKey, replaceable } from '../../lib/dalt';
import { daltIndexNow, daltLabels, relabel } from '../../lib/daltSearch';
import { pinTooEasy } from './CommPanels';
import { applyPatch, isEmptyPatch, nextPatch, withPatch } from '../../lib/settingsPatch';
import { codeOf, showsCodeField } from '../../lib/caregiverCode';
import { outside } from '../../lib/outside';
import { normalize } from '../../lib/search';

/**
 * "Your library": a picture saved on the device, or a photo taken now. A line says what the app is
 * allowed to see of the person's pictures (the tablet asks the first time; a browser has nothing
 * to ask, it only hands over the chosen picture).
 */
export function OwnLibrary({ onPick }: { onPick: (from: 'library' | 'camera') => void | Promise<void> }) {
  const { t } = useApp();
  const [access, setAccess] = useState<LibraryAccess | null>(null);
  const look = useCallback(() => void libraryAccess().then(setAccess), []);
  useEffect(look, [look]);
  const pick = async (from: 'library' | 'camera') => {
    await onPick(from);
    look();
  };
  return (
    <>
      <Text style={s.note}>{t.ownLibraryNote}</Text>
      <View style={s.wrapRow}>
        <Btn small icon="image" label={t.pickPicture} onPress={() => void pick('library')} />
        <Btn small icon="camera" label={t.takePhoto} onPress={() => void pick('camera')} />
      </View>
      {access ? <Text style={[s.note, access === 'none' && { color: C.edit, fontWeight: '700' }]}>{t.libraryAccess[access]}</Text> : null}
    </>
  );
}

/** What "pictograms wiggle" looks like, shown at once (the setting itself is applied on "Save"). */
function WiggleTry({ label, concept }: { label: string; concept: string }) {
  const { profile } = useApp();
  // Once when the switch is turned on, then at each press.
  const [n, setN] = useState(1);
  const transform = useWiggle(n);
  return (
    <View style={s.row}>
      <Animated.View style={{ transform }}>
        <SymbolView symbol={symbolOf(profile, concept)} size={48} />
      </Animated.View>
      <Btn small icon="play" label={label} onPress={() => setN((x) => x + 1)} />
    </View>
  );
}

/**
 * The bar's Lock button (after the caregiver code): only the device can keep the child inside the
 * app (Guided Access, app pinning). The steps for this device, and on the tablet apps a button that
 * opens the device's settings (a browser cannot open them).
 */
function LockPanel() {
  const app = useApp();
  const { t } = app;
  const [refused, setRefused] = useState(false);
  const steps = Platform.OS === 'android' ? [t.lockAndroid] : Platform.OS === 'ios' ? [t.lockIpad] : [t.lockIpad, t.lockAndroid];
  return (
    <Panel title={t.lockTitle} onClose={() => app.setOverlay(null)} tone="edit" maxWidth={620}>
      <Text style={s.note}>{t.lockIntro}</Text>
      {steps.map((x) => (
        <Text key={x} style={s.note}>
          {x}
        </Text>
      ))}
      {opensDeviceSettings && Platform.OS === 'ios' && <Text style={s.note}>{t.lockIosPage}</Text>}
      {opensDeviceSettings ? (
        <Btn
          kind="primary"
          icon="settings"
          label={t.lockOpen}
          onPress={() => {
            countFeature('lock');
            void openLockSettings().then((ok) => setRefused(!ok));
          }}
        />
      ) : (
        <>
          <Text style={[s.note, s.lockNote]}>{t.lockWeb}</Text>
          <Btn label={t.close} onPress={() => app.setOverlay(null)} />
        </>
      )}
      {refused && <Text style={[s.note, s.lockNote]}>{t.lockRefused}</Text>}
    </Panel>
  );
}

export function CaregiverOverlay() {
  const { overlay } = useApp();
  switch (overlay?.kind) {
    case 'lock':
      return <LockPanel />;
    case 'print':
      return <PrintPanel cards={overlay.cards} />;
    case 'editor':
      return overlay.only ? (
        <PartEditor board={overlay.board} index={overlay.index} only={overlay.only} />
      ) : (
        <CellEditor board={overlay.board} index={overlay.index} />
      );
    case 'conceptEditor':
      return <ConceptEditorPanel concept={overlay.concept} />;
    case 'picker':
      return <PickerPanel title={overlay.title} onPick={overlay.onPick} />;
    case 'scheduleEditor':
      return <ScheduleEditor id={overlay.id} />;
    case 'cellMenu':
      return <CellMenu board={overlay.board} index={overlay.index} />;
    case 'tlaMenu':
      return <TlaMenu id={overlay.id} />;
    case 'shareTla':
      return <ShareTlaPanel id={overlay.id} />;
    case 'moveToTla':
      return <MoveToTlaPanel />;
    case 'scene':
      return <ScenePanel id={overlay.id} />;
    case 'folderPicture':
      return <FolderPicturePanel id={overlay.id} />;
    default:
      return null;
  }
}

// ── Visual scene of an activity board ──

/**
 * "New scene" (caregiver mode, beside "New board"): the big picture shown on the left of the
 * activity board's pictograms. A photo or a picture saved on the device ("Your library"; on a
 * computer, a picture saved from the web too), or a pictogram of the app's library. A photo that
 * is replaced or removed stays 30 days (`eraseLater`), like every picture of the board.
 */
function ScenePanel({ id }: { id: string }) {
  const app = useApp();
  const back = useBack();
  const { profile, t } = app;
  const x = boardToolsStrings(profile.settings.uiLang);
  const [source, setSource] = useState<PictureSource>('photo');
  const board = profile.boards[id];
  if (!board) return null;
  const image = board.scene?.image;
  const setImage = (next: SymbolRef | undefined, remove = false) =>
    app.update((d) => {
      const b = d.boards[id];
      if (!b) return;
      const old = b.scene?.image;
      if (old?.kind === 'media' && (!next || next.kind !== 'media' || next.name !== old.name)) void eraseLater([old.name]);
      if (remove) delete b.scene;
      else b.scene = next ? { image: next } : {};
    });
  const done = () => app.setOverlay(null);
  return (
    <Panel title={x.sceneTitle} onClose={done} onBack={back} tone="edit">
      <Text style={s.note}>{x.sceneNote}</Text>
      {image ? (
        <View style={s.scenePreview}>
          <SceneImage image={image} label={x.scenePicture} style={{ width: '100%', height: '100%' }} />
        </View>
      ) : null}
      <PictureSources value={source} onChange={setSource} />
      {source === 'photo' && (
        <OwnLibrary
          onPick={async (from) => {
            const name = await pickPhoto(from);
            if (!name) return;
            setImage({ kind: 'media', name });
            countFeature('photo');
            done();
          }}
        />
      )}
      {source === 'pictos' && (
        <PictoSearch
          initialQuery={label(profile, board.concept, profile.settings.uiLang)}
          lang={profile.settings.uiLang}
          onPick={async (pid) => {
            const ref = await pictoRef(pid).catch(() => undefined);
            if (!ref) return;
            setImage(ref);
            done();
          }}
        />
      )}
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        <Btn
          kind="danger"
          icon="trash"
          label={x.sceneRemove}
          onPress={() => {
            setImage(undefined, true);
            done();
          }}
          style={{ flexGrow: 1 }}
        />
        <Btn kind="primary" icon="check" label={t.close} onPress={done} style={{ flexGrow: 1 }} />
      </View>
    </Panel>
  );
}

/** The picture of a folder of boards or of sequences: a photo of the family's, or a pictogram of the library. */
function FolderPicturePanel({ id }: { id: string }) {
  const app = useApp();
  const { profile, t } = app;
  const f = folderStrings(profile.settings.uiLang);
  const [source, setSource] = useState<PictureSource>('photo');
  const folder = (profile.settings.boardFolders ?? []).find((x) => x.id === id);
  if (!folder) return null;
  const done = () => app.setOverlay(null);
  const setImage = (next: SymbolRef | undefined) => {
    app.update((d) => {
      const old = (d.settings.boardFolders ?? []).find((x) => x.id === id)?.image;
      // A photo that is replaced or removed is kept 30 days, like any other.
      if (old?.kind === 'media' && (!next || next.kind !== 'media' || next.name !== old.name)) void eraseLater([old.name]);
      setFolderImage(d.settings, id, next);
    });
    done();
  };
  return (
    <Panel title={`${f.picture} — ${folder.name}`} onClose={done} tone="edit">
      {folder.image ? (
        <View style={{ alignItems: 'center' }}>
          <SymbolView symbol={folder.image} size={96} />
        </View>
      ) : null}
      <PictureSources value={source} onChange={setSource} />
      {source === 'photo' && (
        <OwnLibrary
          onPick={async (from) => {
            const name = await pickPhoto(from);
            if (!name) return;
            countFeature('photo');
            setImage({ kind: 'media', name });
          }}
        />
      )}
      {source === 'pictos' && (
        <PictoSearch
          initialQuery={folder.name}
          lang={profile.settings.uiLang}
          onPick={async (pid) => {
            const ref = await pictoRef(pid).catch(() => undefined);
            if (ref) setImage(ref);
          }}
        />
      )}
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        {folder.image && <Btn kind="danger" icon="trash" label={f.removePicture} onPress={() => setImage(undefined)} style={{ flexGrow: 1 }} />}
        <Btn kind="primary" icon="check" label={t.close} onPress={done} style={{ flexGrow: 1 }} />
      </View>
    </Panel>
  );
}

// ── Profile mutation helpers (built-in vocabulary is never modified, only overridden) ──

function setLabel(d: Profile, id: string, lang: Lang, value: string) {
  const custom = d.customConcepts[id];
  if (custom) {
    custom.labels[lang] = value;
    return;
  }
  const base = getConcept(d, id)?.labels[lang];
  const o = (d.overrides[id] ??= {});
  o.labels = { ...(o.labels ?? {}) };
  if (!value.trim() || value === base) delete o.labels[lang];
  else o.labels[lang] = value;
}

function setClass(d: Profile, id: string, cls: WordClass) {
  if (d.customConcepts[id]) d.customConcepts[id].cls = cls;
  else (d.overrides[id] ??= {}).cls = cls;
}

// ── Word editor ──

function CellEditor({ board, index }: { board: string; index: number }) {
  const app = useApp();
  const back = useBack();
  const { profile, t } = app;
  const [spanError, setSpanError] = useState(false);
  const b = profile.boards[board];
  const cell = b?.cells[index];
  if (!b || !cell) return null;
  const isCore = b.kind === 'core';

  const replace = () =>
    app.setOverlay({
      kind: 'picker',
      back: { kind: 'editor', board, index },
      onPick: (conceptId) => {
        app.update((d) => {
          const c = d.boards[board].cells[index];
          if (!c) return;
          c.concept = conceptId;
          // The picture chosen for the former word does not go with the new one.
          delete c.pic;
        });
        app.setOverlay({ kind: 'editor', board, index });
      },
    });
  const remove = () => {
    app.update((d) => removeCells(d, board, [index]));
    app.setOverlay(null);
  };
  const setCell = (fn: (c: NonNullable<typeof cell>) => void) =>
    app.update((d) => {
      const c = d.boards[board].cells[index];
      if (c) fn(c);
    });
  const span = cell.span ?? [1, 1];
  const spans: { value: string; label: string; span: [number, number] }[] = [
    { value: '1x1', label: '1 × 1', span: [1, 1] },
    { value: '2x1', label: '2 × 1', span: [2, 1] },
    { value: '1x2', label: '1 × 2', span: [1, 2] },
    { value: '2x2', label: '2 × 2', span: [2, 2] },
  ];
  const STRENGTHS: { value: string; label: string; v?: number }[] = [
    { value: 'pale', label: t.pale, v: 0.1 },
    { value: 'soft', label: t.soft },
    { value: 'medium', label: t.medium, v: 0.45 },
    { value: 'strong', label: t.strong, v: 0.72 },
    { value: 'full', label: t.full, v: 1 },
  ];
  const strength = STRENGTHS.find((x) => x.v === cell.intensity)?.value ?? 'soft';

  return (
    <Panel title={t.editWord} onClose={() => app.setOverlay(null)} onBack={back} tone="edit">
      <CardPicture board={board} index={index} />
      <ConceptEditorBody conceptId={cell.concept} />

      <Section title={t.card}>
        <Text style={s.label}>{t.cardSize}</Text>
        <Segmented
          value={String(cell.size ?? 1)}
          onChange={(v) => setCell((c) => (v === '1' ? delete c.size : (c.size = Number(v))))}
          options={[
            { value: '0.6', label: '60 %' },
            { value: '0.8', label: '80 %' },
            { value: '1', label: '100 %' },
          ]}
        />
        <Text style={s.label}>{t.cardSpan}</Text>
        <Segmented
          value={`${span[0]}x${span[1]}`}
          onChange={(v) => {
            const next = spans.find((x) => x.value === v)!.span;
            const test = structuredClone(b);
            delete test.cells[index]!.span;
            if (!canSpan(test, index, next)) return setSpanError(true);
            setSpanError(false);
            setCell((c) => (next[0] === 1 && next[1] === 1 ? delete c.span : (c.span = next)));
          }}
          options={spans.map(({ value, label }) => ({ value, label }))}
        />
        {spanError && <Text style={[s.note, { color: C.help }]}>{t.spanBlocked}</Text>}
        <Text style={s.label}>{t.colorStrength}</Text>
        <Segmented
          value={strength}
          onChange={(v) => {
            const x = STRENGTHS.find((o) => o.value === v)!;
            setCell((c) => (x.v === undefined ? delete c.intensity : (c.intensity = x.v)));
          }}
          options={STRENGTHS.map(({ value, label }) => ({ value, label }))}
        />
      </Section>

      {isCore && !cell.folder && (
        <Section title={t.level}>
          <Segmented
            value={cell.level ?? 1}
            onChange={(v) => setCell((c) => void (c.level = v as 1 | 2 | 3))}
            options={[1, 2, 3].map((n) => ({ value: n, label: `${t.levelN} ${n}` }))}
          />
          <Text style={s.note}>{t.levelHelp}</Text>
        </Section>
      )}
      {isCore && <Text style={[s.note, s.lockNote]}>{t.moveWarning}</Text>}
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        <Btn
          icon="target"
          label={t.moveCell}
          onPress={() => {
            app.setMoveSource({ board, index });
            app.setOverlay(null);
          }}
          style={{ flexGrow: 1 }}
        />
        {!cell.folder && <Btn icon="pencil" label={t.replaceWord} onPress={replace} style={{ flexGrow: 1 }} />}
        {!cell.folder && <Btn kind="danger" icon="trash" label={t.removeFromBoard} onPress={remove} style={{ flexGrow: 1 }} />}
      </View>
      <Btn kind="primary" icon="check" label={t.close} onPress={() => app.setOverlay(null)} />
    </Panel>
  );
}

/** Double-tap menu → "Replace the picture" / "Record the pronunciation": just that part. */
function PartEditor({ board, index, only }: { board: string; index: number; only: 'image' | 'voice' }) {
  const app = useApp();
  const back = useBack();
  const cell = app.profile.boards[board]?.cells[index];
  if (!cell) return null;
  const e = editStrings(app.profile.settings.uiLang);
  return (
    <Panel title={only === 'image' ? e.replaceImage : e.recordVoice} onClose={() => app.setOverlay(null)} onBack={back} tone="edit">
      {only === 'image' && <CardPicture board={board} index={index} />}
      <ConceptEditorBody conceptId={cell.concept} only={only} />
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        <Btn icon="pencil" label={e.edit} onPress={() => app.setOverlay({ kind: 'editor', board, index })} style={{ flexGrow: 1 }} />
        <Btn kind="primary" icon="check" label={app.t.close} onPress={() => app.setOverlay(null)} style={{ flexGrow: 1 }} />
      </View>
    </Panel>
  );
}

function ConceptEditorPanel({ concept }: { concept: string }) {
  const app = useApp();
  const back = useBack();
  return (
    <Panel title={app.t.editWord} onClose={() => app.setOverlay(null)} onBack={back} tone="edit">
      <ConceptEditorBody conceptId={concept} />
      <Btn kind="primary" icon="check" label={app.t.close} onPress={() => app.setOverlay(null)} />
    </Panel>
  );
}

function LabelField({ conceptId, lang }: { conceptId: string; lang: Lang }) {
  const app = useApp();
  const [value, setValue] = useState(() => label(app.profile, conceptId, lang));
  useEffect(() => {
    const id = setTimeout(() => {
      if (value !== label(app.profile, conceptId, lang)) app.update((d) => setLabel(d, conceptId, lang, value));
    }, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <Field
      label={langName(app.profile.settings, lang)}
      value={value}
      onChangeText={setValue}
      style={isRtl(lang) ? { textAlign: 'right', writingDirection: 'rtl' } : undefined}
    />
  );
}

function ConceptEditorBody({ conceptId, only }: { conceptId: string; only?: 'image' | 'voice' }) {
  const app = useApp();
  const { profile, t, lang } = app;
  const langs = availableLangs(profile.settings);
  const [audioChoice, setAudioLang] = useState<Lang>(lang);
  const audioLang = langs.includes(audioChoice) ? audioChoice : langs[0];
  const [emoji, setEmoji] = useState('');
  const [source, setSource] = useState<PictureSource>('pictos');
  const cls = wordClass(profile, conceptId);
  const credit = profile.overrides[conceptId]?.credit;
  const sym = symbolOf(profile, conceptId);
  const audio = profile.overrides[conceptId]?.audio?.[audioLang];

  const setSymbol = (symbol: Profile['overrides'][string]['symbol'], credit?: string) =>
    app.update((d) => {
      const o = (d.overrides[conceptId] ??= {});
      const old = o.symbol;
      // The old picture stays 30 days ("Undo", earlier versions): erased later if nothing uses it then.
      if (old?.kind === 'media' && (!symbol || symbol.kind !== 'media' || symbol.name !== old.name)) void eraseLater([old.name]);
      if (symbol) o.symbol = symbol;
      else delete o.symbol;
      if (credit) o.credit = credit;
      else delete o.credit;
    });

  const photo = async (source: 'library' | 'camera') => {
    const name = await pickPhoto(source);
    if (!name) return;
    setSymbol({ kind: 'media', name });
    countFeature('photo');
  };

  return (
    <>
      <View style={s.previewRow}>
        <View style={[s.preview, { backgroundColor: CLASS_COLORS[cls].bg, borderColor: CLASS_COLORS[cls].border }]}>
          <SymbolView symbol={sym} size={84} />
          <Text style={s.previewText}>{label(profile, conceptId, lang)}</Text>
        </View>
        {!only && (
          <View style={{ flex: 1, gap: 8 }}>
            {langs.map((l) => (
              <LabelField key={l} conceptId={conceptId} lang={l} />
            ))}
          </View>
        )}
      </View>

      {only !== 'voice' && (
        <Section title={t.symbol}>
          {credit ? (
            <Text style={s.note}>
              {t.webCredit} : {credit}
            </Text>
          ) : null}
          <PictureSources value={source} onChange={setSource} />
          {source === 'pictos' && (
            <>
              <Text style={s.label}>{t.pictoLibrary}</Text>
              <PictoSearch
                initialQuery={label(profile, conceptId, profile.settings.uiLang)}
                lang={profile.settings.uiLang}
                onPick={async (id) => {
                  // Kept as the library's key (the same picture on every device), never copied.
                  const ref = await pictoRef(id).catch(() => undefined);
                  if (!ref) return;
                  const before = symbolOf(profile, conceptId);
                  setSymbol(ref, await pictoCredit(id).catch(() => undefined));
                  const dalt = daltIndexNow();
                  const from = before.kind === 'picto' ? daltArtOfKey(before.key)?.id : undefined;
                  const to = ref.kind === 'picto' ? daltArtOfKey(ref.key)?.id : undefined;
                  if (dalt && from && to && profile.customConcepts[conceptId]) app.update((p) => relabel(dalt, p.customConcepts[conceptId], from, to));
                  // For the app's team (families who agreed): a picture was swapped (never which one).
                  countFeature('pictoSwap');
                }}
              />
            </>
          )}
          {source === 'photo' && <OwnLibrary onPick={photo} />}
          <View style={s.row}>
            <Btn small icon="undo" label={t.resetSymbol} onPress={() => setSymbol(undefined)} />
            <TextInput placeholderTextColor={C.placeholder} value={emoji} onChangeText={setEmoji} placeholder={t.emojiPlaceholder} style={[s.input, { width: 110 }]} maxLength={8} />
            <Btn small label={t.emoji} disabled={!emoji.trim()} onPress={() => setSymbol({ kind: 'emoji', value: emoji.trim() })} />
          </View>
        </Section>
      )}

      {!only && <AppLinkEditor conceptId={conceptId} />}

      {!only && (
        <Section title={t.displayMode}>
          <Segmented
            value={display(profile, conceptId)}
            onChange={(v: CellDisplay) => app.update((d) => void ((d.overrides[conceptId] ??= {}).display = v))}
            options={[
              { value: 'both', label: t.displayBoth },
              { value: 'image', label: t.displayImage },
              { value: 'text', label: t.displayText },
            ]}
          />
        </Section>
      )}

      {only !== 'image' && (
        <Section title={`${t.voice} — ${langName(profile.settings, audioLang)}`}>
          {/* One recording per language; a tick shows the languages that already have one. */}
          <Segmented
            value={audioLang}
            onChange={setAudioLang}
            options={langs.map((l) => ({ value: l, label: `${profile.overrides[conceptId]?.audio?.[l] ? '✓ ' : ''}${langName(profile.settings, l)}` }))}
          />
          <Text style={s.note}>{t.recordNote}</Text>
          <Recorder
            key={audioLang}
            media={audio}
            onChange={(name) =>
              app.update((d) => {
                const o = (d.overrides[conceptId] ??= {});
                o.audio = { ...(o.audio ?? {}) };
                if (name) o.audio[audioLang] = name;
                else delete o.audio[audioLang];
              })
            }
          />
        </Section>
      )}

      {!only && (
        <Section title={t.category}>
          <View style={s.wrapRow}>
            {CLASS_ORDER.filter((c) => c !== 'folder').map((c) => (
              <Pressable
                key={c}
                onPress={() => app.update((d) => setClass(d, conceptId, c))}
                accessibilityRole="radio"
                {...checked(cls === c)}
                style={[s.classChip, { backgroundColor: CLASS_COLORS[c].bg, borderColor: CLASS_COLORS[c].border }, cls === c && s.classActive]}
              >
                <Text style={s.classText}>{CLASS_NAMES[c][profile.settings.uiLang]}</Text>
              </Pressable>
            ))}
          </View>
        </Section>
      )}
    </>
  );
}

/** Which device voice each language uses now, with a button to hear it. */
function VoicesUsed({ st }: { st: Profile['settings'] }) {
  const { t } = useApp();
  const [plan, setPlan] = useState<Record<Lang, VoiceChoice> | null>(null);
  const key = JSON.stringify([st.voiceKind, st.voiceAge, st.gender, st.arabic, st.arabicVoice]);
  useEffect(() => {
    let alive = true;
    prepareVoices(st).then((p) => alive && setPlan(p));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{t.voiceUsed}</Text>
      {availableLangs(st).map((l) => {
        const c = plan?.[l];
        return (
          <View key={l} style={s.row}>
            {/* Separate lines: an Arabic language name must not turn the French line right-to-left. */}
            <View style={{ flex: 1 }}>
              <Text style={s.classText}>{langName(st, l)}</Text>
              <Text style={s.note}>
                {c?.name ?? t.voiceDefaultUsed}
                {c && !c.exact ? ` — ${t.voiceApprox}` : ''}
              </Text>
            </View>
            <Btn small icon="volume" label={t.play} onPress={() => speakText(t.voiceSample[l], l, st)} />
          </View>
        );
      })}
    </View>
  );
}

export type PictureSource = 'pictos' | 'photo';

/** Where a word's picture comes from: the app's library of pictograms, or the person's own pictures. */
export function PictureSources({ value, onChange }: { value: PictureSource; onChange: (v: PictureSource) => void }) {
  const { t } = useApp();
  // For the app's team (families who agreed): the way to a photo ("Your library") was on screen.
  useSeen('photo');
  return (
    <Segmented
      value={value}
      onChange={onChange}
      options={[
        { value: 'pictos', label: t.srcPictos },
        { value: 'photo', label: t.srcPhoto },
      ]}
    />
  );
}

/** Turns a word into an app link (YouTube, WhatsApp…), with the words that open it from a sentence. */
function AppLinkEditor({ conceptId }: { conceptId: string }) {
  const app = useApp();
  const { profile, t } = app;
  const link = appLinkOf(profile, conceptId);
  const [url, setUrl] = useState(link?.url ?? '');
  const [triggers, setTriggers] = useState((link?.triggers ?? []).join(', '));

  const save = (next: AppLink | false) =>
    app.update((d) => {
      const o = (d.overrides[conceptId] ??= {});
      if (next === false && !getConcept(d, conceptId)?.app) delete o.app;
      else o.app = next;
    });

  // Typing is saved after a short pause.
  useEffect(() => {
    if (!link) return;
    const next: AppLink = { url: url.trim(), triggers: triggers.split(',').map((x) => x.trim()).filter(Boolean) };
    if (next.url === link.url && next.triggers.join('|') === link.triggers.join('|')) return;
    const id = setTimeout(() => save(next), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, triggers]);

  const turnOn = (on: boolean) => {
    if (!on) return save(false);
    const next = getConcept(profile, conceptId)?.app ?? { url: '', triggers: [label(profile, conceptId, 'fr')] };
    setUrl(next.url);
    setTriggers(next.triggers.join(', '));
    save(next);
  };

  const draft = { url, triggers: [] };
  const whatsapp = /wa\.me|whatsapp/i.test(url) || /whatsapp/i.test(label(profile, conceptId, 'en'));
  return (
    <Section title={t.appSection}>
      <Toggle label={t.appToggle} value={!!link} onChange={turnOn} />
      {link && (
        <>
          <View style={s.wrapRow}>
            {APP_PRESETS.map((p) => (
              <Btn key={p.name} small label={p.name} onPress={() => setUrl(p.url)} />
            ))}
          </View>
          <Field
            label={t.appUrl}
            value={url}
            onChangeText={setUrl}
            placeholder="https://…"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          {whatsapp && <Text style={s.note}>{t.appWhatsappHint}</Text>}
          {isIncomplete(draft) && <Text style={s.warnBox}>{t.appEmptyWarning}</Text>}
          <Field label={t.appTriggers} value={triggers} onChangeText={setTriggers} autoCapitalize="none" />
          {/* Trying the link opens the other app; the person comes back to this word. */}
          <Btn small icon="external" label={t.appTest} disabled={isIncomplete(draft)} onPress={() => void outside(() => openAppUrl(url))} />
        </>
      )}
    </Section>
  );
}

/** Thumbnail of a picture already saved for a word being created. */
export function MediaThumb({ name, size }: { name: string; size: number }) {
  const uri = useMediaUri(name);
  return uri ? (
    <Image source={{ uri }} style={{ width: size, height: size, borderRadius: 8 }} resizeMode="cover" />
  ) : (
    <View style={{ width: size, height: size, borderRadius: 8, backgroundColor: '#E4E7EC' }} />
  );
}

// ── Word picker (and new word creation) ──

function PickerPanel({ title, onPick }: { title?: string; onPick: (id: string) => void }) {
  const app = useApp();
  const cameFrom = useBack();
  const { profile, lang, t } = app;
  // Choosing a word is open to the child (the picture of the timer). Making a new one (camera,
  // photos, recording) is the adults': outside caregiver mode the code is asked first, and the
  // picker opens again on the new word.
  const here = app.overlay?.kind === 'picker' ? app.overlay : null;
  const adult = app.editMode || app.freeEdit || !!here?.adult;
  const [creating, setCreating] = useState(adult && !!here?.create);
  const startCreating = () => {
    if (adult || !here) return setCreating(true);
    app.setOverlay({ kind: 'pin', then: { ...here, adult: true, create: true }, back: here });
  };
  const [draft, setDraft] = useState<{ fr: string; en: string; ar: string; emoji: string; cls: WordClass }>({
    fr: '',
    en: '',
    ar: '',
    emoji: '⭐',
    cls: 'noun',
    // Written in the search already ("Add to the board"): in the board's language.
    ...(here?.word ? { [lang]: here.word } : {}),
  });

  const ids = useMemo(() => {
    // Words only: a folder's name is not a word to put on a card or in a sequence.
    return allConceptIds(profile)
      .filter((id) => getConcept(profile, id)?.cls !== 'folder')
      .sort((a, b) => label(profile, a, lang).localeCompare(label(profile, b, lang)));
  }, [profile, lang]);

  // Pictogram picked automatically from the offline library as the name is typed.
  const [picto, setPicto] = useState<number | undefined>();
  const [pictoTouched, setPictoTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  // …or a picture of the person's own ("Your library") chosen instead.
  const [source, setSource] = useState<PictureSource>('pictos');
  const [ownPicture, setOwnPicture] = useState<{ name: string; credit?: string } | null>(null);
  const chooseOwn = (name: string, credit?: string) => {
    if (ownPicture) deleteMedia(ownPicture.name);
    setOwnPicture({ name, credit });
  };
  const pictoQuery = draft.fr || draft.en || draft.ar;
  // A recording of the word, in the board's language, is offered but never required (gap review Q48).
  const [recording, setRecording] = useState<string | undefined>();
  const kept = useRef(false);
  const recordingRef = useRef(recording);
  recordingRef.current = recording;
  // A recording made for a word that was not added in the end is not left on the device.
  useEffect(
    () => () => {
      if (recordingRef.current && !kept.current) deleteMedia(recordingRef.current);
    },
    [],
  );

  const create = async () => {
    const id = `c_${Date.now().toString(36)}`;
    const name = draft.fr || draft.en || draft.ar;
    if (!name) return;
    setBusy(true);
    const symbol: SymbolRef | undefined = ownPicture
      ? { kind: 'media', name: ownPicture.name }
      : picto !== undefined
        ? await pictoRef(picto).catch(() => undefined)
        : undefined;
    // A Dālt word brings its own words in the languages left empty (a word, never a sentence), the
    // Lebanese one apart from the Standard Arabic one.
    const dalt = daltIndexNow();
    const art = symbol?.kind === 'picto' ? daltArtOfKey(symbol.key) : undefined;
    const words = dalt && art ? daltLabels(dalt, art.id, name) : undefined;
    const credit = ownPicture?.name ? ownPicture.credit : picto !== undefined ? await pictoCredit(picto).catch(() => undefined) : undefined;
    app.update((d) => {
      d.customConcepts[id] = {
        id,
        cls: draft.cls,
        labels: { fr: draft.fr || words?.labels.fr || name, en: draft.en || words?.labels.en || name, ar: draft.ar || words?.labels.ar || name },
        ...(!draft.ar && words?.lb ? { lb: words.lb } : {}),
        emoji: draft.emoji || '⭐',
        custom: true,
      };
      if (symbol) d.overrides[id] = { symbol, ...(credit ? { credit } : {}) };
      if (recording) (d.overrides[id] ??= {}).audio = { [lang]: recording };
    });
    kept.current = true;
    setBusy(false);
    onPick(id);
  };

  return (
    <Panel
      title={creating ? t.createWord : title ?? t.chooseWord}
      onClose={() => app.setOverlay(null)}
      // Back: out of "create a new word" first, then to the panel this one was opened from.
      onBack={creating ? () => setCreating(false) : cameFrom}
      tone="edit"
    >
      {!creating ? (
        <>
          <Btn icon="plus" label={t.createWord} onPress={startCreating} />
          {/* An empty card of the main board, in caregiver mode: it can become a folder instead. */}
          {adult && here?.folderAt && (
            <Btn icon="grid" label={t.createFolder} onPress={() => app.setOverlay({ kind: 'newFolder', ...here.folderAt!, back: here })} />
          )}
        </>
      ) : (
        <View style={s.createBox}>
          {/* The new word can be said instead of typed (in the language of the board). */}
          <VoiceButton compact lang={lang} label={t.sayWord} onPartial={(said) => setDraft((d) => ({ ...d, [lang]: said }))} onFinal={(said) => setDraft((d) => ({ ...d, [lang]: said }))} />
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Field label="Français" value={draft.fr} onChangeText={(fr) => setDraft({ ...draft, fr })} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="English" value={draft.en} onChangeText={(en) => setDraft({ ...draft, en })} />
            </View>
          </View>
          <View style={s.row}>
            {availableLangs(profile.settings).includes('ar') && (
              <View style={{ flex: 1 }}>
                <Field
                  label={langName(profile.settings, 'ar')}
                  value={draft.ar}
                  onChangeText={(ar) => setDraft({ ...draft, ar })}
                  style={{ textAlign: 'right' }}
                />
              </View>
            )}
            <View style={{ width: 110 }}>
              <Field label={t.emoji} value={draft.emoji} onChangeText={(emoji) => setDraft({ ...draft, emoji })} maxLength={8} />
            </View>
          </View>
          <View style={s.wrapRow}>
            {CLASS_ORDER.filter((c) => c !== 'folder').map((c) => (
              <Pressable
                key={c}
                onPress={() => setDraft({ ...draft, cls: c })}
                accessibilityRole="radio"
                {...checked(draft.cls === c)}
                style={[s.classChip, { backgroundColor: CLASS_COLORS[c].bg, borderColor: CLASS_COLORS[c].border }, draft.cls === c && s.classActive]}
              >
                <Text style={s.classText}>{CLASS_NAMES[c][profile.settings.uiLang]}</Text>
              </Pressable>
            ))}
          </View>
          <PictureSources value={source} onChange={setSource} />
          {ownPicture && (
            <View style={s.row}>
              <MediaThumb name={ownPicture.name} size={64} />
              <Text style={[s.note, { flex: 1 }]}>
                {t.pictureChosen}
                {ownPicture.credit ? ` — ${ownPicture.credit}` : ''}
              </Text>
              <Btn
                small
                icon="x"
                accessibilityLabel={t.remove}
                onPress={() => {
                  deleteMedia(ownPicture.name);
                  setOwnPicture(null);
                }}
              />
            </View>
          )}
          {source === 'photo' && (
            <OwnLibrary
              onPick={async (from) => {
                const n = await pickPhoto(from);
                if (n) chooseOwn(n);
              }}
            />
          )}
          {source === 'pictos' && !ownPicture && pictoQuery ? (
            <View style={{ gap: 6 }}>
              <Text style={s.note}>{t.suggestedPicto}</Text>
              <PictoSearch
                query={pictoQuery}
                showInput={false}
                max={12}
                lang={draft.fr ? 'fr' : draft.en ? 'en' : 'ar'}
                selectedId={picto}
                onResults={(ids) => {
                  if (!pictoTouched) setPicto(ids[0]);
                }}
                onPick={(id) => {
                  setPictoTouched(true);
                  setPicto(id);
                }}
                // A spelling mistake: the word is written as the library spells it, if the person wants.
                onGuess={(spelling) => setDraft((d) => (d.fr ? { ...d, fr: spelling } : d.en ? { ...d, en: spelling } : { ...d, ar: spelling }))}
              />
            </View>
          ) : null}
          <Section title={`${t.recordOwn} — ${langName(profile.settings, lang)}`}>
            <Recorder media={recording} onChange={setRecording} />
          </Section>
          <Btn
            kind="primary"
            icon="check"
            label={busy ? t.creating : t.save}
            disabled={busy || !(draft.fr || draft.en || draft.ar)}
            onPress={create}
          />
        </View>
      )}
      {/* While a new word is being made, only that is on screen ("Back" returns to the list). */}
      {!creating && (
        <>
          {/* No search on this page (owner's request, 1 December 2026): every word, in alphabetical order. */}
          <View style={s.pickGrid}>
            {ids.map((id) => (
              <Pressable
                key={id}
                onPress={() => onPick(id)}
                style={({ pressed }) => [s.pickItem, pressed && { opacity: 0.6 }]}
                accessibilityRole="button"
                accessibilityLabel={label(profile, id, lang)}
              >
                <SymbolView symbol={symbolOf(profile, id)} size={44} />
                <Text style={s.pickText} numberOfLines={2}>
                  {label(profile, id, lang)}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Panel>
  );
}

// ── Schedule editor ──

function ScheduleEditor({ id }: { id: string }) {
  const app = useApp();
  const { profile, t, lang } = app;
  const [confirm, setConfirm] = useState(false);
  const sched = profile.schedules.find((x) => x.id === id);
  if (!sched) return null;
  const mutate = (fn: (s: Profile['schedules'][number]) => void) =>
    app.update((d) => {
      const target = d.schedules.find((x) => x.id === id);
      if (target) fn(target);
    });
  const tlaOptions = [undefined, ...profile.tlaOrder];
  const nextTla = (cur?: string) => tlaOptions[(tlaOptions.indexOf(cur) + 1) % tlaOptions.length];

  return (
    <Panel title={t.editSchedule} onClose={() => app.setOverlay(null)} tone="edit">
      <View style={s.row}>
        <Pressable
          onPress={() =>
            app.setOverlay({
              kind: 'picker',
              back: { kind: 'scheduleEditor', id },
              onPick: (c) => {
                mutate((x) => void (x.concept = c));
                app.setOverlay({ kind: 'scheduleEditor', id });
              },
            })
          }
          style={s.iconPick}
          accessibilityRole="button"
          accessibilityLabel={`${t.chooseWord} — ${label(profile, sched.concept, lang)}`}
        >
          <SymbolView symbol={symbolOf(profile, sched.concept)} size={48} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Field label={t.scheduleName} value={sched.title} placeholder={scheduleTitle({ ...sched, title: '' }, profile, lang)} onChangeText={(v) => mutate((x) => void (x.title = v))} />
        </View>
      </View>
      {sched.steps.map((st, i) => (
        <View key={st.id} style={s.stepRow}>
          <Text style={s.stepNum}>{i + 1}</Text>
          <SymbolView symbol={symbolOf(profile, st.concept, st.pic)} size={40} />
          <Text style={s.stepText} numberOfLines={1}>
            {label(profile, st.concept, lang)}
          </Text>
          <Btn small icon="arrowUp" accessibilityLabel={t.moveUp} disabled={i === 0} onPress={() => mutate((x) => void x.steps.splice(i - 1, 0, ...x.steps.splice(i, 1)))} />
          <Btn small icon="arrowDown" accessibilityLabel={t.moveDown} disabled={i === sched.steps.length - 1} onPress={() => mutate((x) => void x.steps.splice(i + 1, 0, ...x.steps.splice(i, 1)))} />
          <Btn
            small
            icon="grid"
            label={st.tla && profile.boards[st.tla] ? label(profile, profile.boards[st.tla].concept, lang) : t.none}
            accessibilityLabel={t.linkTla}
            onPress={() => mutate((x) => void (x.steps[i].tla = nextTla(st.tla)))}
          />
          <Btn small icon="minus" accessibilityLabel={t.minuteLess} onPress={() => mutate((x) => void (x.steps[i].timerMin = Math.max(0, (st.timerMin ?? 0) - 1) || undefined))} />
          <Text style={s.minutes}>
            {st.timerMin ?? 0} {t.minutes}
          </Text>
          <Btn small icon="plus" accessibilityLabel={t.minuteMore} onPress={() => mutate((x) => void (x.steps[i].timerMin = (st.timerMin ?? 0) + 1))} />
          <Btn small kind="danger" icon="trash" accessibilityLabel={t.remove} onPress={() => mutate((x) => void x.steps.splice(i, 1))} />
        </View>
      ))}
      <Btn
        icon="plus"
        label={t.addStep}
        onPress={() =>
          app.setOverlay({
            kind: 'picker',
            back: { kind: 'scheduleEditor', id },
            onPick: (c) => {
              mutate((x) => void x.steps.push({ id: `step_${Date.now().toString(36)}`, concept: c, done: false }));
              app.setOverlay({ kind: 'scheduleEditor', id });
            },
          })
        }
      />
      <View style={s.row}>
        <Btn
          kind="danger"
          icon="trash"
          label={confirm ? `${t.deleteSchedule} ?` : t.deleteSchedule}
          onPress={() => {
            if (!confirm) return setConfirm(true);
            app.update((d) => {
              d.schedules = d.schedules.filter((x) => x.id !== id);
              d.activeSchedule = d.schedules[0]?.id;
            });
            app.setOverlay(null);
          }}
          style={{ flex: 1 }}
        />
        <Btn kind="primary" icon="check" label={t.close} onPress={() => app.setOverlay(null)} style={{ flex: 1 }} />
      </View>
    </Panel>
  );
}

// ── Settings ──

/**
 * The settings being changed, before they are saved. Every switch of the "Board" page writes
 * here; "Save" writes what was changed into the child's profile, "Cancel changes" throws it away.
 * (Three things do not wait for Save, because they are not the child's settings: the language
 * of the menus and "Reset".)
 *
 * What is kept is the list of what the person changed (src/lib/settingsPatch.ts), shown on top of
 * the profile as it is now: "Save" never puts back an older value of something the person did not
 * touch. The list also waits in `app.settingsStash`: closed without a choice (caregiver mode
 * turned itself off, Help was pressed, "Deleted words" was opened), the changes are found again
 * the next time the settings open.
 */
export interface SettingsDraft {
  st: Profile['settings'];
  help: Profile['help'];
  /** The caregiver code as typed (kept apart: saved only when it is a valid new code). */
  pin: string;
  pinOk: boolean;
  setPin: (v: string) => void;
  set: (fn: (s: Profile['settings']) => void) => void;
  setHelp: (fn: (h: Profile['help']) => void) => void;
  dirty: boolean;
  save: () => void;
  cancel: () => void;
}

export function useSettingsDraft(): SettingsDraft {
  const app = useApp();
  const { profile, settingsStash } = app;
  const [patch, setPatch] = useState<SettingsStash>(() => settingsStash.current ?? { settings: {}, help: {} });
  const latest = useRef(profile);
  latest.current = profile;
  const st = useMemo(() => withPatch(profile.settings, patch.settings), [profile.settings, patch.settings]);
  const help = useMemo(() => withPatch(profile.help, patch.help), [profile.help, patch.help]);
  const changed = !isEmptyPatch(profile.settings, patch.settings) || !isEmptyPatch(profile.help, patch.help);
  // What waits is kept for the next opening of the settings (nothing once saved or cancelled).
  useEffect(() => {
    settingsStash.current = changed ? patch : null;
  }, [settingsStash, patch, changed]);
  // On a professional's board the code shown and changed here is her own, not the family's.
  // A code that was never chosen is shown as an empty field, never as a default.
  const own = app.ownCode;
  const code = codeOf(own, profile.settings.pin);
  const savedPin = code.unset ? '' : code.pin;
  const [pin, setPin] = useState(savedPin);
  const pinOk = pin === savedPin || (/^\d{4}$/.test(pin) && !pinTooEasy(pin));
  const pinChanged = pinOk && pin !== savedPin;
  const dirty = changed || pinChanged;
  // Listening to a voice in Settings prepares it for the whole app: when the settings close,
  // the app goes back to the voice that is really saved.
  const saved = useRef(profile.settings);
  saved.current = profile.settings;
  useEffect(() => () => void prepareVoices(saved.current), []);
  // The code changed elsewhere (another device, "Reset") while none was being typed here: follow it.
  const before = useRef(savedPin);
  useEffect(() => {
    if (pin === before.current) setPin(savedPin);
    before.current = savedPin;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedPin]);
  return {
    st,
    help,
    pin,
    pinOk,
    setPin,
    set: (fn) => setPatch((p) => ({ ...p, settings: nextPatch(latest.current.settings, p.settings, fn) })),
    setHelp: (fn) => setPatch((p) => ({ ...p, help: nextPatch(latest.current.help, p.help, fn) })),
    dirty,
    save: () => {
      if (own && pinChanged) own.save(pin);
      app.update((d) => {
        // Only what the person changed; the family's code is never touched from a professional's board.
        applyPatch(d.settings, patch.settings);
        applyPatch(d.help, patch.help);
        if (!own && pinChanged) d.settings.pin = pin;
      });
      // Emptied at once, not by the effect above: "Save" or "Leave without saving" often closes the
      // panel in the same instant, and what was saved or thrown away must not come back.
      settingsStash.current = null;
      setPatch({ settings: {}, help: {} });
    },
    cancel: () => {
      settingsStash.current = null;
      setPatch({ settings: {}, help: {} });
      setPin(savedPin);
    },
  };
}

/** The child's AAC settings (first page of Settings; the others are Team and Account). */
// ── Searching the settings ──

/**
 * The words typed in the settings' search bar (already simplified), and how many parts of the page
 * matched them. Empty: the whole page is shown.
 */
export const SettingsSearch = createContext<{ q: string; hits: { current: number } }>({ q: '', hits: { current: 0 } });

/**
 * The names of the settings in a piece of the page: the labels of its switches, fields and
 * choices. Explanations are left out on purpose (a note that mentions "voice" in passing would
 * bring up the wrong part).
 */
function wordsIn(node: React.ReactNode, out: string[] = []): string[] {
  React.Children.forEach(node, (child) => {
    if (React.isValidElement(child)) {
      const props = child.props as Record<string, unknown>;
      for (const k of ['label', 'title']) if (typeof props[k] === 'string') out.push(props[k] as string);
      // a small heading inside the part (<Text style={s.label}>)
      if (props.style === s.label && typeof props.children === 'string') out.push(props.children);
      if (Array.isArray(props.options)) for (const o of props.options as { label?: unknown }[]) if (typeof o?.label === 'string') out.push(o.label);
      wordsIn(props.children as React.ReactNode, out);
    }
  });
  return out;
}

/** Do all the words searched appear in these texts? (accents and capitals do not matter) */
export function matchesSearch(q: string, texts: string[]): boolean {
  const hay = normalize(texts.join(' '));
  return q.split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

/**
 * A group of the settings page: a line with its name, opened by a touch. While searching, only
 * the groups that hold what is searched are shown, already open.
 */
function Group({ title, icon, children }: { title: string; icon: IconName; children: React.ReactNode }) {
  const search = useContext(SettingsSearch);
  const rtl = useNavRtl();
  const [open, setOpen] = useState(false);
  if (search.q) {
    if (!matchesSearch(search.q, [title, ...wordsIn(children)])) return null;
    search.hits.current += 1;
  }
  const shown = open || !!search.q;
  return (
    <View style={[s.group, shown && s.groupOpen]}>
      <Pressable
        onPress={() => setOpen(!shown)}
        style={({ pressed }) => [s.groupHead, rtl && { flexDirection: 'row-reverse' }, pressed && { opacity: 0.7 }]}
        accessibilityRole="button"
        accessibilityLabel={title}
        {...expanded(shown)}
      >
        <Icon name={icon} size={22} color={shown ? C.accent : C.text} />
        <Text style={[s.groupTitle, shown && { color: C.accent }, rtl && { textAlign: 'right' }]}>{title}</Text>
        <Icon name={shown ? 'chevronDown' : rtl ? 'chevronLeft' : 'chevronRight'} size={20} color={C.textMuted} />
      </Pressable>
      {shown && <View style={s.groupBody}>{children}</View>}
    </View>
  );
}

/** Shown under the page when the search found nothing in it. */
function NothingFound({ text }: { text: string }) {
  const search = useContext(SettingsSearch);
  return search.q && search.hits.current === 0 ? <Text style={s.note}>{text}</Text> : null;
}

export function BoardSettingsBody({ draft }: { draft: SettingsDraft }) {
  const app = useApp();
  const { profile, t } = app;
  const sess = useSession();
  const board = useBoard();
  const proBoard = useProBoard();
  const o = onboardingStrings(profile.settings.uiLang);
  const ax = accessStrings(profile.settings.uiLang);
  const { st, set, pin, setPin } = draft;
  const scan = scanOf(st);
  const setScan = (fn: (x: NonNullable<Profile['settings']['scan']>) => void) =>
    set((x) => {
      const next = scanOf(x);
      fn(next);
      x.scan = next;
    });
  const searching = !!useContext(SettingsSearch).q;
  const langs = availableLangs(st);
  const childLangs = st.langs?.length ? st.langs : [st.lang];
  // As at set-up: Arabic not among the child's languages means no Arabic in the app, so "Which
  // Arabic?" only shows once Arabic is ticked. Ticked again before saving, it gets its dialect back.
  const lastDialect = useRef<ArabicDialect>('lb');
  if (st.arabic && st.arabic !== 'none') lastDialect.current = st.arabic;
  const toggleLang = (l: Lang, on: boolean) =>
    set((x) => {
      const cur = x.langs?.length ? x.langs : [x.lang];
      const next = on ? cur.filter((y) => y !== l) : [...cur, l];
      if (!next.length) return;
      x.langs = next;
      if (!next.includes(x.lang)) x.lang = next[0];
      if (l === 'ar') x.arabic = on ? 'none' : lastDialect.current;
    });
  const setArabic = (v: ArabicDialect) => set((x) => void (x.arabic = v));
  const voiceLabel: Record<VoiceOption, string> = { woman: t.voiceWoman, man: t.voiceMan, girl: t.voiceGirl, boy: t.voiceBoy };
  const [confirmReset, setConfirmReset] = useState(false);
  const resetProof = useProof('resetBoard');
  const bx = backupStrings(profile.settings.uiLang);

  return (
    <>
      {/* Ten short groups, closed at first: one thing in one place (the lock and the guide are on the bar). */}
      <Group title={t.gLanguages} icon="globe">
        <Text style={s.label}>{t.sChildLangs}</Text>
        <View style={s.wrapRow}>
          {availableLangs({ arabic: 'lb' }).map((l) => {
            const on = childLangs.includes(l);
            return (
              <Btn
                key={l}
                small
                kind={on ? 'primary' : 'secondary'}
                icon={on ? 'check' : undefined}
                selected={on}
                label={l === 'ar' ? o.langArabic : langName(st, l)}
                onPress={() => toggleLang(l, on)}
              />
            );
          })}
        </View>
        {/* Among the child's languages only: one language ticked, nothing to choose. */}
        {childLangs.length > 1 && (
          <>
            <Text style={s.label}>{t.sCommLang}</Text>
            <Segmented value={st.lang} onChange={(v: Lang) => set((x) => void (x.lang = v))} options={langs.filter((l) => childLangs.includes(l)).map((l) => ({ value: l, label: langName(st, l) }))} />
          </>
        )}
        {childLangs.includes('ar') && (
          <>
            <Text style={s.label}>{t.sArabic}</Text>
            <View style={s.wrapRow} accessibilityRole="radiogroup">
              {DIALECT_ORDER.map((d) => {
                const on = (st.arabic && st.arabic !== 'none' ? st.arabic : 'lb') === d;
                return (
                  <Btn
                    key={d}
                    small
                    kind={on ? 'primary' : 'secondary'}
                    icon={on ? 'check' : undefined}
                    selected={on}
                    label={dialectName(d, st.uiLang)}
                    onPress={() => setArabic(d)}
                  />
                );
              })}
            </View>
            {/* The voice of the Arabic words: a woman or a man; the girl and the boy in Lebanese only. */}
            <Text style={s.label}>{t.sArabicVoice}</Text>
            <Segmented
              value={voiceIn(st, 'ar')}
              onChange={(v: VoiceOption) => set((x) => void (x.arabicVoice = v))}
              options={arabicVoices(st.arabic).map((v) => ({ value: v, label: voiceLabel[v] }))}
            />
          </>
        )}
        <Text style={s.label}>{t.sInterface}</Text>
        <Segmented
          value={st.uiLang}
          onChange={(v: UiLang) => app.setUiLang(v)}
          options={(['fr', 'en', 'ar'] as UiLang[]).map((l) => ({ value: l, label: UI_LANG_NAMES[l] }))}
        />
      </Group>

      <Group title={t.gWords} icon="image">
        <Text style={s.label}>{t.sLevel}</Text>
        <Segmented
          value={st.revealLevel}
          onChange={(v) => set((x) => void (x.revealLevel = v as 1 | 2 | 3))}
          options={[1, 2, 3].map((n) => ({ value: n, label: `${t.levelN} ${n}` }))}
        />
        {st.revealLevel < 3 && (
          <>
            <Text style={s.label}>{t.sWordPlaces}</Text>
            <Segmented
              value={st.wordPlaces ?? 'compact'}
              onChange={(v) => set((x) => void (x.wordPlaces = v))}
              options={[
                { value: 'compact', label: t.sWordPlacesCompact },
                { value: 'final', label: t.sWordPlacesFinal },
              ]}
            />
            <Text style={s.note}>{(st.wordPlaces ?? 'compact') === 'compact' ? t.sWordPlacesCompactNote : t.sWordPlacesFinalNote}</Text>
          </>
        )}
        <Text style={s.label}>{t.sSymbols}</Text>
        <Segmented
          value={st.symbolSet}
          onChange={(v) => set((x) => void (x.symbolSet = v))}
          options={[
            { value: 'pictos', label: t.sSymbolsPictos },
            { value: 'emoji', label: 'Emoji' },
          ]}
        />
        {st.symbolSet !== 'emoji' && (
          <View style={s.wrapRow}>
            <Btn
              small
              icon="image"
              label={replaceable(profile).length ? daltStrings(st.uiLang).switchOpen : daltStrings(st.uiLang).switchOpenDone}
              onPress={() => app.setOverlay({ kind: 'daltSwitch', back: { kind: 'settings' } })}
            />
          </View>
        )}
        <Toggle label={t.sShowLabels} value={st.showLabels} onChange={(v) => set((x) => void (x.showLabels = v))} />
        <Text style={s.label}>{o.pictoSize}</Text>
        <Segmented
          value={st.pictoSize ?? 'normal'}
          onChange={(v: Profile['settings']['pictoSize']) => set((x) => void (x.pictoSize = v))}
          options={[
            { value: 'normal', label: o.pictoNormal },
            { value: 'large', label: o.pictoLarge },
          ]}
        />
        {binItems(app.profile).length > 0 && (
          <Btn
            small
            icon="undo"
            label={backupStrings(app.profile.settings.uiLang ?? 'fr').wordBinOpen(binItems(app.profile).length)}
            onPress={() => app.setOverlay({ kind: 'wordBin', back: { kind: 'settings' } })}
          />
        )}
      </Group>

      <Group title={daltStrings(st.uiLang).group} icon="users">
        <Btn icon="users" label={daltStrings(st.uiLang).characters} onPress={() => app.setOverlay({ kind: 'characters', back: { kind: 'settings' } })} />
      </Group>

      <Group title={t.gDisplay} icon="eye">
        <Text style={s.label}>{o.visualTitle}</Text>
        <Segmented
          value={st.visual ?? 'standard'}
          onChange={(v: Profile['settings']['visual']) => set((x) => void (x.visual = v))}
          options={(['standard', 'large', 'contrast'] as const).map((v) => ({ value: v, label: o.visual[v] }))}
        />
        <Toggle
          label={o.reduceMotionToggle}
          value={!!st.reduceMotion}
          onChange={(v) =>
            set((x) => {
              x.reduceMotion = v;
              // Pictures that wiggle are an animation: turned off with the others.
              if (v) x.wiggle = false;
            })
          }
        />
        <Toggle
          label={t.sWiggle}
          value={!!st.wiggle}
          onChange={(v) =>
            set((x) => {
              x.wiggle = v;
              // "Fewer animations" would silently stop it: the last choice wins.
              if (v) x.reduceMotion = false;
            })
          }
        />
        {!!st.wiggle && <WiggleTry label={t.sWiggleTry} concept="want" />}
      </Group>

      <Group title={t.gTouch} icon="pointer">
        <Text style={s.label}>{o.accessTitle}</Text>
        <Segmented
          value={st.access ?? 'release'}
          onChange={(v: Profile['settings']['access']) => set((x) => void (x.access = v))}
          options={(['release', 'press', 'hold'] as const).map((v) => ({ value: v, label: o.access[v] }))}
        />
        <Text style={s.note}>{o.accessNotes[st.access ?? 'release']}</Text>
        {st.access === 'hold' && (
          <>
            <Text style={s.label}>{o.holdTime}</Text>
            <Segmented
              value={st.holdTime ?? 1}
              onChange={(v: number) => set((x) => void (x.holdTime = v))}
              options={[0.5, 1, 1.5, 2].map((v) => ({ value: v, label: `${v} s` }))}
            />
          </>
        )}
        <Text style={s.label}>{t.sRepeatDelay}</Text>
        <Segmented
          value={String(st.repeatDelay ?? 0)}
          onChange={(v) => set((x) => void (x.repeatDelay = Number(v)))}
          options={[
            { value: '0', label: t.repeatOff },
            ...[1, 2, 3, 5].map((n) => ({ value: String(n), label: `${n} s` })),
          ]}
        />
        {/* For a hand that shakes or slips: which touch counts, and a touch area reaching into the gaps. */}
        {(st.access ?? 'release') !== 'press' && (
          <>
            <Text style={s.label}>{ax.touchPoint}</Text>
            <Segmented
              value={st.touchPoint ?? 'lift'}
              onChange={(v: 'lift' | 'land') => set((x) => void (x.touchPoint = v))}
              options={(['lift', 'land'] as const).map((v) => ({ value: v, label: ax.touchPoints[v] }))}
            />
          </>
        )}
        <Toggle label={ax.bigTouch} value={!!st.bigTouch} onChange={(v) => set((x) => void (x.bigTouch = v))} />
        {/* Off for a child whose slow touches should simply count, as before. */}
        <Toggle label={ax.bigOnHold} value={st.bigOnHold !== false} onChange={(v) => set((x) => void (x.bigOnHold = v))} />
        {/* A mouse, a head pointer or an eye-gaze pointer: resting on a card chooses it. */}
        <Text style={s.label}>{ax.dwell}</Text>
        <Segmented
          value={String(st.dwell ?? 0)}
          onChange={(v) => set((x) => void (x.dwell = Number(v)))}
          options={[{ value: '0', label: ax.off }, ...DWELL_TIMES.map((n) => ({ value: String(n), label: `${n} s` }))]}
        />
        {/* Switch scanning: a highlight goes over the board, a switch chooses. */}
        <Text style={s.label}>{ax.scan}</Text>
        <Segmented
          value={scan.mode}
          onChange={(v: 'off' | 'auto' | 'step') => setScan((x) => void (x.mode = v))}
          options={(['off', 'auto', 'step'] as const).map((v) => ({ value: v, label: ax.scanModes[v] }))}
        />
        {scan.mode !== 'off' && (
          <View style={s.under}>
            <Text style={s.note}>{scan.mode === 'auto' ? ax.scanKeysAuto : ax.scanKeysStep}</Text>
            <Text style={s.label}>{ax.scanPattern}</Text>
            <Segmented
              value={scan.pattern}
              onChange={(v: 'rows' | 'cards') => setScan((x) => void (x.pattern = v))}
              options={(['rows', 'cards'] as const).map((v) => ({ value: v, label: ax.scanPatterns[v] }))}
            />
            {scan.mode === 'auto' && (
              <>
                <Text style={s.label}>{ax.scanSpeed}</Text>
                <Segmented
                  value={String(scan.speed)}
                  onChange={(v) => setScan((x) => void (x.speed = Number(v)))}
                  options={SCAN_SPEEDS.map((n) => ({ value: String(n), label: `${n} s` }))}
                />
                <Text style={s.label}>{ax.scanLoops}</Text>
                <Segmented
                  value={String(scan.loops)}
                  onChange={(v) => setScan((x) => void (x.loops = Number(v)))}
                  options={SCAN_LOOPS.map((n) => ({ value: String(n), label: String(n) }))}
                />
              </>
            )}
            <Toggle label={ax.scanSpeak} value={scan.speak} onChange={(v) => setScan((x) => void (x.speak = v))} />
            <Toggle
              label={ax.scanScreen}
              note={scan.mode === 'step' ? ax.scanScreenStep : undefined}
              value={scan.screen}
              onChange={(v) => setScan((x) => void (x.screen = v))}
            />
          </View>
        )}
      </Group>

      <Group title={t.gSentence} icon="pencil">
        <Toggle label={t.sSpeakOnTap} value={st.speakOnTap} onChange={(v) => set((x) => void (x.speakOnTap = v))} />
        <Toggle label={t.sAddToStrip} value={st.addToStrip} onChange={(v) => set((x) => void (x.addToStrip = v))} />
        <Toggle label={t.sGrammar} value={st.grammar} onChange={(v) => set((x) => void (x.grammar = v))} />
        {/* Only French and Arabic words change with the speaker's gender (English has no agreement). */}
        {[...childLangs, st.lang].some((l) => l === 'fr' || l === 'ar') && (
          <>
            <Text style={s.label}>{t.sGender}</Text>
            <Segmented
              value={st.gender}
              onChange={(v) => set((x) => void (x.gender = v))}
              options={[
                { value: 'm', label: t.masculine },
                { value: 'f', label: t.feminine },
              ]}
            />
          </>
        )}
        <Toggle label={t.sQuickZone} value={st.quickZone} onChange={(v) => set((x) => void (x.quickZone = v))} />
        <Toggle label={t.sAutoApps} value={st.autoOpenApps !== false} onChange={(v) => set((x) => void (x.autoOpenApps = v))} />
      </Group>

      <Group title={t.sVoice} icon="volume">
        <View style={s.row}>
          <Text style={[s.label, { flex: 1 }]}>
            {t.sRate} : {st.speechRate.toFixed(1)}×
          </Text>
          <Btn small icon="minus" accessibilityLabel={t.slower} onPress={() => set((x) => void (x.speechRate = Math.max(0.5, +(x.speechRate - 0.1).toFixed(1))))} />
          <Btn small icon="plus" accessibilityLabel={t.faster} onPress={() => set((x) => void (x.speechRate = Math.min(1.6, +(x.speechRate + 0.1).toFixed(1))))} />
        </View>
        {/* The voice of French and English (Arabic's is chosen beside the dialect, in Languages). */}
        {childLangs.some((l) => l !== 'ar') && (<>
        <Text style={s.label}>{t.sVoiceKind}</Text>
        <Segmented
          value={voiceOption(st)}
          onChange={(v: VoiceOption) =>
            // What older versions let people choose (height, a precise voice) is put back to plain.
            set((x) => {
              Object.assign(x, optionParts(v));
              x.voicePitch = 1;
              x.voices = {};
            })
          }
          options={[
            { value: 'woman', label: t.voiceWoman },
            { value: 'man', label: t.voiceMan },
            { value: 'girl', label: t.voiceGirl },
            { value: 'boy', label: t.voiceBoy },
          ]}
        />
        </>)}
        {((childLangs.some((l) => l !== 'ar') && st.voiceAge === 'child') || (childLangs.includes('ar') && ['girl', 'boy'].includes(voiceIn(st, 'ar')))) && <Text style={s.note}>{t.voiceKidsNote}</Text>}
        <VoicesUsed st={st} />
        <NoVoiceWarning langs={childLangs} uiLang={st.uiLang} />
      </Group>

      <Group title={t.sBar} icon="grid">
        <Toggle label={t.tla} value={st.bar.tla} onChange={(v) => set((x) => void (x.bar.tla = v))} />
        <Toggle label={t.schedule} value={st.bar.schedule} onChange={(v) => set((x) => void (x.bar.schedule = v))} />
        {/* What the Schedule screen also offers: shown under it, so "schedule" means one thing. */}
        {st.bar.schedule && (
          <View style={s.under}>
            <Toggle
              label={o.planWeek}
              value={!!st.plans?.week}
              onChange={(v) => set((x) => void (x.plans = { ...(x.plans ?? { week: false, month: false }), week: v }))}
            />
            <Toggle
              label={o.planMonth}
              value={!!st.plans?.month}
              onChange={(v) => set((x) => void (x.plans = { ...(x.plans ?? { week: false, month: false }), month: v }))}
            />
          </View>
        )}
        <Toggle label={t.timer} value={st.bar.timer} onChange={(v) => set((x) => void (x.bar.timer = v))} />
        <Toggle
          label={boardToolsStrings(st.uiLang).whiteboard}
          value={st.bar.whiteboard !== false}
          onChange={(v) => set((x) => void (x.bar.whiteboard = v))}
        />
        <Text style={s.label}>{folderStrings(st.uiLang).barPlace}</Text>
        <Segmented
          value={st.barPlace ?? 'left'}
          onChange={(v) => set((x) => (v === 'left' ? void delete x.barPlace : void (x.barPlace = v)))}
          options={(['left', 'right', 'top', 'bottom'] as const).map((value) => ({ value, label: folderStrings(st.uiLang).places[value] }))}
        />
      </Group>

      <Group title={t.sHelp} icon="help">
        {langs.map((l) => (
          <Field
            key={l}
            label={`${t.sHelpMessage} — ${langName(st, l)}`}
            value={draft.help.message[l]}
            onChangeText={(v) => draft.setHelp((h) => void (h.message[l] = v))}
            style={isRtl(l) ? { textAlign: 'right' } : undefined}
          />
        ))}
        <Field label={t.helpHowI} multiline value={draft.help.howICommunicate} onChangeText={(v) => draft.setHelp((h) => void (h.howICommunicate = v))} style={{ minHeight: 70 }} />
        <Field label={t.helpContact} value={draft.help.emergencyContact} onChangeText={(v) => draft.setHelp((h) => void (h.emergencyContact = v))} />
      </Group>

      <Group title={t.gCodeData} icon="shield">
        {/* The family's code is chosen by those who decide for the child (the server refuses it from
            anyone else); a professional changes her own code; without an account the board is one's own.
            On a child's board opened from a professional's workspace the family's code is never shown. */}
        {showsCodeField({ own: !!app.ownCode, proBoard: !!proBoard, family: !!board, manager: !!board?.manager }) && (
          <>
            <Field label={app.ownCode ? t.sPinOwn : t.sPin} value={pin} keyboardType="number-pad" maxLength={4} onChangeText={(v) => setPin(v.replace(/\D/g, ''))} />
            {!draft.pinOk && <Text style={s.note}>{pin.length === 4 ? t.pinTooEasy : t.sPinFour}</Text>}
          </>
        )}
        {app.ownCode && <Text style={s.note}>{t.sPinOwnNote}</Text>}
        {/* No AI switch: the AI is switched off (gap review Q47); a family's earlier "off" is still respected. */}
        <View style={s.wrapRow}>
          {/* With an account, the backup is on the Account page (Privacy): not twice. */}
          {!board && <BoardExportButton profile={profile} uiLang={profile.settings.uiLang} />}
          {!board && <ObzExportButton profile={profile} label={t.sExportObz} busy={t.sExportObzBusy} failed={t.sExportObzFailed} />}
          <Btn kind="danger" icon="trash" label={t.sReset} onPress={() => setConfirmReset(true)} />
        </View>
        {confirmReset && (
          <View style={{ gap: 8 }}>
            <Text style={s.note}>{bx.resetNote}</Text>
            <View style={s.wrapRow}>
              <Btn small label={t.cancel} onPress={() => setConfirmReset(false)} />
              <Btn
                small
                kind="danger"
                icon="trash"
                label={bx.resetGo}
                onPress={async () => {
                  // With an account the database asks the same proof as deleting (password or a code).
                  await resetProof.run(async () => {
                    if (sess?.account) await sess.api.checkFreshProof();
                    // The old board's photos and recordings stay 30 days (earlier versions, "Undo").
                    void eraseMediaOf(app.profile);
                    app.replaceProfile(resetKeeping(app.profile));
                    setConfirmReset(false);
                    app.setEditMode(false);
                  });
                }}
              />
            </View>
            {resetProof.gate}
          </View>
        )}
      </Group>

      <Group title={t.sAbout} icon="heart">
        <Text style={s.note}>{t.aboutText}</Text>
        {Object.keys(VOICE_INDEX).length > 0 && (
          <Text style={s.note}>
            {t.aboutVoices} {VOICE_PROVIDERS.join(', ')}.
          </Text>
        )}
        <PictoCredit lang={profile.settings.uiLang} />
      </Group>
      <NothingFound text={t.sSearchNone} />
    </>
  );
}

// ── Print / PDF ──

type PrintTarget = { kind: 'board'; id: string } | { kind: 'schedule'; id: string } | { kind: 'firstThen' } | { kind: 'cards' };

/** `cards`: words chosen with the multi-selection, printed as picture cards. */
function PrintPanel({ cards }: { cards?: string[] }) {
  const app = useApp();
  const back = useBack();
  const { profile, t, lang, view, path, tlaId } = app;
  const currentBoard = view === 'tla' && tlaId ? tlaId : path[path.length - 1];
  const [target, setTarget] = useState<PrintTarget>(
    cards?.length
      ? { kind: 'cards' }
      : view === 'schedule' && profile.activeSchedule
        ? { kind: 'schedule', id: profile.activeSchedule }
        : { kind: 'board', id: currentBoard },
  );
  const [o, setO] = useState<PrintOptions>({ paper: 'A4', landscape: true, blackWhite: false, labels: true, cutCards: false });
  const [html, setHtml] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      let doc = '';
      if (target.kind === 'cards' && cards?.length) {
        const cells = await Promise.all(cards.map((c) => conceptCell(profile, c, lang)));
        const cols = Math.max(1, Math.min(cells.length, o.landscape ? 4 : 3));
        doc = buildPrintHtml(editStrings(profile.settings.uiLang).cardsTitle, Math.ceil(cells.length / cols), cols, cells, o, lang);
      } else if (target.kind === 'board') {
        const b = profile.boards[target.id];
        if (b) doc = buildPrintHtml(label(profile, b.concept, lang), b.rows, b.cols, await boardCells(profile, b, lang), o, lang);
      } else if (target.kind === 'schedule') {
        const sc = profile.schedules.find((x) => x.id === target.id);
        if (sc) {
          const cells = await Promise.all(sc.steps.map((st, i) => conceptCell(profile, st.concept, lang, String(i + 1), false, st.pic)));
          const cols = Math.max(1, Math.min(cells.length, o.landscape ? 4 : 3));
          doc = buildPrintHtml(scheduleTitle(sc, profile, lang), Math.max(1, Math.ceil(cells.length / cols)), cols, cells, o, lang);
        }
      } else {
        const sc = profile.schedules.find((x) => x.id === profile.activeSchedule);
        const pending = sc?.steps.filter((x) => !x.done) ?? [];
        const first = profile.firstThen?.first ?? pending[0]?.concept;
        const then = profile.firstThen?.then ?? pending[1]?.concept;
        const cells = await Promise.all(
          [first, then].map((c, i) => (c ? conceptCell(profile, c, lang, i === 0 ? t.first : t.then) : Promise.resolve(null))),
        );
        doc = buildPrintHtml(t.firstThen, 1, 2, cells, o, lang);
      }
      if (alive) setHtml(doc);
    })();
    return () => {
      alive = false;
    };
  }, [target, o, profile, lang, t, cards]);

  // A print or a PDF that could not be made is said here (never a silent button).
  const [printFailed, setPrintFailed] = useState(false);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setPrintFailed(false);
    try {
      await fn();
      // For the app's team (families who agreed): something was printed, and which kind of support.
      countFeature('print');
      if (target.kind === 'schedule' || target.kind === 'firstThen') countFeature('printSchedule');
      else if (target.kind === 'board' && target.id !== 'core' && profile.boards[target.id]?.kind === 'tla') countFeature('printTla');
    } catch (e) {
      if (!printCancelled(e)) {
        reportProblem('print', e);
        setPrintFailed(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const targets: { key: string; label: string; value: PrintTarget }[] = [
    ...(cards?.length ? [{ key: 'cards', label: `${editStrings(profile.settings.uiLang).cardsTitle} (${cards.length})`, value: { kind: 'cards' as const } }] : []),
    {
      key: `b:${currentBoard}`,
      label: `${t.currentBoard} : ${label(profile, profile.boards[currentBoard]?.concept ?? 'f_mine', lang)}`,
      value: { kind: 'board', id: currentBoard },
    },
    ...profile.tlaOrder
      .filter((id) => id !== currentBoard)
      .map((id) => ({ key: `b:${id}`, label: `${t.tla} : ${label(profile, profile.boards[id].concept, lang)}`, value: { kind: 'board' as const, id } })),
    ...profile.schedules.map((sc) => ({
      key: `s:${sc.id}`,
      label: `${t.schedule} : ${scheduleTitle(sc, profile, lang)}`,
      value: { kind: 'schedule' as const, id: sc.id },
    })),
    { key: 'ft', label: t.firstThen, value: { kind: 'firstThen' } },
  ];
  const targetKey = target.kind === 'firstThen' ? 'ft' : target.kind === 'cards' ? 'cards' : `${target.kind === 'board' ? 'b' : 's'}:${target.id}`;

  return (
    <Panel title={t.printTitle} onClose={() => app.setOverlay(null)} onBack={back} tone="edit" maxWidth={980}>
      <Section title={t.printWhat}>
        <View style={s.wrapRow}>
          {targets.map((x) => (
            <Btn key={x.key} small kind={x.key === targetKey ? 'primary' : 'secondary'} label={x.label} onPress={() => setTarget(x.value)} />
          ))}
        </View>
      </Section>
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        <View style={{ minWidth: 180, flex: 1, gap: 6 }}>
          <Text style={s.label}>{t.paper}</Text>
          <Segmented value={o.paper} onChange={(paper) => setO({ ...o, paper })} options={[{ value: 'A4', label: 'A4' }, { value: 'A3', label: 'A3' }]} />
        </View>
        <View style={{ minWidth: 240, flex: 1, gap: 6 }}>
          <Text style={s.label}>{t.orientation}</Text>
          <Segmented
            value={o.landscape ? 'l' : 'p'}
            onChange={(v) => setO({ ...o, landscape: v === 'l' })}
            options={[
              { value: 'p', label: t.portrait },
              { value: 'l', label: t.landscape },
            ]}
          />
        </View>
      </View>
      <Toggle label={t.blackWhite} value={o.blackWhite} onChange={(blackWhite) => setO({ ...o, blackWhite })} />
      <Toggle label={t.printLabels} value={o.labels} onChange={(labels) => setO({ ...o, labels })} />
      <Toggle label={t.cutCards} value={o.cutCards} onChange={(cutCards) => setO({ ...o, cutCards })} />
      <Text style={s.note}>{t.privacyNote}</Text>
      {Platform.OS === 'web' && <Text style={[s.note, s.lockNote]}>{t.printWebNote}</Text>}
      {html ? <PrintPreview html={html} landscape={o.landscape} /> : null}
      <View style={s.row}>
        <Btn kind="primary" icon="printer" label={t.printNow} disabled={!html || busy} onPress={() => run(() => printDocument(html, o.landscape))} style={{ flex: 1 }} />
        <Btn icon="download" label={t.exportPdf} disabled={!html || busy} onPress={() => run(() => exportPdf(html, o.paper, o.landscape))} style={{ flex: 1 }} />
      </View>
      {printFailed && (
        <Text style={s.warnBox} accessibilityLiveRegion="polite" role="alert">
          {t.printFailed}
        </Text>
      )}
    </Panel>
  );
}

const s = StyleSheet.create({
  scenePreview: { height: 220, borderRadius: radius.md, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.surfaceAlt, overflow: 'hidden' },
  warnBox: { fontSize: 13, backgroundColor: C.editSoft, color: C.edit, padding: 10, borderRadius: radius.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { fontSize: 13, color: C.textMuted },
  // Switches that belong to the one above them (week and month, under Schedule).
  // The groups of the settings page (see Group).
  group: { borderWidth: 1.5, borderColor: C.border, borderRadius: radius.md, backgroundColor: C.surface },
  groupOpen: { borderColor: C.accent },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14 },
  groupTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: C.text },
  groupBody: { gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  under: { marginStart: 14, paddingStart: 12, borderStartWidth: 3, borderStartColor: C.border, gap: 4 },
  lockNote: { backgroundColor: C.surfaceAlt, padding: 10, borderRadius: radius.md },
  label: { fontSize: 14, fontWeight: '700', color: C.text },
  previewRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' },
  preview: { width: 130, height: 140, borderRadius: 12, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 },
  previewText: { fontSize: 16, fontWeight: '700', color: C.text, textAlign: 'center' },
  input: {
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: 46,
    fontSize: 16,
    color: C.text,
  },
  hits: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  hit: { width: 76, height: 76, borderRadius: 10, borderWidth: 1.5, borderColor: C.border, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  classChip: { paddingHorizontal: 12, minHeight: 38, justifyContent: 'center', borderRadius: 19, borderWidth: 2 },
  classActive: { borderWidth: 4 },
  classText: { fontSize: 14, fontWeight: '700', color: C.text },
  createBox: { gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: C.surfaceAlt },
  pickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pickItem: {
    width: 104,
    height: 96,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    gap: 2,
    backgroundColor: '#fff',
  },
  pickText: { fontSize: 13, fontWeight: '600', textAlign: 'center', color: C.text },
  iconPick: { width: 64, height: 64, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: C.border },
  stepNum: { width: 20, fontWeight: '800', color: C.textMuted },
  stepText: { flex: 1, minWidth: 100, fontSize: 16, fontWeight: '700', color: C.text },
  minutes: { minWidth: 46, textAlign: 'center', fontWeight: '700', color: C.text },
});
