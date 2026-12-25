/** Frame of the screens before the board: the language on top, the page in the middle, back / progress / next at the bottom. */
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { G, Path, Rect } from 'react-native-svg';
import type { UiLang } from '../../model/types';
import { useSession } from '../../state/Session';
import { Icon } from '../Icon';
import { C, radius } from '../theme';
import { checked } from '../a11y';
import { SlideContext, justSlid, slideWay } from './PageSlide';

/** The calm background of these pages. */
export const START_BG = '#E6EEF5';

export const RIGHT: TextStyle = { textAlign: 'right', writingDirection: 'rtl' };

/** Text that follows the navigation direction (right-aligned in Arabic). */
export function T({ style, children, ...rest }: React.ComponentProps<typeof Text> & { style?: StyleProp<TextStyle> }) {
  const rtl = useSession().uiLang === 'ar';
  // Centred texts stay centred in Arabic; the others read from the right.
  const centred = StyleSheet.flatten(style)?.textAlign === 'center';
  return (
    <Text style={[st.text, style, rtl && (centred ? { writingDirection: 'rtl' } : RIGHT)]} {...rest}>
      {children}
    </Text>
  );
}

export function useRtl() {
  return useSession().uiLang === 'ar';
}

const LANGS: { l: UiLang; label: string }[] = [
  { l: 'fr', label: 'FR' },
  { l: 'en', label: 'EN' },
  { l: 'ar', label: 'ع' },
];

