/**
 * The magnifying glass of the universal bar: one panel, two tabs.
 *  - "Find": find a word by typing, saying or drawing it, and see where it is;
 *  - "Write to model": dictate or type a sentence and watch the app press each word, record a demonstration.
 * The tab that is open is the kind of the overlay (`search`, `model`), so the guide and the
 * shortcuts open the right one. "A new word" (a keyboard) was a third tab: removed at the owner's
 * request (1 December 2026); a new word is made from an empty card in caregiver mode.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useApp, useBack } from '../../state/AppState';
import { selected } from '../a11y';
import { Panel, useNavRtl } from '../common';
import { Icon, type IconName } from '../Icon';
import { useSeen } from '../Seen';
import { C, radius } from '../theme';
import { SearchBody } from './CommPanels';
import { ModelBody } from './ModelPanel';

export type Tool = 'search' | 'model';
const TOOLS: { tool: Tool; icon: IconName }[] = [
  { tool: 'search', icon: 'search' },
  { tool: 'model', icon: 'pointer' },
];

export function ToolsPanel({ tool }: { tool: Tool }) {
  const app = useApp();
  const { t } = app;
  const onBack = useBack();
  // Opened from another panel (the guide's "Try it"): the way back follows from one tab to the next.
  const back = app.overlay && 'back' in app.overlay ? app.overlay.back : undefined;
  const rtl = useNavRtl();
  // On a phone the name goes under its icon, on up to three lines.
  const narrow = useWindowDimensions().width < 500;
  // Named by what each one is for: find a word, write a sentence to model.
  const names: Record<Tool, string> = { search: t.toolFind, model: t.toolModel };
  // For the app's team (families who agreed): the tabs were on screen.
  useSeen('search', 'model');
  return (
    <Panel title={t.search} onClose={() => app.setOverlay(null)} onBack={onBack}>
      <View style={[styles.tabs, rtl && { flexDirection: 'row-reverse' }]} accessibilityRole="tablist">
        {TOOLS.map(({ tool: k, icon }) => {
          const on = k === tool;
          return (
            <Pressable
              key={k}
              onPress={() => app.setOverlay(back ? { kind: k, back } : { kind: k })}
              style={({ pressed }) => [styles.tab, narrow && styles.tabNarrow, on && styles.tabOn, pressed && { opacity: 0.75 }]}
              accessibilityRole="tab"
              accessibilityLabel={names[k]}
              {...selected(on)}
            >
              <Icon name={icon} size={20} color={on ? '#fff' : C.text} />
              <Text style={[styles.tabText, narrow && styles.tabTextNarrow, on && { color: '#fff' }]} numberOfLines={narrow ? 3 : 2}>
                {names[k]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {tool === 'search' && <SearchBody />}
      {tool === 'model' && <ModelBody />}
    </Panel>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 6 },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 8,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  tabNarrow: { flexDirection: 'column', gap: 2, paddingHorizontal: 4, paddingVertical: 6, minHeight: 56 },
  tabOn: { backgroundColor: C.accent, borderColor: C.accent },
  tabText: { fontSize: 15, fontWeight: '700', color: C.text, flexShrink: 1, textAlign: 'center' },
  tabTextNarrow: { fontSize: 13, textAlign: 'center' },
});
