import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CharactersPanel } from './dalt/CharactersPanel';
import { SwitchPanel } from './dalt/SwitchPanel';
import { WordBinPanel } from './panels/WordBinPanel';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QUICK_ZONE } from '../data/defaults';
import { IN_EMBEDDED_PAGE } from '../lib/appLinks';
import { isRtl, label, symbolOf } from '../lib/lexicon';
import { useApp } from '../state/AppState';
import { useBoard } from '../state/BoardContext';
import { useSessionMaybe } from '../state/Session';
import { mustChooseFirst, isAdultPanel } from '../lib/caregiverCode';
import { Btn } from './common';
import { Icon } from './Icon';
import { CaregiverOverlay } from './panels/CaregiverPanels';
import { SettingsScreen } from './settings/SettingsScreen';
import { HelpPanel, PinPanel } from './panels/CommPanels';
import { PaymentPanel } from './Billing';
import { ToolsPanel } from './panels/ToolsPanel';
import { GuidePanel, WelcomeCard } from './panels/GuidePanel';
import { GuideTour } from './GuideTour';
import { tourSpot } from './tourSpots';
import { NewFolderPanel } from './panels/NewFolderPanel';
import { NewTlaPanel } from './panels/NewTlaPanel';
import { NewSequencePanel } from './panels/NewSequencePanel';
import { FolderPeek, SelectionBar, useCurrentBoard } from './panels/EditMenus';
import { editStrings } from '../i18n/edit';
import { BoardScreen } from './screens/BoardScreen';
import { ScheduleScreen } from './screens/ScheduleScreen';
import { TlaScreen } from './screens/TlaScreen';
import { WhiteboardScreen } from './screens/WhiteboardScreen';
import { BigWord } from './BigWord';
import { SentenceStrip } from './SentenceStrip';
import { Seen } from './Seen';
import { SymbolView } from './SymbolView';
import { C, radius } from './theme';
import { TimerCard } from './TimerCard';
import { UniversalBar } from './UniversalBar';
import { NoVoiceNotice } from './VoiceCheck';
import { DeviceFullNotice } from './DeviceFullNotice';
import { CreditsHost, PictoCreditsPanel, type CreditsPage } from './PictoCredits';
import { linkTarget } from '../lib/safety';
import { folderStrings } from '../i18n/folders';
import { AccessProvider } from '../state/access';
import { Scanner } from './Scanner';

