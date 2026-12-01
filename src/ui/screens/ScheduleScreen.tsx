import React, { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { isRtl, label, symbolOf } from "../../lib/lexicon";
import { countFeature } from "../../lib/product";
import type { Schedule, ScheduleStep } from "../../model/types";
import { useApp } from "../../state/AppState";
import { Btn, Segmented } from "../common";
import { Icon } from "../Icon";
import { useSeen } from "../Seen";
import { SymbolView } from "../SymbolView";
import { C, radius } from "../theme";
import { MonthView, WeekView } from "./PlansViews";
import { checked } from '../a11y';
import { FolderList } from '../BoardFolders';

export const scheduleTitle = (
  s: Schedule,
  profile: ReturnType<typeof useApp>["profile"],
  lang: ReturnType<typeof useApp>["lang"],
) => s.title || label(profile, s.concept, lang);

/** Visual schedules (spec §15) and First–Then (spec §16). */
export function ScheduleScreen() {
  const app = useApp();
  const { profile, lang, t, editMode } = app;
  // Phone width: a wider "now" card, small buttons, no arrow between the two cards.
  const narrow = useWindowDimensions().width < 500;
  // Height of the row of steps: its pictures take the room that is left.
  const [seqH, setSeqH] = useState(0);
  const stepSize = seqH
    ? Math.round(Math.max(30, Math.min(64, seqH - 110)))
    : 64;
  const [mode, setMode] = useState<"sequence" | "firstThen" | "week" | "month">(
    "sequence",
  );
  const plans = profile.settings.plans ?? { week: false, month: false };
  // A plan turned off in Settings while open: back to the day plan.
  const shown =
    (mode === "week" && !plans.week) || (mode === "month" && !plans.month)
      ? "sequence"
      : mode;
  const dayPlan = shown === "sequence" || shown === "firstThen";
  // For the app's team (families who agreed): "First / Then" was shown; its choice was on screen.
  useEffect(() => {
    if (shown === "firstThen") countFeature("firstThen");
  }, [shown]);
  useSeen("firstThen");
  const schedule =
    profile.schedules.find((s) => s.id === profile.activeSchedule) ??
    profile.schedules[0];

  const setActive = (id: string) =>
    app.update((d) => void (d.activeSchedule = id));
  const toggleDone = (stepId: string) =>
    app.update((d) => {
      const s = d.schedules.find((x) => x.id === schedule?.id);
      const st = s?.steps.find((x) => x.id === stepId);
      if (st) st.done = !st.done;
    });
  const resetAll = () =>
    app.update((d) => {
      const s = d.schedules.find((x) => x.id === schedule?.id);
      s?.steps.forEach((st) => (st.done = false));
    });
  // A new sequence: its topic first, the app proposes the steps (like a new activity board).
  const newSchedule = () =>
    app.setOverlay({ kind: "newSequence", folder: folder ?? undefined });
  // No sequence is shown until one is chosen in the list; a sequence just made opens by itself.
  const [opened, setOpened] = useState(false);
  const [folder, setFolder] = useState<string | null>(null);
  const count = profile.schedules.length;
  const countBefore = useRef(count);
  useEffect(() => {
    if (count > countBefore.current) setOpened(true);
    countBefore.current = count;
  }, [count]);

  const steps = schedule?.steps ?? [];
  const currentIndex = steps.findIndex((s) => !s.done);
  const current = currentIndex >= 0 ? steps[currentIndex] : undefined;
  const next =
    currentIndex >= 0
      ? steps.slice(currentIndex + 1).find((s) => !s.done)
      : undefined;

  const firstId = profile.firstThen?.first ?? current?.concept;
  const thenId = profile.firstThen?.then ?? next?.concept;
  const pickFirstThen = (slot: "first" | "then") =>
    app.setOverlay({
      kind: "picker",
      onPick: (conceptId) => {
        app.update((d) => {
          d.firstThen = { ...(d.firstThen ?? {}), [slot]: conceptId };
        });
        app.setOverlay(null);
      },
    });

  return (
    <View style={{ flex: 1, gap: 8 }}>
      <View style={styles.header}>
        {/* A sequence is open: the way back to the list, its name, and its tools in caregiver mode. */}
        {shown === "sequence" && opened && schedule && (
          <>
            <Pressable
              onPress={() => setOpened(false)}
              style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
              accessibilityRole="button"
              accessibilityLabel={t.back}
            >
              <Icon name="chevronLeft" size={26} />
              <Text style={styles.backText}>{t.back}</Text>
            </Pressable>
            <SymbolView symbol={symbolOf(profile, schedule.concept)} size={30} />
            <Text style={styles.seqTitle} numberOfLines={1}>
              {scheduleTitle(schedule, profile, lang)}
            </Text>
            {editMode && (
              <Btn
                small
                icon="pencil"
                label={t.editSchedule}
                onPress={() =>
                  app.setOverlay({ kind: "scheduleEditor", id: schedule.id })
                }
              />
            )}
          </>
        )}
        <View style={{ flex: 1 }} />
        <View style={{ minWidth: 260 }}>
          <Segmented
            value={shown}
            onChange={setMode}
            options={[
              { value: "sequence", label: t.sequence },
              { value: "firstThen", label: t.firstThen },
              ...(plans.week
                ? [{ value: "week" as const, label: t.weekPlan }]
                : []),
              ...(plans.month
                ? [{ value: "month" as const, label: t.monthPlan }]
                : []),
            ]}
          />
        </View>
        {dayPlan && (shown === "firstThen" || opened) && (
          <Btn
            small
            icon="undo"
            accessibilityLabel={t.resetSchedule}
            onPress={resetAll}
          />
        )}
      </View>

      {shown === "week" ? (
        <WeekView />
      ) : shown === "month" ? (
        <MonthView />
      ) : shown === "firstThen" ? (
        <View style={styles.bigRow}>
          <BigCard
            heading={t.first}
            conceptId={firstId}
            tone="now"
            onPress={() =>
              editMode
                ? pickFirstThen("first")
                : firstId && app.speakConcept(firstId)
            }
            hint={editMode ? t.tapToChoose : undefined}
            narrow={narrow}
          />
          {!narrow && <Icon name="chevronRight" size={48} color={C.textMuted} />}
          <BigCard
            heading={t.then}
            conceptId={thenId}
            tone="next"
            onPress={() =>
              editMode
                ? pickFirstThen("then")
                : thenId && app.speakConcept(thenId)
            }
            hint={editMode ? t.tapToChoose : undefined}
            narrow={narrow}
          />
          {editMode && profile.firstThen && (
            <Btn
              small
              icon="calendar"
              accessibilityLabel={t.schedule}
              onPress={() => app.update((d) => void delete d.firstThen)}
            />
          )}
        </View>
      ) : !opened ? (
        // Nothing is open yet: the folders and the sequences' names (owner's request, 1 December 2026).
        <FolderList
          kind="schedule"
          items={profile.schedules.map((s) => ({
            id: s.id,
            title: scheduleTitle(s, profile, lang),
            symbol: symbolOf(profile, s.concept),
          }))}
          onOpen={(id) => {
            setActive(id);
            setOpened(true);
          }}
          folder={folder}
          onFolder={setFolder}
          empty={t.noSequence}
          actions={
            editMode ? (
              <Btn small icon="plus" label={t.newSchedule} onPress={newSchedule} />
            ) : undefined
          }
        />
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.dayPlan}>
          <View style={[styles.bigRow, styles.bigRowMin, { flex: 1.25 }]}>
            {!steps.length ? (
              // No sequence, or one without steps: never "All done" for what was never there.
              <View style={[styles.big, styles.empty]}>
                <Text style={styles.emptyText}>{schedule ? t.noStepsYet : t.noSequence}</Text>
              </View>
            ) : current ? (
              <BigCard
                heading={t.now}
                conceptId={current.concept}
                tone="now"
                onPress={() => app.speakConcept(current.concept)}
                narrow={narrow}
                actions={
                  <StepActions
                    step={current}
                    onDone={() => toggleDone(current.id)}
                    compact={narrow}
                  />
                }
              />
            ) : (
              <View style={[styles.big, styles.allDone]}>
                <Icon
                  name="check"
                  size={64}
                  color={C.success}
                  strokeWidth={3}
                />
                <Text style={styles.allDoneText}>{t.allDone}</Text>
              </View>
            )}
            {current && (
              <>
                {!narrow && (
                  <Icon name="chevronRight" size={40} color={C.textMuted} />
                )}
                <BigCard
                  heading={t.next}
                  conceptId={next?.concept}
                  tone="next"
                  onPress={() => next && app.speakConcept(next.concept)}
                  narrow={narrow}
                />
              </>
            )}
          </View>
          <ScrollView
            horizontal
            contentContainerStyle={styles.sequence}
            style={[{ flex: 1 }, styles.sequenceMin]}
            onLayout={(e: LayoutChangeEvent) =>
              setSeqH(e.nativeEvent.layout.height)
            }
          >
            {steps.map((st, i) => {
              const isCurrent = i === currentIndex;
              return (
                <View
                  key={st.id}
                  style={[
                    styles.stepCard,
                    isCurrent && styles.stepCurrent,
                    st.done && styles.stepDone,
                  ]}
                >
                  <Pressable
                    onPress={() => app.speakConcept(st.concept)}
                    style={styles.stepMain}
                    accessibilityRole="button"
                    accessibilityLabel={label(profile, st.concept, lang)}
                  >
                    <Text style={styles.stepNum}>{i + 1}</Text>
                    <SymbolView
                      symbol={symbolOf(profile, st.concept)}
                      size={stepSize}
                    />
                    <Text
                      style={[
                        styles.stepLabel,
                        { writingDirection: isRtl(lang) ? "rtl" : "ltr" },
                      ]}
                      numberOfLines={2}
                    >
                      {label(profile, st.concept, lang)}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => toggleDone(st.id)}
                    style={[
                      styles.check,
                      st.done && {
                        backgroundColor: C.success,
                        borderColor: C.success,
                      },
                    ]}
                    accessibilityRole="checkbox"
                    {...checked(st.done)}
                    accessibilityLabel={t.markDone}
                  >
                    <Icon
                      name="check"
                      size={22}
                      color={st.done ? "#fff" : C.textMuted}
                      strokeWidth={3}
                    />
                  </Pressable>
                  {st.done && <Text style={styles.doneTag}>{t.doneLabel}</Text>}
                </View>
              );
            })}
          </ScrollView>
        </ScrollView>
      )}
    </View>
  );
}