export function LangSwitch() {
  const { uiLang, setUiLang, s } = useSession();
  return (
    <View style={st.lang} accessibilityRole="radiogroup" accessibilityLabel={s.navLanguage}>
      <Icon name="globe" size={18} color={C.textMuted} />
      {LANGS.map(({ l, label }) => (
        <Pressable
          key={l}
          onPress={() => setUiLang(l)}
          style={[st.langBtn, uiLang === l && st.langOn]}
          accessibilityRole="radio"
          {...checked(uiLang === l)}
          accessibilityLabel={{ fr: 'Français', en: 'English', ar: 'العربية' }[l]}
        >
          <Text style={[st.langText, uiLang === l && { color: C.accent }]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// The bird of the "Dālt AAC" logo (assets/brand/dalt-aac-logo.svg; the icons: npm run build:logo).
const LOGO_BIRD =
  'M 925.324219 156.964844 C 749.339844 91.210938 436.054688 135.691406 242.664062 315.542969 C 196.25 292.335938 149.839844 243.988281 105.359375 243.988281 C 72.484375 243.988281 33.804688 261.394531 3.832031 278.796875 C 1.898438 280.085938 2.542969 280.988281 5.765625 281.503906 C 72.484375 283.246094 115.027344 331.011719 163.375 379.359375 C 211.722656 427.707031 256.203125 447.046875 345.160156 476.054688 C 554.019531 545.671875 681.65625 605.625 824.761719 711.988281 C 768.679688 652.035156 683.589844 595.953125 662.316406 526.335938 C 619.769531 392.898438 747.40625 261.394531 927.257812 168.566406 C 933.703125 164.699219 933.058594 160.832031 925.324219 156.964844 Z M 738.898438 213.046875 C 749.339844 213.046875 749.339844 216.914062 744.121094 222.714844 C 637.078125 331.011719 603.140625 412.234375 627.941406 508.929688 C 629.246094 518.597656 621.414062 520.53125 610.972656 514.730469 C 522.207031 476.054688 412.554688 412.234375 323.792969 360.019531 C 295.074219 342.617188 300.292969 329.078125 323.792969 317.476562 C 441.273438 261.394531 587.476562 224.648438 738.898438 213.046875 Z M 738.898438 213.046875';
const LOGO_WING =
  'M 536.613281 0.320312 C 366.433594 40.929688 227.195312 166.632812 220.425781 290.402344 C 219.78125 300.714844 222.035156 303.9375 227.195312 300.070312 C 283.277344 253.65625 345.160156 216.914062 407.042969 191.773438 C 436.054688 114.417969 490.203125 42.863281 536.613281 0.320312 Z M 536.613281 0.320312';

/** The app's mark: the logo's bird on its dark blue tile. */
export function Logo({ size = 72 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="150 30 1200 1200">
      <Rect x={150} y={30} width={1200} height={1200} rx={240} fill="#32344B" />
      <G transform="translate(283 273)">
        <Path d={LOGO_BIRD} fill="#F6ECD2" fillRule="evenodd" />
        <Path d={LOGO_WING} fill="#E59412" />
      </G>
    </Svg>
  );
}

/** The arrow of the bottom bar: a line and an open triangle, pointing the way the pages go. */
function BigArrow({ left }: { left: boolean }) {
  return (
    <Svg width={34} height={23} viewBox="0 0 38 26" style={left ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d="M2 13 H19 M19 3 L35 13 L19 23 Z" stroke={C.accent} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function BarButton({ side, label, onPress, disabled }: { side: 'back' | 'next'; label: string; onPress: () => void; disabled?: boolean }) {
  const rtl = useRtl();
  const back = side === 'back';
  const text = (
    <Text style={[st.barText, { textAlign: back !== rtl ? 'left' : 'right' }]} numberOfLines={3}>
      {label}
    </Text>
  );
  return (
    <Pressable
      onPress={() => {
        if (justSlid()) return;
        slideWay(back ? -1 : 1);
        onPress();
      }}
      disabled={disabled}
      style={({ pressed }) => [st.barBtn, rtl && st.rev, { opacity: disabled ? 0.4 : pressed ? 0.6 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {!back && text}
      <View style={{ flexShrink: 0 }}>
        <BigArrow left={back !== rtl} />
      </View>
      {back && text}
    </Pressable>
  );
}

// Where the progress line stood on the page before: it grows from there.
let lastProgress = 0;
export const progressNow = () => lastProgress;

/** How far the person is, drawn only (the pages that count their steps also write it). */
function ProgressLine({ value }: { value: number }) {
  const rtl = useRtl();
  const [shown] = useState(() => new Animated.Value(lastProgress));
  useEffect(() => {
    lastProgress = value;
    const run = Animated.timing(shown, { toValue: value, duration: 340, useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, [shown, value]);
  return (
    <View style={[st.track, rtl && { alignItems: 'flex-end' }]} aria-hidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[st.fill, { width: shown.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
    </View>
  );
}

/**
 * A page before the board: the question in the middle of a calm page, and a bar that never moves at
 * the bottom (back, how far one is, next). The page itself slides (`PageSlide`).
 */
export function StartLayout({
  title,
  onBack,
  next,
  progress,
  error,
  children,
  pinned,
  maxWidth = 560,
}: {
  title?: string;
  onBack?: () => void;
  /** The page's main action, as the arrow of the bar. */
  next?: { label: string; onPress: () => void; disabled?: boolean };
  /** 0 to 1: how far in the journey. */
  progress?: number;
  /** What stops the person: said just above the bar, always in view (the page itself can be long). */
  error?: string | null;
  children: React.ReactNode;
  /** Stays in view above the page while it scrolls (the preview of a character being made). */
  pinned?: React.ReactNode;
  maxWidth?: number;
}) {
  const { s } = useSession();
  const rtl = useRtl();
  const slide = useContext(SlideContext);
  const page = useRef<React.ComponentRef<typeof View>>(null);
  // The page came by a slide: the keyboard starts at its top, not at the end of the page before.
  const { arrived, leaving } = slide;
  useEffect(() => {
    if (!arrived || leaving || Platform.OS !== 'web') return;
    (page.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true });
    // Once, when the page arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const still = leaving ? { opacity: 0 } : null;
  return (
    <SafeAreaView style={[st.root, slide.hosted && { backgroundColor: 'transparent' }]} edges={['top', 'bottom', 'left', 'right']}>
      <View style={[st.top, rtl && st.rev, still]}>
        <View />
        <LangSwitch />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {pinned && !leaving ? <View style={st.pinned}>{pinned}</View> : null}
        <Animated.View style={{ flex: 1, transform: slide.shifts.map((translateX) => ({ translateX })) }}>
          <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled">
            <View ref={page} style={[st.page, { maxWidth }]} {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : null)}>
              {title ? <T style={st.title} accessibilityRole="header">{title}</T> : null}
              {children}
            </View>
          </ScrollView>
        </Animated.View>
        {error && !leaving ? (
          <View style={st.errorLine}>
            <ErrorText text={error} center />
          </View>
        ) : null}
        {onBack || next || progress !== undefined ? (
          <View style={[st.bottom, rtl && st.rev, still]}>
            <View style={[st.barSide, { alignItems: rtl ? 'flex-end' : 'flex-start' }]}>
              {onBack ? <BarButton side="back" label={s.back} onPress={onBack} /> : null}
            </View>
            {progress !== undefined && !leaving ? <ProgressLine value={progress} /> : <View style={st.trackSpace} />}
            <View style={[st.barSide, { alignItems: rtl ? 'flex-start' : 'flex-end' }]}>
              {next ? <BarButton side="next" {...next} /> : null}
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Fields and buttons: a narrower column in the middle of the page. */
export function Form({ children }: { children: React.ReactNode }) {
  return <View style={st.form}>{children}</View>;
}

/** Wide enough for cards side by side (else they are rows, one under the other). */
export const useCardsBeside = () => useWindowDimensions().width >= 700;

/** The mark of a chosen card. `multi`: an empty square shows that several can be chosen. */
export function CardMark({ on, multi }: { on: boolean; multi?: boolean }) {
  if (!on && !multi) return null;
  return <View style={[st.mark, !on && st.markOff]}>{on ? <Icon name="check" size={22} color={C.accent} strokeWidth={3} /> : null}</View>;
}

/** A big card to touch (a way in, who one is). `selected` given: a choice, confirmed with the arrow. */
export function ChoiceCard({
  icon,
  title,
  text,
  onPress,
  selected,
}: {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  text?: string;
  onPress: () => void;
  selected?: boolean;
}) {
  const rtl = useRtl();
  const beside = useCardsBeside();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [st.choice, beside ? st.choiceTall : [st.choiceRow, rtl && st.rev], selected && st.choiceOn, pressed && { opacity: 0.8 }]}
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      {...(selected !== undefined ? checked(selected) : null)}
      accessibilityLabel={text ? `${title}. ${text}` : title}
    >
      <View style={[st.choiceIcon, beside && st.choiceIconBig]}>
        <Icon name={icon} size={beside ? 38 : 28} color={C.accent} />
      </View>
      <View style={beside ? { gap: 6 } : { flex: 1, gap: 4 }}>
        <T style={[st.choiceTitle, beside && { textAlign: 'center' }]}>{title}</T>
        {text ? <T style={[st.choiceText, beside && { textAlign: 'center' }]}>{text}</T> : null}
      </View>
      {selected !== undefined ? (
        <View style={beside ? [st.corner, rtl ? { left: 10 } : { right: 10 }] : { width: 24 }}>
          <CardMark on={selected} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** Cards side by side on a tablet, one under the other on a phone. */
export function Cards({ children, radio }: { children: React.ReactNode; radio?: string }) {
  const rtl = useRtl();
  const beside = useCardsBeside();
  return (
    <View style={beside ? [st.cards, rtl && st.rev] : { gap: 10 }} {...(radio ? { accessibilityRole: 'radiogroup' as const, accessibilityLabel: radio } : null)}>
      {children}
    </View>
  );
}

/** A link-looking button. */
/** Looks like a link, acts inside the app: a button for keyboards and screen readers
 *  (in a browser, a "link" without an address does not answer the Enter key). */
export function LinkBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={st.link} hitSlop={6}>
      <Text style={st.linkText}>{label}</Text>
    </Pressable>
  );
}

/** Red message under a form. */
export function ErrorText({ text, center }: { text?: string | null; center?: boolean }) {
  if (!text) return null;
  return (
    <T style={[st.error, center && { textAlign: 'center' }]} accessibilityRole="alert">
      {text}
    </T>
  );
}

const shadow = { shadowColor: '#1B2430', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 };

export const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: START_BG },
  rev: { flexDirection: 'row-reverse' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 6, minHeight: 52 },
  lang: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: C.surface, borderRadius: 22, padding: 3, paddingLeft: 10, borderWidth: 1, borderColor: C.border },
  langBtn: { minWidth: 40, minHeight: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  langOn: { backgroundColor: C.accentSoft },
  langText: { fontSize: 15, fontWeight: '700', color: C.textMuted },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  page: { width: '100%', gap: 18, outlineWidth: 0 },
  form: { width: '100%', maxWidth: 440, alignSelf: 'center', gap: 16 },
  // The bar at the bottom: same height and place on every page.
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8, minHeight: 68 },
  pinned: { paddingHorizontal: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  errorLine: { paddingHorizontal: 20, paddingTop: 8 },
  barSide: { flex: 1 },
  barBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, minWidth: 48, paddingHorizontal: 2 },
  barText: { flexShrink: 1, fontSize: 15, lineHeight: 19, fontWeight: '700', color: C.accent },
  track: { width: '16%', maxWidth: 180, height: 12, borderRadius: 6, backgroundColor: '#C3D3E2', overflow: 'hidden' },
  trackSpace: { width: '16%', maxWidth: 180 },
  fill: { height: 12, borderRadius: 6, backgroundColor: '#6F8CAB' },
  text: { fontSize: 16, color: C.text, lineHeight: 23 },
  title: { fontSize: 26, fontWeight: '600', color: C.text, lineHeight: 34, textAlign: 'center' },
  muted: { fontSize: 16, color: C.textMuted, lineHeight: 23, textAlign: 'center' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 },
  /** What the video shows as a card: white, no edge, a soft shadow; a coloured edge once chosen. */
  choice: { borderRadius: radius.sm, borderWidth: 2.5, borderColor: C.surface, backgroundColor: C.surface, ...shadow },
  choiceRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, minHeight: 72 },
  choiceTall: { width: 250, minHeight: 220, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 18, paddingVertical: 24 },
  choiceOn: { borderColor: C.accent },
  choiceIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  choiceIconBig: { width: 80, height: 80, borderRadius: 40 },
  choiceTitle: { fontSize: 18, fontWeight: '700' },
  choiceText: { fontSize: 15, color: C.textMuted, lineHeight: 21 },
  corner: { position: 'absolute', top: 10 },
  mark: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  markOff: { borderWidth: 2, borderColor: C.inputBorder, borderRadius: 6 },
  /** A white sheet for a list or a longer text. */
  sheet: { backgroundColor: C.surface, borderRadius: radius.sm, paddingHorizontal: 16, paddingVertical: 8, ...shadow },
  link: { alignSelf: 'center', minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 },
  linkText: { fontSize: 16, color: C.accent, fontWeight: '600', textAlign: 'center' },
  error: { color: C.help, fontSize: 15, fontWeight: '600' },
  /** Fields of these pages: rounded like the video's. */
  field: { borderRadius: 24, paddingHorizontal: 18 },
});
