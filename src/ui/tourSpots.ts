import type { View } from 'react-native';

/**
 * The things on screen the guide can point at (names in src/data/guideSpots.ts). A screen names one with
 * `ref={tourSpot('strip')}`; the tour measures it when a step needs it. Nothing is drawn or measured otherwise.
 */
type Node = React.ComponentRef<typeof View>;
const nodes = new Map<string, Node>();
const refs = new Map<string, (n: Node | null) => (() => void) | undefined>();

export function tourSpot(name: string) {
  let ref = refs.get(name);
  if (!ref) {
    ref = (n) => {
      if (!n) return undefined;
      nodes.set(name, n);
      // Only its own: another view may have taken the name meanwhile (the bar turned with the screen).
      return () => {
        if (nodes.get(name) === n) nodes.delete(name);
      };
    };
    refs.set(name, ref);
  }
  return ref;
}

export const spotNode = (name: string): Node | undefined => nodes.get(name);

export const measureNode = (n: Node | null | undefined): Promise<{ x: number; y: number; w: number; h: number } | null> =>
  new Promise((done) => {
    if (!n) return done(null);
    // A view that has just left the screen may never answer.
    const t = setTimeout(() => done(null), 200);
    n.measureInWindow((x, y, w, h) => {
      clearTimeout(t);
      done(w > 0 && h > 0 ? { x, y, w, h } : null);
    });
  });
