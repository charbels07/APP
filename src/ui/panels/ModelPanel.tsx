import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { parseSentence } from '../../lib/parseSentence';
import { folderStrings } from '../../i18n/folders';
import { strings } from '../../i18n/ui';
import { useApp } from '../../state/AppState';
import { Btn, Field, Section, Segmented } from '../common';
import { Icon } from '../Icon';
import { C, radius } from '../theme';
import { VoiceButton } from '../VoiceButton';

/**
 * Partner modelling (spec §29 "je modèle"): dictate a sentence and watch the app
 * press each word on the board, or record a demonstration and replay it.
 * The window of the magnifying glass (ToolsPanel).
 */
export function ModelBody() {
  const app = useApp();
  const { t, profile, lang } = app;
  const [text, setText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // Showing a sentence on the board is open to everyone. Recording a demonstration and deleting
  // one change what the family keeps: outside caregiver mode, the code first.
  const here = app.overlay?.kind === 'model' ? app.overlay : null;
  const adult = app.editMode || app.freeEdit || !!here?.adult;

  const f = folderStrings(profile.settings.uiLang);
  // Two ways to see a sentence on the board (owner's request, 1 December 2026): the app presses
  // every word and the sentence fills by itself; or one word is lit at a time and waits for the
  // person's own touch, which puts it in the sentence.
  const showAll = (sentence: string) => {
    const steps = parseSentence(profile, sentence, lang);
    if (steps.length) app.playSteps(steps, { speakAtEnd: true });
  };
  const showStep = (sentence: string) => {
    const steps = parseSentence(profile, sentence, lang);
    if (steps.length) app.startGuided(steps);
  };

  return (
    <>
      <Section title={t.dictate}>
        <Text style={styles.note}>{t.dictateHint}</Text>
        {/* What is heard is written in the field: the way to show it is then chosen. */}
        <VoiceButton lang={lang} onPartial={setText} onFinal={setText} />
        <View style={styles.row}>
          <View style={styles.grow}>
            <Field
              label={t.orType}
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => text.trim() && showAll(text)}
              placeholder={strings(lang).modelExample}
              returnKeyType="go"
              style={lang === 'ar' ? { textAlign: 'right' } : undefined}
            />
          </View>
          <Btn kind="danger" icon="trash" label={t.clear} disabled={!text} onPress={() => setText('')} />
        </View>
        <View style={styles.row}>
          <Btn kind="primary" icon="pointer" label={f.showAll} disabled={!text.trim()} onPress={() => showAll(text)} style={styles.grow} />
          <Btn kind="primary" icon="target" label={f.showStep} disabled={!text.trim()} onPress={() => showStep(text)} style={styles.grow} />
        </View>
      </Section>

      <Section title={t.demos}>
        <Btn
          kind="danger"
          icon="record"
          label={t.recordDemo}
          onPress={() => (adult ? app.startRecording() : app.setOverlay({ kind: 'pin', then: { kind: 'recordDemo' }, back: here ?? { kind: 'model' } }))}
        />
        <Text style={styles.note}>{t.recordHint}</Text>
        {profile.demos.length === 0 && <Text style={styles.note}>{t.noDemos}</Text>}
        {profile.demos.map((d) => (
          <View key={d.id} style={styles.demo}>
            <Icon name="pointer" size={22} color={C.textMuted} />
            <Text style={styles.demoTitle} numberOfLines={2}>
              {d.title}
            </Text>
            <Btn small kind="primary" icon="play" label={t.replay} onPress={() => app.playSteps(d.steps)} />
            <Btn
              small
              kind="danger"
              icon="trash"
              label={confirmDelete === d.id ? '?' : undefined}
              accessibilityLabel={t.remove}
              onPress={() => {
                if (!adult) return app.setOverlay({ kind: 'pin', then: { kind: 'model', adult: true, back: here?.back }, back: here ?? { kind: 'model' } });
                if (confirmDelete !== d.id) return setConfirmDelete(d.id);
                app.update((p) => void (p.demos = p.demos.filter((x) => x.id !== d.id)));
              }}
            />
          </View>
        ))}
        <Text style={styles.label}>{t.speed}</Text>
        <Segmented
          value={String(profile.settings.modelPace ?? 1)}
          onChange={(v) => app.update((p) => void (p.settings.modelPace = Number(v)))}
          options={[
            { value: '1.6', label: t.slow },
            { value: '1', label: t.normal },
            { value: '0.6', label: t.fast },
          ]}
        />
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13, color: C.textMuted },
  warn: { backgroundColor: C.editSoft, padding: 10, borderRadius: radius.md, color: C.edit },
  label: { fontSize: 14, fontWeight: '700', color: C.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' },
  grow: { flexGrow: 1, flexBasis: 240, minWidth: 0 },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: radius.md,
    backgroundColor: C.surfaceAlt,
  },
  demoTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: C.text },
});
