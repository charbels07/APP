import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { NavLangContext } from '../state/Session';
import { Icon, type IconName } from './Icon';
import { C, radius } from './theme';
import { checked, pressed as pressedState } from './a11y';
import { touched } from '../lib/caregiverCode';

/**
 * Arabic navigation: menus read right to left (header, switches, fields, guide rows).
 * The boards are never mirrored: word positions are the child's motor plan.
 */
export function useNavRtl(): boolean {
  return useContext(NavLangContext) === 'ar';
}
const RIGHT = { textAlign: 'right' as const, writingDirection: 'rtl' as const };

const CLOSE = { fr: 'Fermer', en: 'Close', ar: 'إغلاق' } as const;
const BACK = { fr: 'Retour', en: 'Back', ar: 'رجوع' } as const;

/** The panels open at the moment, the last one on top (only that one answers Escape). */
const openPanels: (() => void)[] = [];

/** In a browser: the last control that had the focus outside any panel (where to go back when one closes). */
let lastOutside: HTMLElement | null = null;
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement | null;
    if (el && !el.closest?.('[role="dialog"]')) lastOutside = el;
  });
}

/**
 * In a browser, a panel behaves like a dialog for the keyboard and for screen readers:
 * the focus goes into it, Escape closes it, what lies behind it (the board) cannot be reached
 * with Tab while it is open, and the focus goes back where it was afterwards.
 * The universal bar is outside, so it stays reachable.
 */
export function useDialog(onClose: (() => void) | undefined, /** What lies behind, when it is not what comes before the panel (the guide's tour). */ covers?: () => unknown) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const node = ref.current as unknown as HTMLElement | null;
    const before = lastOutside;
    const behind: Element[] = [];
    const cover = (s: Element) => {
      if (s.hasAttribute('inert')) return;
      s.setAttribute('inert', '');
      behind.push(s);
    };
    if (covers) {
      const s = covers() as Element | undefined;
      if (s) cover(s);
    } else for (let s = node?.parentElement?.previousElementSibling; s; s = s.previousElementSibling) cover(s);
    // A field that asks for the focus itself (search, keyboard) keeps it.
    const t = setTimeout(() => {
      if (node && !node.contains(document.activeElement)) node.focus();
    }, 0);
    const me = () => close.current?.();
    openPanels.push(me);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openPanels[openPanels.length - 1] === me) me();
    };
    // In the capture phase: a text field handles Escape itself and would hide it from us.
    document.addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey, true);
      openPanels.splice(openPanels.indexOf(me), 1);
      for (const s of behind) s.removeAttribute('inert');
      if (before?.isConnected) before.focus();
    };
  }, []);
  return ref;
}

/** Given by a panel to what it holds: freeze its scrolling (true) while a finger draws inside. */
export const PanelScrollLock = createContext<(locked: boolean) => void>(() => {});

export function Panel({
  title,
  onClose,
  children,
  maxWidth = 760,
  tone = 'default',
  headerRight,
  scroll = true,
  scrollLocked,
  footer,
  pinned,
  onBack,
  hideTitle,
}: {
  title: string;
  /** The title is not written (a screen reader still gets it as the window's name). */
  hideTitle?: boolean;
  /**
   * Not given: the panel cannot be closed (no cross, Escape and a touch beside do nothing). Only
   * for the first choice of the caregiver code; the bar, and Help on it, stay reachable.
   */
  onClose?: () => void;
  /**
   * The panel was opened from another panel: "Back" returns there (Escape and a touch beside
   * the panel too), while the cross still closes everything.
   */
  onBack?: () => void;
  children: React.ReactNode;
  maxWidth?: number;
  tone?: 'default' | 'help' | 'edit';
  headerRight?: React.ReactNode;
  scroll?: boolean;
  /** Freeze scrolling (e.g. while a finger draws inside the panel). */
  scrollLocked?: boolean;
  /** Stays visible under the scrolling part (the Save bar of the settings). */
  footer?: React.ReactNode;
  /** Stays visible above the scrolling part (the preview of a character being made). */
  pinned?: React.ReactNode;
}) {
  const headerBg = tone === 'help' ? C.helpSoft : tone === 'edit' ? C.editSoft : C.surface;
  const rtl = useNavRtl();
  const navLang = useContext(NavLangContext);
  const dialog = useDialog(onBack ?? onClose);
  const narrow = useWindowDimensions().width < 480;
  const [heldByChild, setHeldByChild] = useState(false);
  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onBack ?? onClose} accessible={false} tabIndex={-1} />
      <View ref={dialog} style={[styles.panel, { maxWidth }]} role="dialog" aria-label={title} tabIndex={-1}>
        <View style={[styles.panelHeader, rtl && styles.headerRtl, onBack && (rtl ? { paddingRight: 6 } : { paddingLeft: 6 }), { backgroundColor: headerBg }]}>
          {onBack ? (
            <Pressable onPress={onBack} style={({ pressed }) => [styles.backBtn, rtl && { flexDirection: 'row-reverse' }, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={BACK[navLang]}>
              <Icon name={rtl ? 'chevronRight' : 'chevronLeft'} size={22} color={C.text} />
              <Text style={styles.backText}>{BACK[navLang]}</Text>
            </Pressable>
          ) : null}
          <Text style={[styles.panelTitle, narrow && title.length > 14 && styles.panelTitleLong, rtl && RIGHT]} numberOfLines={2}>
            {hideTitle ? '' : title}
          </Text>
          {headerRight}
          {onClose ? (
            <Pressable onPress={onClose} style={styles.closeBtn} accessibilityRole="button" accessibilityLabel={CLOSE[navLang]}>
              <Icon name="x" size={24} />
            </Pressable>
          ) : (
            <View style={{ width: 12 }} />
          )}
        </View>
        {pinned ? <View style={styles.panelPinned}>{pinned}</View> : null}
        {scroll ? (
          <ScrollView contentContainerStyle={styles.panelBody} keyboardShouldPersistTaps="handled" scrollEnabled={!scrollLocked && !heldByChild}>
            <PanelScrollLock.Provider value={setHeldByChild}>{children}</PanelScrollLock.Provider>
          </ScrollView>
        ) : (
          <View style={[styles.panelBody, { flex: 1 }]}>{children}</View>
        )}
        {footer ? <View style={styles.panelFooter}>{footer}</View> : null}
      </View>
    </View>
  );
}

