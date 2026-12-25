/**
 * Parent's first journey: the child's profile (questionnaire + review), then the set-up
 * (starting vocabulary, board layout, access method) and a try of the full board.
 * The profile is created on the server at the end; answers are kept on the device meanwhile,
 * so closing the app does not lose them.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { createDefaultProfile, DEFAULT_SETTINGS } from '../../data/defaults';
import { DIALECT_ORDER, DIALECTS, dialectName } from '../../data/dialects';
import { errorText } from '../../i18n/account';
import { dataStrings } from '../../i18n/data';
import { forProfessional, onboardingStrings, type OnboardingStrings } from '../../i18n/onboarding';
import { proStrings } from '../../i18n/pro';
import { compactPlaces } from '../../lib/boardOps';
import { availableLangs, getConcept, label, langName, symbolOf, wordClass } from '../../lib/lexicon';
import {
  AAC_BEFORE,
  ACTIVITY_CHOICES,
  applyAnswers,
  emptyAnswers,
  intakeOf,
  OTHER_WAYS,
  recommendedLevel,
  SPEECH,
  wordsAtLevel,
  type Answers,
  type CustomWord,
  type FeedbackChoice,
  type StartVocab,
  type VisualChoice,
} from '../../lib/onboarding';
import { pickBoardFile } from '../../lib/pickTextFile';
import { asReceived, keepFilesOf, readBoardFile } from '../../lib/backupFile';
import { eraseLater } from '../../lib/mediaKeep';
import { exactPicto, searchPictos } from '../../lib/pictoSearch';
import { loadPictoLibrary, pictoCredit, pictoRef } from '../../lib/pictoLibrary';
import { prepareVoices, speakText } from '../../lib/speech';
import { arabicVoices, optionParts, voiceIn, voiceOption, type VoiceOption } from '../../lib/voices';
import { forgetLegacyProfile, loadLegacyProfile, migrate } from '../../lib/storage';
import type { Lang, Profile, SymbolRef } from '../../model/types';
import { AppProvider } from '../../state/AppState';
import { useOwnCode } from '../../state/ownCode';
import { useSession } from '../../state/Session';
import { Btn, Field, Panel, Segmented, Toggle } from '../common';
import { setupHelp, type SetupHelpId } from '../../data/setupHelp';
import { CharacterForm, LookPreview as CharacterPreview } from '../dalt/CharacterForm';
import { daltStrings } from '../../i18n/dalt';
import { decodeLook, encodeLook, NEUTRAL, ORIGINAL, presetAvatar } from '../../lib/dalt';
import { Icon } from '../Icon';
import { Root } from '../Root';
import { PageSlide, slideWay } from '../start/PageSlide';
import { CardMark, Cards, Form, LinkBtn, START_BG, StartLayout, T, progressNow, st, useCardsBeside, useRtl } from '../start/StartLayout';
import { ProfileBin } from '../settings/Backups';
import { ConsentBox } from '../ConsentBox';
import { CHILD_DATA_CONSENT, consentText } from '../../lib/consent';
import { SymbolView } from '../SymbolView';
import { NoVoiceWarning } from '../VoiceCheck';
import { C, CLASS_COLORS, radius } from '../theme';
import { checked } from '../a11y';

const STEPS = ['child', 'langs', 'arabic', 'voice', 'comm', 'activities', 'character', 'visual', 'feedback', 'review', 'vocab', 'layout', 'access', 'plans', 'data', 'try'] as const;
type StepId = (typeof STEPS)[number];
/** Name of a language of the child, with the Arabic the family chose. */
const langLabel = (a: Answers, l: Lang) => langName({ arabic: a.arabic ?? 'lb' }, l);

interface Draft {
  answers: Answers;
  step: number;
}