/** `banner`: shown above the sentence strip (e.g. the preview's "nothing is saved"). */
export function Root({ banner }: { banner?: React.ReactNode } = {}) {
  const { width, height } = useWindowDimensions();
  const app = useApp();
  const { view, overlay, editMode, t, profile } = app;
  const landscape = width >= height && width >= 700;
  const place = profile.settings.barPlace ?? 'left';
  const barSide = landscape && (place === 'left' || place === 'right');
  const currentBoard = useCurrentBoard();
  const compact = width < 700 || height < 600;
  // A phone: the adults' panels get the room of the banners, which say nothing useful behind them.
  const roomy = compact && !!overlay && overlay.kind !== 'guide' && (overlay.kind === 'pin' || isAdultPanel(overlay));
  // The pictogram credits, opened from a panel (Settings → About, the guide): drawn here, over
  // that panel and beside the bar. Any other panel that opens (Help above all) takes its place.
  const [credits, setCredits] = useState<CreditsPage | null>(null);
  const overlayKind = overlay?.kind;
  useEffect(() => setCredits(null), [overlayKind]);
  // A family's board opened for the first time after its set-up, by a parent, with no caregiver code
  // yet: the keypad comes by itself and stays until the code is chosen. Any panel opened from the bar
  // (Help above all) shows instead, and the keypad is back when it closes; a demonstration plays on
  // the board. At any later opening the board is never covered: the child may be the one opening it.
  const board = useBoard();
  const sess = useSessionMaybe();
  const chooseFirst =
    mustChooseFirst({
      family: !!board,
      manager: !!board?.manager,
      own: !!app.ownCode,
      team: app.freeEdit,
      device: sess?.account?.provider === 'device',
      fresh: !!profile.guide?.openOnStart,
      pin: profile.settings.pin,
    }) &&
    !overlay &&
    !app.playing &&
    !app.recording;

  const content = (
    <View style={styles.content} role="main">
      {view === 'board' && <BoardScreen />}
      {view === 'tla' && <TlaScreen />}
      {view === 'schedule' && <ScheduleScreen />}
      {view === 'whiteboard' && <WhiteboardScreen />}
      {(overlay?.kind === 'search' || overlay?.kind === 'model') && <ToolsPanel />}
      {overlay?.kind === 'newFolder' && <NewFolderPanel board={overlay.board} index={overlay.index} />}
      {overlay?.kind === 'help' && <HelpPanel />}
      {overlay?.kind === 'pin' && <PinPanel />}
      {overlay?.kind === 'payment' && <PaymentPanel />}
      {overlay?.kind === 'newTla' && <NewTlaPanel />}
      {overlay?.kind === 'newSequence' && <NewSequencePanel />}
      {overlay?.kind === 'guide' && <GuidePanel />}
      {overlay?.kind === 'wordBin' && <WordBinPanel />}
      {overlay?.kind === 'characters' && <CharactersPanel />}
      {overlay?.kind === 'daltSwitch' && <SwitchPanel />}
      {overlay?.kind === 'settings' && <SettingsScreen />}
      {overlay?.kind === 'peek' && <FolderPeek folder={overlay.folder} />}
      {overlay?.kind === 'bigWord' && <BigWord concept={overlay.concept} pic={overlay.pic} />}
      {!banner && !overlay && !chooseFirst && !profile.guide?.seen && !editMode && !app.playing && !app.recording && <WelcomeCard />}
      <CaregiverOverlay />
      {chooseFirst && <PinPanel first />}
      {credits && <PictoCreditsPanel {...credits} onClose={() => setCredits(null)} />}
    </View>
  );

  const main = (
    <View ref={tourSpot('main')} style={styles.main}>
      {app.recording && (
        <View style={[styles.banner, styles.recBanner]}>
          <View style={styles.recDot} />
          <Text style={[styles.bannerText, { color: C.help }]} numberOfLines={1}>
            {t.recordingBanner}
          </Text>
          <Btn small label={t.cancel} onPress={() => app.finishRecording(false)} />
          <Btn small kind="primary" icon="check" label={t.saveDemo} onPress={() => app.finishRecording(true)} />
        </View>
      )}
      {app.playing && (
        <View style={[styles.banner, styles.playBanner]}>
          {app.demoCaption?.concept ? (
            <SymbolView symbol={symbolOf(profile, app.demoCaption.concept)} size={34} />
          ) : (
            <Icon name="pointer" size={22} color={C.accent} />
          )}
          <Text style={[styles.bannerText, styles.captionText]} numberOfLines={1}>
            {app.demoCaption?.text ?? t.playingBanner}
          </Text>
          <Btn small kind="primary" icon="pause" label={t.stopDemo} onPress={app.stopPlaying} />
        </View>
      )}
      {/* "One word at a time": the word to touch now; the board waits for the person's own touch. */}
      {app.guided && (
        <View style={[styles.banner, styles.playBanner]} accessibilityLiveRegion="polite">
          <SymbolView symbol={symbolOf(profile, app.guided.concept)} size={34} />
          <Text style={[styles.bannerText, styles.captionText]} numberOfLines={1}>
            {folderStrings(profile.settings.uiLang).guidedTouch(label(profile, app.guided.concept, app.lang))}
          </Text>
          <Btn small kind="primary" icon="pause" label={t.stopDemo} onPress={app.stopGuided} />
        </View>
      )}
      {app.appLaunch && <AppLaunchBanner />}
      {editMode && app.moveSource && (
        <View style={[styles.banner, styles.playBanner]}>
          <Icon name="target" size={22} color={C.accent} />
          <Text style={[styles.bannerText, { color: C.accent }]} numberOfLines={2}>
            {t.moveBanner}
          </Text>
          <Btn small label={t.cancel} onPress={() => app.setMoveSource(null)} />
        </View>
      )}
      {editMode && !roomy && (
        <View ref={tourSpot('edit:banner')} style={styles.editBanner}>
          <Text style={styles.editText} numberOfLines={2}>
            {compact ? t.editBannerShort : t.editBanner}
          </Text>
          {!app.selection && currentBoard && (
            <Btn
              small
              icon={compact ? 'list' : 'check'}
              label={compact ? undefined : editStrings(profile.settings.uiLang).select}
              accessibilityLabel={editStrings(profile.settings.uiLang).selectSeveral}
              onPress={() => app.setSelection({ board: currentBoard, indexes: [] })}
            />
          )}
          <View ref={tourSpot('edit:settings')}>
            <Btn small icon="settings" label={compact ? undefined : t.settings} accessibilityLabel={t.settings} onPress={() => app.setOverlay({ kind: 'settings' })} />
          </View>
          <View ref={tourSpot('edit:print')}>
            <Btn small icon="printer" label={compact ? undefined : t.print} accessibilityLabel={t.print} onPress={() => app.setOverlay({ kind: 'print' })} />
          </View>
          <Seen feature="print" />
          <Btn small kind="primary" icon="check" label={t.exit} onPress={() => app.setEditMode(false)} />
        </View>
      )}
      {editMode && app.selection && <SelectionBar />}
      {!roomy && banner}
      {/* A board that cannot speak says why (no voice on this device for the board's language). */}
      <NoVoiceNotice lang={profile.settings.lang} uiLang={profile.settings.uiLang} closeLabel={t.close} />
      <DeviceFullNotice uiLang={profile.settings.uiLang} />
      <SentenceStrip compact={compact} />
      {profile.settings.quickZone && <QuickZone />}
      {/* Docked above the board: the board shrinks a little, nothing is covered. */}
      <TimerCard />
      {content}
      {/* Switch scanning (Settings → Touch): over the sentence and the board, never over the bar. */}
      <Scanner paused={chooseFirst} />
    </View>
  );

  return (
    <AccessProvider>
      <CreditsHost.Provider value={setCredits}>
        <SafeAreaView
          style={styles.root}
          edges={['top', 'bottom', 'left', 'right']}
          // Every touch is noted (and passed on): caregiver mode turns itself off after 5 minutes without one.
          onStartShouldSetResponderCapture={() => {
            app.noteTouch();
            return false;
          }}
        >
          {/* Where the family put the bar (Settings → Universal bar); on an upright screen a side bar goes under the board. */}
          {barSide ? (
            <View style={{ flex: 1, flexDirection: place === 'right' ? 'row-reverse' : 'row' }}>
              <UniversalBar vertical />
              {main}
            </View>
          ) : (
            <View style={{ flex: 1, flexDirection: place === 'top' ? 'column-reverse' : 'column' }}>
              {main}
              <UniversalBar vertical={false} />
            </View>
          )}
          {/* The guide's tour: over the whole screen, but the bar (Help above all) stays usable. */}
          {overlay?.kind === 'guide' && overlay.at && <GuideTour at={overlay.at} />}
        </SafeAreaView>
      </CreditsHost.Provider>
    </AccessProvider>
  );
}

