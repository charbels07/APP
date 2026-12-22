import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GUIDE, GUIDE_TRACK_INTRO, type GuideTrack } from '../../data/guide';
import { chaptersOf, firstPlace } from '../../data/guideTailored';
import { useApp, useBack } from '../../state/AppState';
import { Btn, Panel, Segmented, useNavRtl } from '../common';
import { PictoCredit } from '../PictoCredits';
import { Icon } from '../Icon';
import { C, radius } from '../theme';

/**
 * The guide's list of chapters, in two tracks (first steps / caregivers & professionals). A chapter is read
 * as a tour of the real screen (`GuideTour`): the overlay's `at` says which step is shown.
 */
export function GuidePanel() {
  const app = useApp();
  const back = useBack();
  const { t, profile, editMode, overlay } = app;
  const ui = profile.settings.uiLang;
  const rtl = useNavRtl();
  const [track, setTrack] = useState<GuideTrack>(editMode ? 'pro' : 'start');
  const read = profile.guide?.read ?? [];
  const chapters = chaptersOf(profile, track);
  const readHere = chapters.filter((c) => read.includes(c.id)).length;
  const guide = overlay?.kind === 'guide' ? overlay : null;
  const opening = guide?.at === undefined;

  // Just opened: the tour starts by itself where nothing was read yet ("Your board" after the set-up,
  // else the very first chapter); otherwise the list. Opening the guide counts as having seen the welcome card.
  useLayoutEffect(() => {
    if (!guide || !opening) return;
    if (!profile.guide?.seen) app.update((d) => void (d.guide = { ...d.guide, seen: true }));
    app.setOverlay({ ...guide, at: firstPlace(profile, editMode) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opening]);

  // Coming back from the tour: the list shows the track that was being read.
  const last = guide?.at?.id;
  useEffect(() => {
    if (last) setTrack(GUIDE.find((c) => c.id === last)?.track ?? 'start');
  }, [last]);

  if (!guide || opening || guide.at) return null;
  return (
    <Panel title={t.guideTitle} onClose={() => app.setOverlay(null)} onBack={back}>
      <Segmented
        value={track}
        onChange={setTrack}
        options={[
          { value: 'start', label: t.guideStart },
          { value: 'pro', label: t.guidePro },
        ]}
      />
      <Text style={[s.intro, ui === 'ar' && s.textRtl]}>{GUIDE_TRACK_INTRO[track][ui]}</Text>
      <Text style={[s.progress, ui === 'ar' && s.textRtl]}>
        {readHere} / {chapters.length} {t.guideRead}
      </Text>
      {chapters.map((c, i) => (
        <Pressable
          key={c.id}
          onPress={() => app.setOverlay({ ...guide, at: { id: c.id, step: 0 } })}
          accessibilityRole="button"
          accessibilityLabel={c.title[ui]}
          style={({ pressed }) => [s.chapter, rtl && s.rowRtl, pressed && { opacity: 0.7 }]}
        >
          <View style={[s.num, read.includes(c.id) && s.numRead]}>
            {read.includes(c.id) ? <Icon name="check" size={16} color="#fff" strokeWidth={3} /> : <Text style={s.numText}>{i + 1}</Text>}
          </View>
          <Icon name={c.icon} size={22} color={C.accent} />
          <Text style={[s.title, rtl && s.textRtl]}>{c.title[ui]}</Text>
          <Icon name={rtl ? 'chevronLeft' : 'chevronRight'} size={20} color={C.textMuted} />
        </Pressable>
      ))}
      {/* The guide is open to the child: on a tablet, a website of the credits asks the caregiver code first. */}
      <PictoCredit lang={ui} onLink={(url) => app.openLink(url, url.replace(/^https?:\/\//, '').split('/')[0])} />
    </Panel>
  );
}

/** Shown once, on the first launch (and once for profiles saved before the guide existed). */
export function WelcomeCard() {
  const app = useApp();
  const { t } = app;
  const rtl = useNavRtl();
  const dismiss = () => app.update((d) => void (d.guide = { ...d.guide, seen: true }));
  return (
    <Panel title={t.welcomeTitle} onClose={dismiss} maxWidth={560}>
      <View style={[s.welcome, rtl && s.rowRtl]}>
        <View style={s.welcomeIcon}>
          <Icon name="book" size={40} color={C.accent} />
        </View>
        <Text style={[s.welcomeText, rtl && s.textRtl]}>{t.welcomeText}</Text>
      </View>
      <View style={[s.actions, rtl && s.rowRtl]}>
        <Btn kind="primary" icon="book" label={t.openGuide} onPress={() => app.setOverlay({ kind: 'guide' })} style={{ flexGrow: 1 }} />
        <Btn label={t.later} onPress={dismiss} />
      </View>
    </Panel>
  );
}

const s = StyleSheet.create({
  intro: { fontSize: 15, color: C.text, lineHeight: 21 },
  rowRtl: { flexDirection: 'row-reverse' },
  textRtl: { textAlign: 'right', writingDirection: 'rtl' },
  progress: { fontSize: 13, color: C.textMuted, fontWeight: '700' },
  chapter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: radius.md,
    backgroundColor: C.surface,
  },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numRead: { backgroundColor: '#12B76A' },
  numText: { fontSize: 14, fontWeight: '800', color: C.text },
  title: { flex: 1, fontSize: 17, fontWeight: '800', color: C.text },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  welcome: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  welcomeIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeText: { flex: 1, fontSize: 16, color: C.text, lineHeight: 23 },
});