export function Onboarding() {
  const sess = useSession();
  const { api, account, uiLang } = sess;
  // A professional prepares the profile of a child whose family has no account yet: the same
  // questions, said about "the child"; what is recorded is not asked (the parents decide once connected).
  const pro = account?.role === 'pro';
  const o = useMemo(() => (pro ? forProfessional(onboardingStrings(uiLang), uiLang) : onboardingStrings(uiLang)), [pro, uiLang]);
  // Other children this account already opens: "Back" on the first step returns there.
  const [hasBoard, setHasBoard] = useState(false);
  const draftKey = `caa.onboarding.v1.${account?.id ?? 'anon'}`;
  const [draft, setDraft] = useState<Draft | null>(null);
  // The languages come first; which Arabic is only asked when Arabic is one of them. A
  // professional is not asked what is recorded (the parents decide once connected).
  const wantsArabic = !!draft?.answers.langs.includes('ar');
  const steps = useMemo<readonly StepId[]>(
    () => STEPS.filter((x) => (x !== 'data' || !pro) && (x !== 'arabic' || wantsArabic)),
    [pro, wantsArabic],
  );
  const setupFrom = steps.indexOf('vocab');
  const [resumed, setResumed] = useState(false);
  // Right after creating the account, the line at the bottom goes on from where it was.
  const [start] = useState(() => (progressNow() < 0.3 ? progressNow() : 0));
  const [legacy, setLegacy] = useState<Profile | null>(null);
  const [siblings, setSiblings] = useState<{ id: string; name: string }[]>([]);
  const [imported, setImported] = useState<{ name: string; profile: Profile } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The explanation opened by the "?" beside a question.
  const [helpFor, setHelpFor] = useState<{ id: SetupHelpId; title: string } | null>(null);
  const helpCtx = useMemo(() => ({ open: (id: SetupHelpId, title: string) => setHelpFor({ id, title }), label: o.helpAbout }), [o]);

  useEffect(() => {
    (async () => {
      let d: Draft | null = null;
      try {
        const raw = await AsyncStorage.getItem(draftKey);
        if (raw) d = JSON.parse(raw);
      } catch {
        /* ignore */
      }
      if (d && d.step > 0) setResumed(true);
      setDraft(d ?? { answers: emptyAnswers(uiLang === 'en' ? 'en' : uiLang === 'ar' ? 'ar' : 'fr'), step: 0 });
      setLegacy(await loadLegacyProfile());
      const mine = await api.listProfiles().catch(() => []);
      setHasBoard(mine.length > 0);
      setSiblings(mine.filter((p) => p.access === 'owner').map((p) => ({ id: p.id, name: p.name })));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (d: Draft) => {
    setDraft(d);
    AsyncStorage.setItem(draftKey, JSON.stringify(d)).catch(() => {});
  };
  if (!draft) return null;
  const a = draft.answers;
  const set = (patch: Partial<Answers>) => save({ ...draft, answers: { ...a, ...patch } });
  const stepId: StepId = steps[Math.min(draft.step, steps.length - 1)];
  const goto = (i: number) => {
    setError(null);
    setResumed(false);
    slideWay(i < draft.step ? -1 : 1);
    save({ ...draft, step: Math.max(0, Math.min(steps.length - 1, i)) });
  };
  const next = () => {
    if (stepId === 'child' && !a.name.trim()) return setError(o.needName);
    if (stepId === 'langs' && !a.langs.length) return setError(o.needLang);
    if (stepId === 'arabic' && (!a.arabic || a.arabic === 'none')) return setError(o.needArabic);
    // The parent's consent before the child's profile is kept (a professional's draft waits for the parents').
    if (stepId === 'data' && !pro && !a.consent) return setError(consentText[uiLang].needed);
    goto(draft.step + 1);
  };
  /** « Skip this step »: the original drawings, whatever was being tried. */
  const skipCharacter = () => {
    slideWay(1);
    setError(null);
    setResumed(false);
    save({ answers: { ...a, character: 'later' }, step: draft.step + 1 });
  };
  // Leaving at the first step: back to the workspace (professional) or to the screen "Add a child"
  // was opened from (the board that was open: with or without internet, and never by signing
  // out, which would erase that board from the device). Only an account that has no child at
  // all leaves the app from here.
  const cameFrom = sess.stage.name === 'onboarding' ? sess.stage.back : undefined;
  const leave = () => {
    if (pro) return sess.go({ name: 'pro' });
    if (cameFrom) return sess.go(cameFrom);
    if (hasBoard) return void sess.enter().catch((e) => setError(errorText(sess.s, e)));
    void sess.signOut();
  };
  const back = () => (draft.step === 0 ? leave() : goto(draft.step - 1));

  if (stepId === 'try') {
    return (
      <TryBoard
        answers={a}
        base={baseProfile(a, legacy, imported)}
        siblingId={a.vocab === 'copy' ? a.copyFrom : undefined}
        pro={pro}
        onBack={back}
        onDone={async (data) => {
          // A draft resumed from before the consent existed: back to the step that asks it.
          if (!pro && !a.consent) return goto(steps.indexOf('data'));
          const rec = await api.createProfile({ name: a.name.trim(), age: a.age, intake: intakeOf(a), data, consent: pro ? undefined : CHILD_DATA_CONSENT });
          await AsyncStorage.removeItem(draftKey).catch(() => {});
          if (a.vocab === 'legacy') await forgetLegacyProfile();
          // A professional goes back to the workspace, on this child's page (the parents' code is there).
          if (pro) sess.go({ name: 'pro', open: rec.id });
          else sess.openProfile(rec.id);
        }}
      />
    );
  }

  const inSetup = draft.step >= setupFrom;
  const partSteps = inSetup ? steps.length - setupFrom : setupFrom;
  const partIndex = inSetup ? draft.step - setupFrom : draft.step;
  // The page of the step; the explanation opened by a "?" is drawn over it.
  const page = (
    <StartLayout
      error={error}
      onBack={back}
      maxWidth={820}
      progress={start + (1 - start) * ((draft.step + 1) / steps.length)}
      pinned={stepId === 'character' ? <CharacterPreview look={lookOfAnswers(a)} ui={uiLang} size={72} /> : undefined}
      next={{ label: o.next, onPress: next, disabled: stepId === 'vocab' && a.vocab === 'file' && !imported }}
    >
      <T style={s.part}>
        {inSetup ? o.partSetup : o.partChild} · {o.stepOf} {partIndex + 1} {o.of} {partSteps}
      </T>
      {resumed && <T style={s.note}>{o.resumeNote}</T>}
      {stepId === 'child' && pro && <T style={s.note}>{proStrings(uiLang).setupFor}</T>}
      {stepId === 'child' && <ChildStep o={o} a={a} set={set} />}
      {stepId === 'child' && !pro && <LinkBtn label={sess.s.haveCode} onPress={() => sess.go({ name: 'invitations' })} />}
      {/* A child's profile deleted by mistake can be put back from here too (the bin keeps it 30 days). */}
      {stepId === 'child' && !pro && sess.account && <ProfileBin onRestored={(id) => sess.openProfile(id)} />}
      {stepId === 'arabic' && <ArabicStep o={o} a={a} set={set} />}
      {stepId === 'langs' && <LangStep o={o} a={a} set={set} />}
      {stepId === 'voice' && <VoiceStep o={o} a={a} set={set} />}
      {stepId === 'comm' && <CommStep o={o} a={a} set={set} />}
      {stepId === 'activities' && <ActivitiesStep o={o} a={a} set={set} />}
      {stepId === 'character' && <CharacterStep o={o} a={a} set={set} onSkip={skipCharacter} />}
      {stepId === 'visual' && (
        <ChoiceStep<VisualChoice>
          help="visual"
          title={o.visualTitle}
          value={a.visual}
          options={(['standard', 'large', 'contrast', 'unsure'] as VisualChoice[]).map((v) => ({ value: v, label: o.visual[v], note: o.visualNotes[v] }))}
          onChange={(visual) => set({ visual })}
          preview={<LookPreview visual={a.visual} />}
        />
      )}
      {stepId === 'feedback' && (
        <ChoiceStep<FeedbackChoice>
          help="feedback"
          title={o.feedbackTitle}
          value={a.feedback}
          options={(['standard', 'reduced', 'later'] as FeedbackChoice[]).map((v) => ({ value: v, label: o.feedback[v], note: o.feedbackNotes[v] }))}
          onChange={(feedback) => set({ feedback })}
        />
      )}
      {stepId === 'review' && <ReviewStep o={o} a={a} goto={(step) => goto(steps.indexOf(step))} />}
      {stepId === 'vocab' && (
        <VocabStep
          o={o}
          a={a}
          set={set}
          hasLegacy={!!legacy}
          siblings={siblings}
          imported={imported}
          onImport={async () => {
            setError(null);
            try {
              const f = await pickBoardFile();
              if (!f) return;
              // A board from another caregiver: no code, no links, no help contact, no
              // demonstrations, no bin, none of the other family's choices (src/lib/backupFile.ts).
              const read = readBoardFile(f.bytes);
              await keepFilesOf(read);
              // Not kept if the set-up is left: erased in 30 days unless a board here uses them.
              void eraseLater([...read.media.keys()]);
              setImported({ name: f.name, profile: asReceived(read.profile) });
              set({ vocab: 'file' });
            } catch {
              setError(o.fileBad);
            }
          }}
        />
      )}
      {stepId === 'layout' && <LayoutStep o={o} a={a} set={set} />}
      {stepId === 'access' && <AccessStep o={o} a={a} set={set} />}
      {stepId === 'plans' && <PlansStep o={o} a={a} set={set} />}
      {stepId === 'data' && <DataStep o={o} a={a} set={set} />}
      {stepId === 'data' && !pro && <ConsentBox value={!!a.consent} onChange={(v) => set({ consent: v })} lang={uiLang} />}
    </StartLayout>
  );
  return (
    <HelpContext.Provider value={helpCtx}>
      <View style={{ flex: 1 }}>
        <PageSlide pageKey={stepId} rtl={uiLang === 'ar'} background={START_BG}>
          {page}
        </PageSlide>
        {helpFor && <HelpPanel id={helpFor.id} title={helpFor.title} o={o} onClose={() => setHelpFor(null)} />}
      </View>
    </HelpContext.Provider>
  );
}

function baseProfile(a: Answers, legacy: Profile | null, imported: { profile: Profile } | null): Profile {
  if (a.vocab === 'legacy' && legacy) return legacy;
  if (a.vocab === 'file' && imported) return imported.profile;
  return createDefaultProfile();
}

type StepProps = { o: OnboardingStrings; a: Answers; set: (p: Partial<Answers>) => void };

/** Opens the explanation of a question (the "?" beside its title). */
const HelpContext = createContext<{ open: (id: SetupHelpId, title: string) => void; label: (title: string) => string } | null>(null);

function Title({ text, intro, help }: { text: string; intro?: string; help?: SetupHelpId }) {
  const ask = useContext(HelpContext);
  const rtl = useRtl();
  return (
    <View style={{ gap: 6 }}>
      <View style={[s.titleRow, rtl && st.rev]}>
        <T style={[st.title, { flexShrink: 1 }]} accessibilityRole="header">
          {text}
        </T>
        {help && ask ? (
          <Pressable
            onPress={() => ask.open(help, text)}
            style={({ pressed }) => [s.helpBtn, pressed && { backgroundColor: C.accentSoft }]}
            accessibilityRole="button"
            accessibilityLabel={ask.label(text)}
            hitSlop={6}
          >
            <Text style={s.helpMark}>?</Text>
          </Pressable>
        ) : null}
      </View>
      {intro ? <T style={st.muted}>{intro}</T> : null}
    </View>
  );
}

/** What the question is for, then the part of the guide that goes with it. */
function HelpPanel({ id, title, o, onClose }: { id: SetupHelpId; title: string; o: OnboardingStrings; onClose: () => void }) {
  const { uiLang } = useSession();
  const rtl = useRtl();
  const help = setupHelp(id, uiLang);
  const side = rtl ? ({ textAlign: 'right', writingDirection: 'rtl' } as const) : null;
  return (
    <Panel title={title} onClose={onClose} maxWidth={560}>
      <Text style={[s.helpHead, side]} accessibilityRole="header">
        {o.helpWhat}
      </Text>
      {help.lines.map((line, i) => (
        <Text key={i} style={[s.helpLine, side]}>
          {line}
        </Text>
      ))}
      {help.guide.map((part) => (
        <View key={part.title} style={s.helpGuide}>
          <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, rtl && { flexDirection: 'row-reverse' }]}>
            <Icon name="book" size={18} color={C.accent} />
            <Text style={[s.helpGuideTitle, side]} accessibilityRole="header">
              {o.helpGuide} · {part.title}
            </Text>
          </View>
          {part.steps.map((step, i) => (
            <Text key={i} style={[s.helpLine, side]}>
              {step}
            </Text>
          ))}
        </View>
      ))}
      <Btn kind="primary" icon="check" label={o.helpOk} onPress={onClose} />
    </Panel>
  );
}

/** One choice among several: a white card, framed and ticked once chosen (cards side by side on a
 *  tablet, rows on a phone; `row`: always a row). `multi`: several can be chosen, each has its square. */
function Option({
  label: text,
  note,
  selected,
  onPress,
  multi,
  badge,
  row,
}: {
  label: string;
  note?: string;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
  badge?: string;
  row?: boolean;
}) {
  const rtl = useRtl();
  const card = useCardsBeside() && !row;
  const mid = card ? s.over : null;
  const mark = <CardMark on={selected} multi={multi} />;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [st.choice, card ? [s.card, !!note && s.cardWide] : [s.option, rtl && st.rev], selected && st.choiceOn, pressed && { opacity: 0.85 }]}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      {...checked(selected)}
      accessibilityLabel={note ? `${text}. ${note}` : text}
    >
      <View style={card ? { gap: 6, alignItems: 'center' } : { flex: 1, gap: 2 }}>
        <T style={[{ fontWeight: '600' }, mid]}>{text}</T>
        {note ? <T style={[{ fontSize: 14, color: C.textMuted, lineHeight: 19 }, mid]}>{note}</T> : null}
      </View>
      {badge ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badge}</Text>
        </View>
      ) : null}
      {card ? <View style={[st.corner, rtl ? { left: 8 } : { right: 8 }]}>{mark}</View> : <View style={s.rowMark}>{mark}</View>}
    </Pressable>
  );
}

