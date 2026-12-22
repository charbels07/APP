import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect as SvgRect } from 'react-native-svg';
import { GUIDE, type GuideAction } from '../data/guide';
import { spotsOf } from '../data/guideSpots';
import { chaptersOf } from '../data/guideTailored';
import { arrowHead, moveTour, placeAmong, veilPath, visiblePart, type Rect, type TourPlace } from '../lib/guideTour';
import { locate } from '../lib/search';
import type { DemoStep } from '../model/types';
import { useApp, type Overlay } from '../state/AppState';
import { Btn, useDialog, useNavRtl } from './common';
import { Icon } from './Icon';
import { C, radius } from './theme';
import { measureNode, spotNode } from './tourSpots';

/** Chapters that happen in caregiver mode (the code is asked first). */
const NEEDS_CAREGIVER: GuideAction[] = ['settings', 'newTla', 'print'];

/** The example sentence of the "Building a sentence" chapter. */
const EXAMPLE: DemoStep[] = ['i', 'want', 'play'].map((concept) => ({ kind: 'word', concept }));

/** The screen moves under the tour (the timer opens, the tablet turns): what is lit is measured again. */
const MEASURE_EVERY = 500;
const nativeDriver = Platform.OS !== 'web';

interface Seen {
  /** The step these measures were made for. */
  key: string;
  whole: Rect;
  area: Rect;
  lit: Rect[];
  help: Rect | null;
}

const round = (r: Rect, o: Rect): Rect => ({ x: Math.round(r.x - o.x), y: Math.round(r.y - o.y), w: Math.round(r.w), h: Math.round(r.h) });

/**
 * The guide, read on the real screen (owner's request, 22 December 2026, after a TD Snap video): everything is
 * darkened but what the step talks about, an arrow goes from the text to it, with Back, Next and a cross.
 * The bar is darkened too but still works, and Help always stays lit: a child may need it at any moment.
 */