type BtnKind = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';

export function Btn({
  label,
  icon,
  onPress,
  kind = 'secondary',
  small,
  disabled,
  style,
  accessibilityLabel,
  selected,
}: {
  /** For a button that stays on (a choice): said to screen readers as pressed / not pressed. */
  selected?: boolean;
  label?: string;
  icon?: IconName;
  onPress: () => void;
  kind?: BtnKind;
  small?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const palette: Record<BtnKind, { bg: string; fg: string; border: string }> = {
    primary: { bg: C.accent, fg: '#fff', border: C.accent },
    secondary: { bg: C.surface, fg: C.text, border: C.border },
    danger: { bg: C.surface, fg: C.help, border: '#F4B4AE' },
    ghost: { bg: 'transparent', fg: C.text, border: 'transparent' },
    success: { bg: C.success, fg: '#fff', border: C.success },
  };
  const p = palette[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      {...(selected !== undefined ? pressedState(selected) : null)}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: p.bg, borderColor: p.border, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      {icon && <View style={{ flexShrink: 0 }}><Icon name={icon} size={small ? 18 : 20} color={p.fg} /></View>}
      {label ? <Text style={[styles.btnText, { flexShrink: 1 }, small && { fontSize: 14 }, { color: p.fg }]}>{label}</Text> : null}
    </Pressable>
  );
}

export function Toggle({ label, value, onChange, note }: { label: string; value: boolean; onChange: (v: boolean) => void; note?: string }) {
  const rtl = useNavRtl();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      style={[styles.row, rtl && { flexDirection: 'row-reverse' }]}
      accessibilityRole="switch"
      {...checked(value)}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, rtl && RIGHT]}>{label}</Text>
        {note ? <Text style={[styles.note, rtl && RIGHT]}>{note}</Text> : null}
      </View>
      <View style={[styles.switch, value && styles.switchOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const rtl = useNavRtl();
  const narrow = useWindowDimensions().width < 480;
  return (
    <View style={[styles.segmented, rtl && { flexDirection: 'row-reverse' }]} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            style={[styles.segment, narrow && { paddingHorizontal: 7 }, active && styles.segmentActive]}
            accessibilityRole="radio"
            {...checked(active)}
          >
            <Text style={[styles.segmentText, narrow && { fontSize: 14 }, active && styles.segmentTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const rtl = useNavRtl();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, rtl && RIGHT]}>{title}</Text>
      {children}
    </View>
  );
}

export function Field(props: TextInputProps & { label?: string }) {
  const { label, style, onChangeText, ...rest } = props;
  const rtl = useNavRtl();
  return (
    <View style={{ gap: 4 }}>
      {label ? <Text style={[styles.fieldLabel, rtl && RIGHT]}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={C.placeholder}
        style={[styles.input, rtl && { textAlign: 'right' }, style]}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        {...rest}
        // Typing counts as a touch (a tablet's own keyboard sends nothing else to the app):
        // caregiver mode does not close under someone who is writing.
        onChangeText={(v) => {
          touched();
          onChangeText?.(v);
        }}
      />
    </View>
  );
}

export const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: C.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    zIndex: 50,
  },
  panel: {
    width: '100%',
    maxHeight: '100%',
    backgroundColor: C.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 6,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 8,
  },
  headerRtl: { flexDirection: 'row-reverse', paddingLeft: 6, paddingRight: 18 },
  panelTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: C.text },
  /** A phone: a long title is written smaller, on two lines at most, never cut. */
  panelTitleLong: { fontSize: 17, lineHeight: 21 },
  closeBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 48, paddingHorizontal: 8, marginRight: 4, borderRadius: radius.md },
  backText: { fontSize: 16, fontWeight: '700', color: C.text },
  panelBody: { padding: 18, gap: 14 },
  panelPinned: { borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.surface, paddingHorizontal: 12, paddingVertical: 8 },
  panelFooter: { borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.surface, paddingHorizontal: 16, paddingVertical: 10 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  btnSmall: { minHeight: 40, paddingHorizontal: 12 },
  btnText: { fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 48 },
  rowLabel: { fontSize: 16, color: C.text },
  note: { fontSize: 13, color: C.textMuted, marginTop: 2 },
  switch: { width: 50, height: 30, borderRadius: 15, backgroundColor: C.inputBorder, padding: 3 },
  switchOn: { backgroundColor: C.accent },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  knobOn: { transform: [{ translateX: 20 }] },
  segmented: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: C.surfaceAlt,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  segment: { paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', borderRadius: radius.sm, flexGrow: 1, alignItems: 'center' },
  segmentActive: { backgroundColor: C.surface, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 1 },
  segmentText: { fontSize: 15, color: C.textMuted, fontWeight: '600' },
  segmentTextActive: { color: C.accent },
  section: { gap: 8, paddingBottom: 6 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  fieldLabel: { fontSize: 13, color: C.textMuted, fontWeight: '600' },
  input: {
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: 46,
    fontSize: 17,
    color: C.text,
    backgroundColor: C.surface,
  },
});