function StepActions({
  step,
  onDone,
  compact = false,
}: {
  step: ScheduleStep;
  onDone: () => void;
  /** Phone width: small buttons, the linked board and the timer keep their icon only. */
  compact?: boolean;
}) {
  const app = useApp();
  const { t, profile, lang } = app;
  return (
    <View style={styles.actions}>
      <Btn
        kind="success"
        icon="check"
        small={compact}
        label={t.markDone}
        onPress={onDone}
      />
      {step.tla && profile.boards[step.tla] && (
        <Btn
          icon="grid"
          small={compact}
          label={
            compact
              ? undefined
              : label(profile, profile.boards[step.tla].concept, lang)
          }
          accessibilityLabel={label(
            profile,
            profile.boards[step.tla].concept,
            lang,
          )}
          onPress={() => app.openTla(step.tla)}
        />
      )}
      {step.timerMin ? (
        <Btn
          icon="timer"
          small={compact}
          label={compact ? undefined : `${step.timerMin} ${t.minutes}`}
          accessibilityLabel={`${step.timerMin} ${t.minutes}`}
          onPress={() => app.startTimer(step.timerMin!, step.concept)}
        />
      ) : null}
    </View>
  );
}

function BigCard({
  heading,
  conceptId,
  tone,
  onPress,
  actions,
  hint,
  narrow = false,
}: {
  heading: string;
  conceptId?: string;
  tone: "now" | "next";
  onPress: () => void;
  actions?: React.ReactNode;
  hint?: string;
  narrow?: boolean;
}) {
  const { profile, lang } = useApp();
  // The picture and the word take the room the card really has (it is small on a phone):
  // nothing may spill out of the card or sit under the buttons.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((b) =>
      b && Math.abs(b.w - width) < 1 && Math.abs(b.h - height) < 1
        ? b
        : { w: width, h: height },
    );
  };
  const text = conceptId ? label(profile, conceptId, lang) : "";
  const max = tone === "now" ? 150 : 110;
  const fontSize = box && (box.w < 200 || box.h < 170) ? 19 : 26;
  const lineHeight = Math.round(fontSize * 1.25);
  const lines = box && text.length * fontSize * 0.56 > box.w ? 2 : 1;
  const size = box
    ? Math.round(
        Math.max(
          36,
          Math.min(max, box.w, box.h - lines * lineHeight - 8 - (hint ? 22 : 0)),
        ),
      )
    : max;
  return (
    <View
      style={[
        styles.big,
        tone === "now" ? styles.bigNow : styles.bigNext,
        narrow && styles.bigNarrow,
        narrow && tone === "next" && { flex: 0.6 },
      ]}
    >
      <Text
        style={[
          styles.bigHeading,
          narrow && { fontSize: 15 },
          tone === "now" && { color: C.edit },
        ]}
      >
        {heading}
      </Text>
      <Pressable
        onPress={onPress}
        style={styles.bigBody}
        onLayout={onLayout}
        accessibilityRole="button"
      >
        {conceptId ? (
          <>
            <SymbolView symbol={symbolOf(profile, conceptId)} size={size} />
            <Text
              style={[
                styles.bigLabel,
                { fontSize, lineHeight },
                { writingDirection: isRtl(lang) ? "rtl" : "ltr" },
              ]}
              numberOfLines={2}
            >
              {text}
            </Text>
          </>
        ) : (
          <Text style={styles.bigEmpty}>—</Text>
        )}
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </Pressable>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  back: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 48,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: radius.md,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  backText: { fontSize: 17, fontWeight: "700", color: C.text },
  seqTitle: { fontSize: 20, fontWeight: "800", color: C.text, flexShrink: 1 },
  /** Day plan: fills the screen on a tablet, scrolls on a short screen (phone). */
  dayPlan: { flexGrow: 1, gap: 8 },
  bigRow: { flex: 1, flexDirection: "row", alignItems: "stretch", gap: 10 },
  bigRowMin: { minHeight: 250 },
  sequenceMin: { minHeight: 160 },
  big: {
    flex: 1,
    borderRadius: radius.lg,
    backgroundColor: C.surface,
    borderWidth: 3,
    padding: 12,
    alignItems: "center",
    gap: 8,
    overflow: "hidden",
  },
  bigNarrow: { padding: 8, gap: 6 },
  bigNow: { borderColor: C.highlight },
  bigNext: { borderColor: C.border, flex: 0.8 },
  bigHeading: {
    fontSize: 20,
    fontWeight: "900",
    color: C.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  bigBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    alignSelf: "stretch",
  },
  bigLabel: {
    fontSize: 26,
    fontWeight: "800",
    color: C.text,
    textAlign: "center",
  },
  bigEmpty: { fontSize: 40, color: C.textMuted },
  hint: { fontSize: 14, color: C.edit, fontWeight: "700" },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  allDone: { borderColor: C.success, justifyContent: "center" },
  allDoneText: { fontSize: 28, fontWeight: "800", color: C.success },
  empty: { borderColor: C.border, justifyContent: "center", alignItems: "center", padding: 16 },
  emptyText: { fontSize: 18, color: C.textMuted, textAlign: "center" },
  sequence: { gap: 10, alignItems: "stretch", paddingBottom: 4 },
  stepCard: {
    width: 150,
    borderRadius: radius.md,
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.border,
    padding: 8,
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepCurrent: { borderColor: C.highlight, borderWidth: 3 },
  stepDone: { opacity: 0.5 },
  stepMain: { alignItems: "center", gap: 4, flex: 1, justifyContent: "center" },
  stepNum: {
    position: "absolute",
    top: -2,
    left: -2,
    fontSize: 13,
    fontWeight: "800",
    color: C.textMuted,
  },
  stepLabel: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    color: C.text,
  },
  check: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  doneTag: {
    position: "absolute",
    top: 6,
    right: 8,
    fontSize: 11,
    fontWeight: "800",
    color: C.success,
  },
});