export function GuideTour({ at }: { at: TourPlace }) {
  const app = useApp();
  const { t, profile, editMode, overlay } = app;
  const ui = profile.settings.uiLang;
  const rtl = useNavRtl();
  const { width, height } = useWindowDimensions();
  const guide = overlay?.kind === 'guide' ? overlay : { kind: 'guide' as const };

  const track = GUIDE.find((c) => c.id === at.id)?.track ?? 'start';
  const chapters = useMemo(() => chaptersOf(profile, track), [profile, track]);
  const number = Math.max(0, chapters.findIndex((c) => c.id === at.id));
  const chapter = chapters[number];
  const steps = chapter.steps[ui];
  // "Your board" follows the settings: it may have fewer steps than when it was opened.
  const step = Math.min(at.step, steps.length - 1);
  const lastStep = step === steps.length - 1;
  const order = chapters.map((c) => ({ id: c.id, steps: c.steps[ui].length }));
  const before = moveTour(order, { id: chapter.id, step }, -1);
  const after = moveTour(order, { id: chapter.id, step }, 1);
  const show = (place: TourPlace | null) => app.setOverlay({ ...guide, at: place });
  const close = () => app.setOverlay(null);

  // An open chapter counts as read.
  const read = profile.guide?.read;
  useEffect(() => {
    if (!read?.includes(chapter.id)) app.update((d) => void (d.guide = { ...d.guide, read: [...(d.guide?.read ?? []), chapter.id] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id]);

  const dialog = useDialog(guide.back ? () => app.setOverlay(guide.back!) : close, () => spotNode('main'));

  // ── What is lit, measured on the screen ──
  const layer = useRef<React.ComponentRef<typeof View>>(null);
  const key = `${chapter.id}.${step}`;
  const [seen, setSeen] = useState<Seen | null>(null);
  useEffect(() => {
    let on = true;
    const look = async () => {
      const [whole, main, help] = await Promise.all([measureNode(layer.current), measureNode(spotNode('main')), measureNode(spotNode('bar:help'))]);
      if (!whole || !main) return;
      const area = round(main, whole);
      let lit: Rect[] = [];
      for (const group of spotsOf(chapter.id, step)) {
        const found = await Promise.all(group.map((name) => measureNode(spotNode(name))));
        lit = found.flatMap((r, i) => {
          if (!r) return [];
          const here = round(r, whole);
          // A card may be out of sight on a board that scrolls; the bar is beside the board.
          const part = group[i].startsWith('bar') ? here : visiblePart(here, area);
          return part ? [part] : [];
        });
        if (lit.length) break;
      }
      const next: Seen = { key, whole: { ...round(whole, whole) }, area, lit, help: help && round(help, whole) };
      if (on) setSeen((s) => (JSON.stringify(s) === JSON.stringify(next) ? s : next));
    };
    void look();
    const id = setInterval(() => void look(), MEASURE_EVERY);
    return () => {
      on = false;
      clearInterval(id);
    };
  }, [key, chapter.id, step, width, height, editMode]);

  // ── The text: as wide as it is long to read, then placed beside what is lit ──
  const text = steps[step];
  const wide = text.length > 420 ? 640 : text.length > 180 ? 520 : 440;
  const textW = seen ? Math.min(wide, seen.area.w - 16) : wide;
  const [headH, setHeadH] = useState(0);
  const [footH, setFootH] = useState(0);
  const [body, setBody] = useState<{ key: string; h: number } | null>(null);
  const ready = !!seen && seen.key === key && body?.key === key && headH > 0 && footH > 0;
  const place = seen && ready ? placeAmong(seen.lit, seen.area, { w: textW, h: headH + footH + body.h + 2 }) : null;

  const still = profile.settings.reduceMotion;
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!ready) return;
    if (still) return fade.setValue(1);
    fade.setValue(0);
    const a = Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: nativeDriver });
    a.start();
    return () => a.stop();
  }, [ready, key, still, fade]);

  const run = (action: GuideAction) => {
    // Every panel opened from here keeps the way back to this step ("Back" in its header).
    const here: Overlay = { ...guide, at: { id: chapter.id, step } };
    if (action === 'settings' || action === 'newTla' || action === 'print') {
      if (action === 'newTla') app.openTla();
      const target = { kind: action, back: here };
      // Outside caregiver mode the code comes first, then the panel that was asked.
      return app.setOverlay(editMode ? target : { kind: 'pin', then: target, back: here });
    }
    switch (action) {
      case 'demo':
        app.goHome();
        app.playSteps(EXAMPLE, { speakAtEnd: true });
        return;
      case 'folder': {
        const loc = (locate(profile).get('ball') ?? []).find((l) => l.visible);
        return loc ? app.showMeWhere(loc) : app.setOverlay({ kind: 'search', back: here });
      }
      case 'apps':
        app.goHome();
        app.openFolder('apps');
        return;
      case 'timer':
        app.setOverlay(null);
        app.setTimerOpen(true);
        return;
      case 'tla':
        return app.openTla();
      case 'whiteboard':
        return app.openWhiteboard();
      case 'schedule':
        return app.openSchedule();
      case 'caregiver':
        return app.setOverlay(editMode ? null : { kind: 'pin', back: here });
      default:
        // search, model, help
        return app.setOverlay({ kind: action, back: here });
    }
  };

  const row = rtl ? s.rowRtl : null;
  const right = rtl ? s.textRtl : null;
  const locked = lastStep && chapter.action && NEEDS_CAREGIVER.includes(chapter.action) && !editMode;
  const lit = seen?.key === key ? seen.lit : [];
  const holes = seen ? [...lit, ...(seen.help && !spotsOf(chapter.id, step).some((g) => g[0] === 'bar' || g[0] === 'bar:help') ? [seen.help] : [])] : [];
  const arrow = place?.arrow;
  return (
    <View ref={layer} style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* The board does not answer while the guide is open; the bar beside it does. */}
      {seen && <View style={[s.shield, { left: seen.area.x, top: seen.area.y, width: seen.area.w, height: seen.area.h }]} />}
      {seen && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
          <Svg width={seen.whole.w} height={seen.whole.h}>
            <Path d={veilPath(seen.whole.w, seen.whole.h, holes)} fill="#101828" fillOpacity={0.78} fillRule="evenodd" />
            {lit.map((r, i) => (
              <SvgRect key={i} x={r.x - 4} y={r.y - 4} width={r.w + 8} height={r.h + 8} rx={12} fill="none" stroke="#fff" strokeWidth={2.5} />
            ))}
          </Svg>
        </View>
      )}
      {seen && arrow && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]} pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
          <Svg width={seen.whole.w} height={seen.whole.h}>
            {/* A dark edge under the white line: it is read over a lit card too. */}
            {['#101828', '#fff'].map((color, i) => (
              <Path
                key={color}
                d={`M${arrow.from.x} ${arrow.from.y}Q${arrow.bend.x} ${arrow.bend.y} ${arrow.to.x} ${arrow.to.y}${arrowHead(arrow)}`}
                fill="none"
                stroke={color}
                strokeWidth={i ? 4 : 9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </Svg>
        </Animated.View>
      )}
      <Animated.View
        style={[s.card, { width: textW, opacity: place ? fade : 0 }, place ? { left: place.x, top: place.y, height: place.h } : { left: seen?.area.x ?? 0, top: seen?.area.y ?? 0, height: seen?.area.h ?? height }]}
      >
        <View ref={dialog} style={s.dialog} role="dialog" aria-label={`${t.guideTitle}: ${chapter.title[ui]}`} tabIndex={-1}>
          <View style={[s.head, row, rtl && s.headRtl]} onLayout={(e) => setHeadH(e.nativeEvent.layout.height)}>
            <Icon name={chapter.icon} size={20} color="#fff" />
            <Text style={[s.title, right]}>{chapter.title[ui]}</Text>
            <Text style={s.count}>
              {step + 1} / {steps.length}
            </Text>
            <Pressable onPress={close} style={({ pressed }) => [s.close, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={t.close}>
              <Icon name="x" size={24} color="#fff" />
            </Pressable>
          </View>
          <ScrollView key={key} style={s.scroll} onContentSizeChange={(_, h) => setBody({ key, h })}>
            <View style={s.texts} accessibilityLiveRegion="polite">
              <Text style={[s.text, right]}>{text}</Text>
              {lastStep && chapter.tip && <Text style={[s.tip, right]}>{chapter.tip[ui]}</Text>}
              {locked && <Text style={[s.tip, right]}>{t.guideUnlock}</Text>}
            </View>
          </ScrollView>
          <View style={[s.foot, row]} onLayout={(e) => setFootH(e.nativeEvent.layout.height)}>
            {before && <Btn label={t.back} onPress={() => show(before)} />}
            <Btn label={!after ? t.exit : lastStep ? t.nextChapter : t.guideNext} onPress={() => (after ? show(after) : close())} />
            {lastStep && chapter.action && (
              <Btn
                kind="primary"
                icon={chapter.action === 'demo' ? 'play' : 'pointer'}
                label={chapter.action === 'demo' ? t.showExample : t.tryIt}
                onPress={() => run(chapter.action!)}
              />
            )}
            <View style={{ flex: 1 }} />
            <Pressable onPress={() => show(null)} style={({ pressed }) => [s.list, pressed && { opacity: 0.6 }]} accessibilityRole="button">
              <Text style={s.listText}>{t.guideChapters}</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  shield: { position: 'absolute' },
  rowRtl: { flexDirection: 'row-reverse' },
  textRtl: { textAlign: 'right', writingDirection: 'rtl' },
  card: { position: 'absolute' },
  dialog: { flex: 1, borderRadius: radius.lg, backgroundColor: '#101828', overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4, paddingTop: 4 },
  headRtl: { paddingLeft: 4, paddingRight: 16 },
  title: { flex: 1, paddingVertical: 8, fontSize: 16, fontWeight: '800', color: '#fff' },
  count: { fontSize: 14, fontWeight: '700', color: '#D0D5DD' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  texts: { paddingHorizontal: 16, paddingBottom: 4, gap: 10 },
  text: { fontSize: 17, lineHeight: 25, color: '#fff' },
  tip: { fontSize: 15, lineHeight: 21, color: C.text, backgroundColor: C.accentSoft, padding: 10, borderRadius: radius.md },
  foot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: 12 },
  list: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  listText: { fontSize: 15, fontWeight: '700', color: '#fff', textDecorationLine: 'underline' },
});