function ChildStep({ o, a, set }: StepProps) {
  return (
    <>
      <Title text={o.childTitle} help="child" />
      <Form>
        <Field style={st.field} label={o.childName} value={a.name} onChangeText={(name) => set({ name })} autoComplete="off" autoCapitalize="words" />
        <Field
          label={o.childAge}
          style={st.field}
          value={a.age ? String(a.age) : ''}
          onChangeText={(v) => {
            const n = parseInt(v.replace(/\D/g, ''), 10);
            set({ age: Number.isFinite(n) && n > 0 && n < 120 ? n : undefined });
          }}
          keyboardType="number-pad"
        />
        <T style={s.label}>{o.childGender}</T>
        <Segmented<'m' | 'f'>
          value={a.gender}
          onChange={(gender) => set({ gender })}
          options={[
            { value: 'm', label: o.boy },
            { value: 'f', label: o.girl },
          ]}
        />
      </Form>
    </>
  );
}

/** Which Arabic (asked only when Arabic is one of the child's languages). */
function ArabicStep({ o, a, set }: StepProps) {
  const { uiLang } = useSession();
  return (
    <>
      <Title text={o.arabicTitle} intro={o.arabicIntro} help="arabic" />
      <Cards>
        {DIALECT_ORDER.map((d) => (
          <Option key={d} label={dialectName(d, uiLang)} note={DIALECTS[d].langName} selected={a.arabic === d} onPress={() => set({ arabic: d })} />
        ))}
      </Cards>
    </>
  );
}