/** "Opening YouTube… 3" with Cancel / Open now — or, for an app without a link, a notice for the parents. */
function AppLaunchBanner() {
  const app = useApp();
  const { appLaunch, profile, lang, t } = app;
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);
  if (!appLaunch) return null;
  const name = label(profile, appLaunch.concept, lang);
  if (appLaunch.blocked || (!appLaunch.at && appLaunch.url)) {
    return (
      <View style={[styles.banner, appLaunch.blocked ? styles.missingBanner : styles.playBanner]} accessibilityRole="alert">
        <SymbolView symbol={symbolOf(profile, appLaunch.concept)} size={36} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.bannerText, appLaunch.blocked ? { color: C.edit } : styles.captionText]} numberOfLines={2}>
            {appLaunch.blocked ? `${t.appBlocked} ${name}.` : `${name} — ${t.appTapToOpen}`}
          </Text>
          {appLaunch.blocked && (
            <Text style={styles.missingHint} selectable>
              {t.appBlockedHint} {appLaunch.url}
            </Text>
          )}
          {!appLaunch.blocked && IN_EMBEDDED_PAGE && (
            <Text style={styles.missingHint} selectable>
              {t.appDemoHint} {appLaunch.url}
            </Text>
          )}
        </View>
        <Btn small label={appLaunch.blocked ? t.close : t.cancel} onPress={app.cancelAppLaunch} />
        <Btn small kind="primary" icon="external" label={`${t.openNow} ${name}`} onPress={app.openAppNow} />
      </View>
    );
  }
  if (!appLaunch.at) {
    return (
      <View style={[styles.banner, styles.missingBanner]} accessibilityRole="alert">
        <SymbolView symbol={symbolOf(profile, appLaunch.concept)} size={40} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.bannerText, { color: C.edit }]}>
            {name} {t.appMissing}
          </Text>
          <Text style={styles.missingHint}>{t.appMissingHint}</Text>
        </View>
        <Btn small kind="primary" icon="check" label={t.close} onPress={app.cancelAppLaunch} />
      </View>
    );
  }
  const seconds = Math.max(1, Math.ceil((appLaunch.at - now) / 1000));
  // Where the link goes ("youtube.com", "whatsapp"): the adult sees it before it opens.
  const target = linkTarget(appLaunch.url ?? '');
  return (
    <View style={[styles.banner, styles.playBanner]} accessibilityRole="alert">
      <SymbolView symbol={symbolOf(profile, appLaunch.concept)} size={36} />
      <Text style={[styles.bannerText, styles.captionText]} numberOfLines={1}>
        {t.appOpening} {name}… {seconds}
        {target ? `  ·  ${target}` : ''}
      </Text>
      <Btn small label={t.cancel} onPress={app.cancelAppLaunch} />
      <Btn small kind="primary" icon="external" label={t.openNow} onPress={app.openAppNow} />
    </View>
  );
}

