/**
 * The pages before the board slide like the pages of a book (owner's request, 22 December 2026, after a
 * TD Snap video): the page left goes out on one side while the next one comes in from the other; "Back" goes the
 * other way. Only the page moves: `StartLayout` keeps its bars still. The page left stays drawn (and
 * untouchable) for the time of the slide. No movement when the device asks for fewer animations.
 */
import React, { createContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

const DURATION = 340;
/** A second touch this soon after a page change was meant for the page before. */
const TOO_SOON = 250;

type Way = 1 | -1;
let way: Way = 1;
let changedAt = 0;
/** Which way the next page change goes: 1 forward, -1 back. */
export const slideWay = (w: Way) => {
  way = w;
};
/** True just after a page change (a double touch on "Continue" must not skip a page). */
export const justSlid = () => Date.now() - changedAt < TOO_SOON;

let still = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((v) => (still = v))
  .catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => (still = v));

type Shift = Animated.Value | Animated.AnimatedInterpolation<number>;
interface Slide {
  /** Inside a `PageSlide` (which paints the background). */
  hosted: boolean;
  /** How far the page is from its place, one per slide it is in. */
  shifts: Shift[];
  /** The page that is going away: its bars are not drawn. */
  leaving: boolean;
  /** The page came by a slide: the keyboard and the screen reader follow it. */
  arrived: boolean;
}
export const SlideContext = createContext<Slide>({ hosted: false, shifts: [], leaving: false, arrived: false });

interface Shown {
  key: string;
  left: { key: string; node: React.ReactNode } | null;
  way: Way;
  move: Animated.Value;
  arrived: boolean;
}

export function PageSlide({ pageKey, rtl, background, children }: { pageKey: string; rtl: boolean; background: string; children: React.ReactNode }) {
  const outer = React.useContext(SlideContext);
  const { width } = useWindowDimensions();
  const [shown, setShown] = useState<Shown>(() => ({ key: pageKey, left: null, way: 1, move: new Animated.Value(1), arrived: false }));
  // The page as it was drawn last: what slides away.
  const last = useRef<React.ReactNode>(children);
  let now = shown;
  if (shown.key !== pageKey) {
    now = { key: pageKey, left: still ? null : { key: shown.key, node: last.current }, way, move: new Animated.Value(still ? 1 : 0), arrived: true };
    setShown(now);
  }
  useEffect(() => {
    last.current = children;
  });
  const { move } = shown;
  useEffect(() => {
    if (!shown.arrived) return;
    way = 1;
    changedAt = Date.now();
    const run = Animated.timing(move, { toValue: 1, duration: still ? 0 : DURATION, easing: Easing.inOut(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    run.start(({ finished }) => {
      if (finished) setShown((s) => (s.move === move ? { ...s, left: null } : s));
    });
    return () => run.stop();
    // One run per page change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [move]);

  const from = width * now.way * (rtl ? -1 : 1);
  const page = (key: string, node: React.ReactNode, leaving: boolean) => (
    <View
      key={key}
      style={leaving ? StyleSheet.absoluteFill : styles.page}
      pointerEvents={leaving ? 'none' : 'auto'}
      aria-hidden={leaving || undefined}
      importantForAccessibility={leaving ? 'no-hide-descendants' : 'auto'}
    >
      <SlideContext.Provider
        value={{
          hosted: true,
          shifts: [...outer.shifts, now.move.interpolate({ inputRange: [0, 1], outputRange: leaving ? [0, -from] : [from, 0] })],
          leaving: leaving || outer.leaving,
          arrived: now.arrived || outer.arrived,
        }}
      >
        {node}
      </SlideContext.Provider>
    </View>
  );
  return (
    <View style={[styles.host, !outer.hosted && { backgroundColor: background }]}>
      {now.left && now.left.key !== now.key ? page(now.left.key, now.left.node, true) : null}
      {page(now.key, children, false)}
    </View>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1, overflow: 'hidden' },
  page: { flex: 1 },
});