/** The child's languages. Arabic not ticked: no Arabic anywhere in the app; ticked: the next step asks which one. */
function LangStep({ o, a, set }: StepProps) {
  // Only the languages change here: without Arabic among them the app gets none (`applyAnswers`),
  // and a dialect chosen earlier is remembered if Arabic is ticked again.
  const toggle = (l: Lang) => set({ langs: a.langs.includes(l) ? a.langs.filter((x) => x !== l) : [...a.langs, l] });
  return (
    <>
      <Title text={o.langTitle} intro={o.langIntro} help="langs" />
      <Cards>
        {availableLangs({ arabic: 'lb' }).map((l) => (
          <Option
            key={l}
            multi
            label={l === 'ar' ? o.langArabic : langLabel(a, l)}
            selected={a.langs.includes(l)}
            onPress={() => toggle(l)}
            badge={a.langs[0] === l ? o.langMain : undefined}
          />
        ))}
      </Cards>
      <T style={s.note}>{o.langNavNote}</T>
    </>
  );
}

function VoiceStep({ o, a, set }: StepProps) {
  const { uiLang } = useSession();
  const listen = async () => {
    const lang = a.langs[0] ?? 'fr';
    const settings = { ...DEFAULT_SETTINGS, lang, ...optionParts(voiceOption(a)), arabic: a.arabic ?? 'lb', arabicVoice: a.arabicVoice };
    await prepareVoices(settings);
    await speakText(o.voiceSample[lang], lang, settings);
  };
  const names: Record<VoiceOption, string> = { woman: o.voiceWoman, man: o.voiceMan, girl: o.girl, boy: o.boy };
  return (
    <>
      <Title text={o.voiceTitle} intro={o.voiceIntro} help="voice" />
      <Form>
        {/* French and English: four voices. Arabic: a woman or a man; the girl and the boy in Lebanese only. */}
        {a.langs.some((l) => l !== 'ar') && (
          <>
            <T style={s.label}>{o.voiceKind}</T>
            <Segmented<VoiceOption> value={voiceOption(a)} onChange={(v) => set(optionParts(v))} options={(['woman', 'man', 'girl', 'boy'] as VoiceOption[]).map((v) => ({ value: v, label: names[v] }))} />
          </>
        )}
        {a.langs.includes('ar') && (
          <>
            <T style={s.label}>{o.voiceArabic}</T>
            <Segmented<VoiceOption> value={voiceIn(a, 'ar')} onChange={(v) => set({ arabicVoice: v })} options={arabicVoices(a.arabic).map((v) => ({ value: v, label: names[v] }))} />
          </>
        )}
        <Btn icon="volume" label={o.listen} onPress={listen} />
        {/* A language the device cannot say (no voice installed): where to add one. */}
        <NoVoiceWarning langs={a.langs} uiLang={uiLang} />
      </Form>
    </>
  );
}