/** Fixed zone of urgent / repair messages (spec §7), optional per profile. */
function QuickZone() {
  const app = useApp();
  const { profile, lang } = app;
  return (
    <View style={styles.quick}>
      {QUICK_ZONE.map((id) => (
        <Pressable
          key={id}
          onPress={() => app.touchConcept(id)}
          style={({ pressed }) => [styles.quickBtn, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel={label(profile, id, lang)}
        >
          <SymbolView symbol={symbolOf(profile, id)} size={26} />
          <Text style={[styles.quickText, { writingDirection: isRtl(lang) ? 'rtl' : 'ltr' }]} numberOfLines={1}>
            {label(profile, id, lang)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.rail },
  main: { flex: 1, backgroundColor: C.bg, padding: 8, gap: 8 },
  content: { flex: 1 },
  editBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.editSoft,
    borderColor: '#FEC84B',
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
  },
  editText: { flex: 1, minWidth: 0, color: C.edit, fontWeight: '800', fontSize: 15 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
  },
  bannerText: { flex: 1, fontWeight: '800', fontSize: 15 },
  captionText: { color: C.accent, fontSize: 19 },
  recBanner: { backgroundColor: C.helpSoft, borderColor: '#F4B4AE' },
  playBanner: { backgroundColor: C.accentSoft, borderColor: '#A4C2FF' },
  missingBanner: { backgroundColor: C.editSoft, borderColor: '#FEC84B', paddingVertical: 8 },
  missingHint: { color: C.text, fontSize: 14 },
  recDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: C.help },
  quick: { flexDirection: 'row', gap: 6 },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingHorizontal: 4,
  },
  quickText: { fontSize: 15, fontWeight: '700', color: C.text, flexShrink: 1 },
});