function CommStep({ o, a, set }: StepProps) {
  return (
    <>
      <Title text={o.commTitle} intro={o.commIntro} help="comm" />
      <T style={s.question}>{o.qSpeech}</T>
      <Cards>
        {SPEECH.map((v) => (
          <Option key={v} label={o.speech[v]} selected={a.speech === v} onPress={() => set({ speech: v })} />
        ))}
      </Cards>
      <T style={s.question}>{o.qOther}</T>
      <Cards>
        {OTHER_WAYS.map((v) => (
          <Option
            key={v}
            multi
            label={o.other[v]}
            selected={a.otherWays.includes(v)}
            onPress={() => set({ otherWays: a.otherWays.includes(v) ? a.otherWays.filter((x) => x !== v) : [...a.otherWays, v] })}
          />
        ))}
      </Cards>
      <T style={s.question}>{o.qBefore}</T>
      <Cards>
        {AAC_BEFORE.map((v) => (
          <Option key={v} label={o.before[v]} selected={a.aacBefore === v} onPress={() => set({ aacBefore: v })} />
        ))}
      </Cards>
    </>
  );
}

function ActivitiesStep({ o, a, set }: StepProps) {
  const profile = useMemo(() => createDefaultProfile(), []);
  const lang = a.langs[0] ?? 'fr';
  const [text, setText] = useState('');
  const rtl = useRtl();
  const add = () => {
    const v = text.trim();
    if (v && !a.customActivities.includes(v)) set({ customActivities: [...a.customActivities, v] });
    setText('');
  };
  return (
    <>
      <Title text={o.actTitle} intro={o.actIntro} help="activities" />
      <View style={[s.chips, rtl && { flexDirection: 'row-reverse' }]}>
        {ACTIVITY_CHOICES.filter((id) => getConcept(profile, id)).map((id) => {
          const on = a.activities.includes(id);
          return (
            <Pressable
              key={id}
              onPress={() => set({ activities: on ? a.activities.filter((x) => x !== id) : [...a.activities, id] })}
              style={[st.choice, s.chip, on && s.chipOn]}
              accessibilityRole="checkbox"
              {...checked(on)}
              accessibilityLabel={label(profile, id, lang)}
            >
              <SymbolView symbol={symbolOf(profile, id)} size={44} />
              <Text style={[s.chipText, on && { color: C.accent }]} numberOfLines={1}>
                {label(profile, id, lang)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Form>
        <T style={s.label}>{o.actAdd}</T>
        <View style={[{ flexDirection: 'row', gap: 8 }, rtl && { flexDirection: 'row-reverse' }]}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={add} placeholder={o.actPlaceholder} placeholderTextColor={C.placeholder} style={[s.input, { flex: 1 }]} />
          <Btn icon="plus" onPress={add} accessibilityLabel={o.actAdd} disabled={!text.trim()} />
        </View>
      </Form>
      {a.customActivities.length > 0 && (
        <View style={[s.chips, rtl && { flexDirection: 'row-reverse' }]}>
          {a.customActivities.map((c) => (
            <Pressable
              key={c}
              onPress={() => set({ customActivities: a.customActivities.filter((x) => x !== c) })}
              style={[s.tag]}
              accessibilityRole="button"
              accessibilityLabel={`${c} ×`}
            >
              <Text style={{ fontSize: 15, color: C.accent, fontWeight: '600' }}>{c}</Text>
              <Icon name="x" size={16} color={C.accent} />
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

function ChoiceStep<V extends string>({
  title,
  help,
  value,
  options,
  onChange,
  preview,
}: {
  title: string;
  help: SetupHelpId;
  value: V;
  options: { value: V; label: string; note?: string }[];
  onChange: (v: V) => void;
  preview?: React.ReactNode;
}) {
  return (
    <>
      <Title text={title} help={help} />
      <Cards>
        {options.map((op) => (
          <Option key={op.value} label={op.label} note={op.note} selected={value === op.value} onPress={() => onChange(op.value)} />
        ))}
      </Cards>
      {preview}
    </>
  );
}

/** The look of the « character » step's answers, as its preview shows it. */
const lookOfAnswers = (a: Answers): string => (a.character === 'mine' ? a.characterLook ?? encodeLook(presetAvatar('child')) : a.character === 'neutral' ? NEUTRAL : ORIGINAL);

/** The people of the pictograms: optional; not answered or skipped keeps the original drawings. */
function CharacterStep({ a, set, onSkip }: StepProps & { onSkip: () => void }) {
  const { uiLang } = useSession();
  const d = daltStrings(uiLang);
  const notes = { mine: d.mineNote, neutral: d.neutralNote, original: d.originalNote };
  const look = a.characterLook ?? encodeLook(presetAvatar('child'));
  return (
    <>
      <Title text={d.stepTitle} intro={d.stepIntro} help="character" />
      <LinkBtn label={d.later} onPress={onSkip} />
      <Cards>
        {(['mine', 'neutral', 'original'] as const).map((v) => (
          <Option
            key={v}
            label={d[v]}
            note={notes[v]}
            selected={a.character === v}
            onPress={() => set({ character: v, ...(v === 'mine' && !a.characterLook ? { characterLook: look, characterName: a.characterName ?? d.me } : {}) })}
          />
        ))}
      </Cards>
      {a.character === 'mine' && (
        <View style={[st.sheet, { gap: 14, paddingVertical: 14 }]}>
          <Field style={st.field} label={d.name} value={a.characterName ?? ''} onChangeText={(characterName) => set({ characterName })} maxLength={40} />
          <CharacterForm preview={false} value={decodeLook(look) ?? presetAvatar('child')} onChange={(x) => set({ characterLook: encodeLook(x) })} ui={uiLang} />
        </View>
      )}
    </>
  );
}

/** Three sample cards drawn with the chosen presentation. */
function LookPreview({ visual }: { visual: VisualChoice }) {
  const profile = useMemo(() => createDefaultProfile(), []);
  const { uiLang } = useSession();
  const lang = uiLang === 'en' ? 'en' : uiLang === 'ar' ? 'ar' : 'fr';
  const contrast = visual === 'contrast';
  return (
    <View style={[s.lookRow, contrast && { backgroundColor: '#000' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {(['i', 'want', 'eat'] as const).map((id) => {
        const cls = wordClass(profile, id);
        const colors = CLASS_COLORS[cls];
        return (
          <View
            key={id}
            style={[
              s.lookCard,
              { backgroundColor: contrast ? '#101418' : colors.bg, borderColor: colors.border, borderWidth: contrast ? 4 : 2 },
            ]}
          >
            <SymbolView symbol={symbolOf(profile, id)} size={visual === 'large' ? 50 : 56} />
            <Text
              style={{
                color: contrast ? '#fff' : C.text,
                fontSize: visual === 'large' ? 20 : 15,
                fontWeight: visual === 'large' || contrast ? '800' : '600',
              }}
            >
              {label(profile, id, lang)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function ReviewStep({ o, a, goto }: { o: OnboardingStrings; a: Answers; goto: (step: StepId) => void }) {
  const rtl = useRtl();
  const { uiLang } = useSession();
  const rows: { label: string; value: string; step: StepId }[] = [
    { label: o.rName, value: [a.name, a.age ? `${a.age} ${o.years}` : '', a.gender === 'f' ? o.girl : o.boy].filter(Boolean).join(' · '), step: 'child' },
    { label: o.rLangs, value: a.langs.map((l) => langLabel(a, l)).join(', '), step: 'langs' },
    // Which Arabic: only when Arabic is one of the child's languages.
    ...(a.langs.includes('ar') ? [{ label: o.rArabic, value: dialectName(a.arabic, uiLang), step: 'arabic' as StepId }] : []),
    {
      label: o.rVoice,
      // The voice of French and English, then Arabic's when it is another one.
      value: [...new Set([...(a.langs.some((l) => l !== 'ar') ? [voiceOption(a)] : []), ...(a.langs.includes('ar') ? [voiceIn(a, 'ar')] : [])])].map((v) => ({ woman: o.voiceWoman, man: o.voiceMan, girl: o.girl, boy: o.boy })[v]).join(' · '),
      step: 'voice',
    },
    {
      label: o.rComm,
      value: [a.speech && o.speech[a.speech], a.otherWays.map((w) => o.other[w]).join(', '), a.aacBefore && o.before[a.aacBefore]].filter(Boolean).join(' · ') || o.none,
      step: 'comm',
    },
    { label: o.rActivities, value: String(a.activities.length + a.customActivities.length || o.none), step: 'activities' },
    { label: daltStrings(uiLang).characters, value: a.character === 'mine' ? a.characterName?.trim() || daltStrings(uiLang).mine : daltStrings(uiLang)[a.character === 'neutral' ? 'neutral' : 'original'], step: 'character' },
    { label: o.rVisual, value: o.visual[a.visual], step: 'visual' },
    { label: o.rFeedback, value: o.feedback[a.feedback], step: 'feedback' },
  ];
  return (
    <>
      <Title text={o.reviewTitle} intro={o.reviewIntro} help="review" />
      <View style={[st.sheet, s.review]}>
        {rows.map((r) => (
          <View key={r.step} style={[s.reviewRow, rtl && st.rev]}>
            <View style={{ flex: 1, gap: 2 }}>
              <T style={s.label}>{r.label}</T>
              <T>{r.value}</T>
            </View>
            <Btn small kind="ghost" icon="pencil" label={o.edit} onPress={() => goto(r.step)} />
          </View>
        ))}
      </View>
    </>
  );
}

function VocabStep({
  o,
  a,
  set,
  hasLegacy,
  siblings,
  imported,
  onImport,
}: StepProps & {
  hasLegacy: boolean;
  siblings: { id: string; name: string }[];
  imported: { name: string } | null;
  onImport: () => void;
}) {
  const choices: StartVocab[] = ['core', ...(hasLegacy ? (['legacy'] as const) : []), ...(siblings.length ? (['copy'] as const) : []), 'file'];
  return (
    <>
      <Title text={o.vocabTitle} intro={o.vocabIntro} help="vocab" />
      <Cards>
        {choices.map((v) => (
          <Option
            key={v}
            label={o.vocab[v]}
            note={o.vocabNotes[v]}
            selected={a.vocab === v}
            badge={v === 'core' ? o.recommended : undefined}
            onPress={() => (v === 'file' ? onImport() : set({ vocab: v, copyFrom: v === 'copy' ? a.copyFrom ?? siblings[0]?.id : a.copyFrom }))}
          />
        ))}
      </Cards>
      <Form>
        {a.vocab === 'copy' && siblings.length > 1 && (
          <Segmented value={a.copyFrom ?? siblings[0].id} onChange={(copyFrom: string) => set({ copyFrom })} options={siblings.map((c) => ({ value: c.id, label: c.name }))} />
        )}
        {/* The same family on another device signs in (or links the tablet): no file. */}
        <T style={s.note}>{o.fileSameFamily}</T>
        {a.vocab === 'file' && (
          <View style={{ gap: 6 }}>
            {imported ? <T style={{ color: C.success, fontWeight: '600', textAlign: 'center' }}>{`${o.fileOk} ${imported.name}`}</T> : null}
            <Btn small icon="download" label={o.chooseFile} onPress={onImport} />
          </View>
        )}
      </Form>
    </>
  );
}

function LayoutStep({ o, a, set }: StepProps) {
  const profile = useMemo(() => createDefaultProfile(), []);
  const rec = recommendedLevel(a);
  const level = a.level ?? rec;
  return (
    <>
      <Title text={o.layoutTitle} intro={o.layoutIntro} help="layout" />
      <T style={[s.label, s.over]}>{o.wordsShown}</T>
      <Cards>
        {([1, 2, 3] as const).map((l) => (
          <Option
            key={l}
            label={`${[o.level1, o.level2, o.level3][l - 1]} — ${wordsAtLevel(profile, l)} ${o.wordsCount}`}
            selected={level === l}
            badge={l === rec ? o.recommended : undefined}
            onPress={() => set({ level: l })}
          />
        ))}
      </Cards>
      <MiniBoard profile={profile} level={level} />
      <T style={s.note}>{o.levelNote}</T>
      <Form>
        <T style={s.label}>{o.pictoSize}</T>
        <Segmented<Answers['pictoSize']>
          value={a.pictoSize}
          onChange={(pictoSize) => set({ pictoSize })}
          options={[
            { value: 'normal', label: o.pictoNormal },
            { value: 'large', label: o.pictoLarge },
          ]}
        />
        <Option multi label={o.showLabels} selected={a.showLabels} onPress={() => set({ showLabels: !a.showLabels })} row />
      </Form>
    </>
  );
}

/** The main board in miniature: coloured squares are the words shown at this level. */
function MiniBoard({ profile, level }: { profile: Profile; level: 1 | 2 | 3 }) {
  const b = profile.boards.core;
  // Drawn like the real board: the words shown slide up in their column, without holes.
  const places = compactPlaces(b, level, profile.settings.wordPlaces);
  const drawn = b.cells.map((cell, i) => (places ? null : cell));
  places?.forEach((slot, i) => (drawn[slot] = b.cells[i]));
  return (
    <View style={s.mini} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: b.rows }).map((_, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 3 }}>
          {Array.from({ length: b.cols }).map((__, c) => {
            const cell = drawn[r * b.cols + c];
            const shown = !!cell && (cell.level ?? 1) <= level;
            const color = shown && cell ? CLASS_COLORS[cell.folder ? 'folder' : wordClass(profile, cell.concept)] : null;
            return (
              <View
                key={c}
                style={[
                  s.miniCell,
                  color ? { backgroundColor: color.bg, borderColor: color.border } : { backgroundColor: C.surfaceAlt, borderColor: C.border },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

function AccessStep({ o, a, set }: StepProps) {
  return (
    <>
      <Title text={o.accessTitle} intro={o.accessIntro} help="access" />
      <Cards>
        {(['release', 'press', 'hold'] as const).map((v) => (
          <Option key={v} label={o.access[v]} note={o.accessNotes[v]} selected={a.access === v} badge={v === 'release' ? o.recommended : undefined} onPress={() => set({ access: v })} />
        ))}
      </Cards>
      <Form>
        {a.access === 'hold' && (
          <>
            <T style={s.label}>{o.holdTime}</T>
            <Segmented<number> value={a.holdTime} onChange={(holdTime) => set({ holdTime })} options={[0.5, 1, 1.5, 2].map((v) => ({ value: v, label: `${v} ${o.sec}` }))} />
          </>
        )}
        <T style={s.label}>{o.repeatDelay}</T>
        <Segmented<number> value={a.repeatDelay} onChange={(repeatDelay) => set({ repeatDelay })} options={[0, 1, 2, 3, 5].map((v) => ({ value: v, label: `${v} ${o.sec}` }))} />
      </Form>
      <T style={s.note}>{o.accessLater}</T>
    </>
  );
}

function PlansStep({ o, a, set }: StepProps) {
  return (
    <>
      <Title text={o.plansTitle} intro={o.plansIntro} help="plans" />
      <Cards>
        <Option multi label={o.planDay} note={o.planDayNote} selected onPress={() => {}} />
        <Option multi label={o.planWeek} note={o.planWeekNote} selected={!!a.planWeek} onPress={() => set({ planWeek: !a.planWeek })} />
        <Option multi label={o.planMonth} note={o.planMonthNote} selected={!!a.planMonth} onPress={() => set({ planMonth: !a.planMonth })} />
      </Cards>
      <T style={s.note}>{o.plansLater}</T>
    </>
  );
}

/** Communication follow-up: the family chooses; no answer is pre-selected (no answer = nothing recorded). */
function DataStep({ o, a, set }: StepProps) {
  const d = dataStrings(useSession().uiLang);
  return (
    <>
      <Title text={o.dataTitle} intro={o.dataIntro} help="data" />
      <Cards>
        {(['off', 'usage', 'vocabulary', 'language'] as const).map((l) => (
          <Option key={l} label={d.levels[l]} note={d.levelNotes[l]} selected={a.dataCollection === l} onPress={() => set({ dataCollection: l })} />
        ))}
      </Cards>
      <T style={s.note}>{o.dataLater}</T>
      {/* A separate choice, off unless the family turns it on: anonymous figures for the app's team. */}
      <View style={st.sheet}>
        <Toggle label={d.shareTitle} note={d.shareNote} value={!!a.shareStats} onChange={(v) => set({ shareStats: v })} />
      </View>
    </>
  );
}

/** The real app with the chosen settings: everything works; "Finish" creates the profile. */
function TryBoard({
  answers,
  base,
  siblingId,
  pro,
  onBack,
  onDone,
}: {
  answers: Answers;
  base: Profile;
  siblingId?: string;
  /** A professional's try: the code asked is her own (the family will choose its own later). */
  pro?: boolean;
  onBack: () => void;
  onDone: (p: Profile) => Promise<void>;
}) {
  const sess = useSession();
  const ownCode = useOwnCode();
  const o = onboardingStrings(sess.uiLang);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef<Profile | null>(null);

  useEffect(() => {
    (async () => {
      let start = base;
      if (siblingId) start = await sess.api.getProfile(siblingId).then((r) => migrate(r.data)).catch(() => base);
      const custom = await customWords(answers.customActivities, answers.langs[0] ?? 'fr');
      const p = applyAnswers(start, answers, custom);
      // The guide opens on the real board, not during the try.
      latest.current = p;
      setProfile({ ...p, guide: { ...p.guide, openOnStart: false } });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!profile) {
    return (
      <StartLayout>
        <ActivityIndicator color={C.accent} />
      </StartLayout>
    );
  }
  const rtl = sess.uiLang === 'ar';
  const banner = (
    <View style={[s.tryBanner, rtl && { flexDirection: 'row-reverse' }]}>
      <Icon name="sparkles" size={22} color={C.success} />
      <Text style={[s.tryText, rtl && { textAlign: 'right' }]} numberOfLines={3}>
        {error ?? (pro ? proStrings(sess.uiLang).tryBanner : o.tryBanner)}
      </Text>
      <Btn small label={o.back} onPress={onBack} disabled={busy} />
      <Btn
        small
        kind="success"
        icon="check"
        label={busy ? o.creating : o.finish}
        disabled={busy}
        onPress={async () => {
          setBusy(true);
          setError(null);
          try {
            const p = latest.current!;
            await onDone({ ...p, guide: { ...p.guide, openOnStart: true, seen: false } });
          } catch (e) {
            setError(errorText(sess.s, e));
            setBusy(false);
          }
        }}
      />
    </View>
  );
  return (
    <AppProvider initial={profile} onChange={(p) => (latest.current = p)} uiLang={sess.uiLang} setUiLang={sess.setUiLang} freeEdit={sess.isAdmin} ownCode={pro ? ownCode : undefined}>
      <Root banner={banner} />
    </AppProvider>
  );
}

/** The family's own activities become words, with a pictogram from the offline library when one matches. */
async function customWords(texts: string[], lang: Lang): Promise<CustomWord[]> {
  if (!texts.length) return [];
  const stamp = Date.now().toString(36);
  let index: Awaited<ReturnType<typeof loadPictoLibrary>> | null = null;
  try {
    index = await Promise.race([loadPictoLibrary(), new Promise<null>((r) => setTimeout(() => r(null), 8000))]);
  } catch {
    index = null;
  }
  const out = [];
  for (const [i, text] of texts.entries()) {
    let symbol: SymbolRef | undefined;
    let credit: string | undefined;
    if (index) {
      const id = exactPicto(index, text) ?? searchPictos(index, text, lang, 1)[0];
      if (id !== undefined) symbol = await pictoRef(id).catch(() => undefined);
      if (id !== undefined && symbol) credit = await pictoCredit(id).catch(() => undefined);
    }
    out.push({ id: `c_${stamp}${i}`, label: text, symbol, credit });
  }
  return out;
}

const s = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  // The "?" beside a question: round, big enough for a finger.
  helpBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: C.accent, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  helpMark: { fontSize: 20, fontWeight: '800', color: C.accent, lineHeight: 24 },
  helpHead: { fontSize: 13, fontWeight: '800', color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  helpLine: { fontSize: 16, lineHeight: 23, color: C.text },
  helpGuide: { gap: 8, backgroundColor: C.surfaceAlt, borderRadius: radius.md, padding: 12 },
  helpGuideTitle: { flexShrink: 1, fontSize: 15, fontWeight: '800', color: C.text },
  part: { textAlign: 'center', fontSize: 13, fontWeight: '800', color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  label: { fontSize: 13, color: C.textMuted, fontWeight: '700' },
  question: { fontSize: 18, fontWeight: '600', marginTop: 6, textAlign: 'center' },
  note: { color: C.textMuted, fontSize: 14, textAlign: 'center' },
  over: { textAlign: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11, minHeight: 56 },
  rowMark: { width: 24 },
  card: { width: 186, minHeight: 112, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 34, paddingBottom: 22 },
  cardWide: { width: 250 },
  badge: { backgroundColor: C.successSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: C.success, fontSize: 12, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  chip: {
    width: 92,
    alignItems: 'center',
    gap: 4,
    padding: 6,
    borderRadius: radius.md,
    borderWidth: 2.5,
    borderColor: C.surface,
    backgroundColor: C.surface,
  },
  chipOn: { borderColor: C.accent },
  chipText: { fontSize: 13, fontWeight: '600', color: C.text },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.accentSoft, borderRadius: 16, paddingHorizontal: 12, minHeight: 34 },
  input: {
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: 48,
    fontSize: 17,
    color: C.text,
    backgroundColor: C.surface,
  },
  lookRow: { flexDirection: 'row', gap: 10, justifyContent: 'center', padding: 12, borderRadius: radius.md, backgroundColor: C.surface, alignSelf: 'center' },
  lookCard: { width: 96, height: 104, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 4 },
  review: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  reviewRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 8 },
  mini: { gap: 3, alignSelf: 'center', padding: 10, backgroundColor: C.surface, borderRadius: radius.md, direction: 'ltr' },
  miniCell: { width: 18, height: 14, borderRadius: 3, borderWidth: 1 },
  tryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.successSoft,
    borderColor: '#6CE9A6',
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
  },
  tryText: { flex: 1, fontWeight: '700', fontSize: 15, color: C.success },
});
