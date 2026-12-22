/**
 * The guide as a tour of the real screen (src/ui/GuideTour.tsx): which step comes next, where the text goes
 * beside what it talks about, and the arrow between them. Pure, tested in guideTour.test.ts.
 */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface TourPlace {
  id: string;
  step: number;
}
export interface Placed extends Rect {
  /** From the text to what it talks about, curved through `bend`. */
  arrow?: { from: Point; bend: Point; to: Point };
}

/** The place before or after this one, chapter after chapter (null: there is none). */
export function moveTour(chapters: { id: string; steps: number }[], at: TourPlace, by: 1 | -1): TourPlace | null {
  const c = chapters.findIndex((x) => x.id === at.id);
  if (c < 0) return null;
  const step = at.step + by;
  if (step >= 0 && step < chapters[c].steps) return { id: at.id, step };
  const other = chapters[c + by];
  return other ? { id: other.id, step: by > 0 ? 0 : other.steps - 1 } : null;
}

/** Room kept between the text and what is lit, for the arrow. */
export const ARROW_ROOM = 60;
const EDGE = 8;
/** A side with less height than the text needs is still used from this height on: the text scrolls. */
const MIN_H = 220;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(Math.max(lo, hi), v));

function curve(from: Point, to: Point): Placed['arrow'] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.hypot(dx, dy) < 18) return undefined;
  return { from, to, bend: { x: (from.x + to.x) / 2 + dy * 0.3, y: (from.y + to.y) / 2 - dx * 0.3 } };
}

const touches = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Beside one of the lit things without covering any other, when the screen allows it; else beside the first. */
export function placeAmong(lit: Rect[], area: Rect, size: { w: number; h: number }): Placed {
  for (const target of lit)
    for (const p of sidesOf(target, area, size)) if (!lit.some((r) => touches(p, r))) return p;
  return placeText(lit[0] ?? null, area, size);
}

/**
 * Where the text goes: always inside `area` (the board part: the universal bar, and Help on it, is never
 * covered), beside `target`, on the first side with enough room. `size` is what the text needs.
 */
export function placeText(target: Rect | null, area: Rect, size: { w: number; h: number }): Placed {
  return (target && sidesOf(target, area, size)[0]) || placeOver(target, area, size);
}

const fitIn = (area: Rect, size: { w: number; h: number }) => ({ w: Math.min(size.w, area.w - 2 * EDGE), full: Math.min(size.h, area.h - 2 * EDGE) });

/** The places beside `target` with enough room, the best first. */
function sidesOf(target: Rect, area: Rect, size: { w: number; h: number }): Placed[] {
  const right = area.x + area.w;
  const bottom = area.y + area.h;
  const { w, full } = fitIn(area, size);
  const xIn = (x: number) => clamp(x, area.x + EDGE, right - EDGE - w);
  const yIn = (y: number, h: number) => clamp(y, area.y + EDGE, bottom - EDGE - h);
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const tRight = target.x + target.w;
  const tBottom = target.y + target.h;
  const beside = cx < area.x || cx > right; // a bar on the left or on the right
  const rooms = {
    below: beside ? 0 : bottom - EDGE - Math.max(tBottom, area.y) - ARROW_ROOM,
    above: beside ? 0 : Math.min(target.y, bottom) - area.y - EDGE - ARROW_ROOM,
  };
  const wideEnough = {
    right: right - EDGE - Math.max(tRight, area.x) - ARROW_ROOM >= w,
    left: Math.min(target.x, right) - area.x - EDGE - ARROW_ROOM >= w,
  };
  const vertical = (side: 'below' | 'above', h: number): Placed => {
    const x = xIn(cx - w / 2);
    const y = side === 'below' ? Math.max(tBottom, area.y) + ARROW_ROOM : Math.min(target.y, bottom) - ARROW_ROOM - h;
    // The arrow leaves a little aside from what it points at, so that it curves.
    const from = clamp(cx + (cx > x + w / 2 ? -36 : 36), x + 20, x + w - 20);
    return { x, y, w, h, arrow: curve({ x: from, y: side === 'below' ? y - 4 : y + h + 4 }, { x: cx, y: side === 'below' ? tBottom + 8 : target.y - 8 }) };
  };
  const sideways = (side: 'right' | 'left'): Placed => {
    const x = side === 'right' ? Math.max(tRight, area.x) + ARROW_ROOM : Math.min(target.x, right) - ARROW_ROOM - w;
    const y = yIn(cy - full / 2, full);
    const from = clamp(cy + (cy > y + full / 2 ? -28 : 28), y + 20, y + full - 20);
    return { x, y, w, h: full, arrow: curve({ x: side === 'right' ? x - 4 : x + w + 4, y: from }, { x: side === 'right' ? tRight + 8 : target.x - 8, y: cy }) };
  };
  const out: Placed[] = [];
  if (rooms.below >= full) out.push(vertical('below', full));
  if (rooms.above >= full) out.push(vertical('above', full));
  if (wideEnough.right) out.push(sideways('right'));
  if (wideEnough.left) out.push(sideways('left'));
  const best = rooms.below >= rooms.above ? 'below' : 'above';
  if (!out.length && rooms[best] >= MIN_H) out.push(vertical(best, rooms[best]));
  return out;
}

/** Nothing to point at: in the middle. No side with room (the whole board is lit, a small screen): over it, at the end farther from it. */
function placeOver(target: Rect | null, area: Rect, size: { w: number; h: number }): Placed {
  const right = area.x + area.w;
  const bottom = area.y + area.h;
  const { w, full } = fitIn(area, size);
  const xIn = (x: number) => clamp(x, area.x + EDGE, right - EDGE - w);
  if (!target) return { x: xIn(area.x + (area.w - w) / 2), y: area.y + (area.h - full) / 2, w, h: full };
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const tBottom = target.y + target.h;
  const beside = cx < area.x || cx > right;
  const low = beside || cy <= area.y + area.h / 2 + 1;
  const x = xIn(beside ? (cx < area.x ? area.x : right) : cx - w / 2);
  const y = low ? bottom - EDGE - full : area.y + EDGE;
  const placed: Placed = { x, y, w, h: full };
  const seen = low ? y - Math.max(target.y, area.y) : Math.min(tBottom, bottom) - (y + full);
  if (seen > 40) {
    const reach = clamp(seen / 2, 34, 90);
    // Up to the edge of a thing farther away, or a little way into a large one.
    const tip = low ? (tBottom + 8 < y ? tBottom + 8 : y - reach) : target.y - 8 > y + full ? target.y - 8 : y + full + reach;
    placed.arrow = curve({ x: clamp(cx + 36, x + 20, x + w - 20), y: low ? y - 4 : y + full + 4 }, { x: cx, y: tip });
  }
  return placed;
}

/** The part of a thing that is inside `area` (null: out of sight, on a board that scrolls). */
export function visiblePart(r: Rect, area: Rect): Rect | null {
  const x = Math.max(r.x, area.x);
  const y = Math.max(r.y, area.y);
  const w = Math.min(r.x + r.w, area.x + area.w) - x;
  const h = Math.min(r.y + r.h, area.y + area.h) - y;
  return w > 12 && h > 12 ? { x, y, w, h } : null;
}

/** The dark veil over the whole screen, with a rounded opening over each lit thing (fill rule: even-odd). */
export function veilPath(w: number, h: number, holes: Rect[], pad = 4, radius = 12): string {
  const hole = (o: Rect) => {
    const x = o.x - pad;
    const y = o.y - pad;
    const W = o.w + 2 * pad;
    const H = o.h + 2 * pad;
    const r = Math.min(radius, W / 2, H / 2);
    return `M${x + r} ${y}h${W - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${H - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - W}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - H}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  };
  return `M0 0h${w}v${h}h${-w}z${holes.map(hole).join('')}`;
}

/** The two strokes of an arrow's head, at `to`, in the direction it arrives from. */
export function arrowHead({ bend, to }: NonNullable<Placed['arrow']>, size = 13): string {
  const a = Math.atan2(to.y - bend.y, to.x - bend.x);
  const end = (d: number) => `${to.x - size * Math.cos(a + d)} ${to.y - size * Math.sin(a + d)}`;
  return `M${end(0.55)}L${to.x} ${to.y}L${end(-0.55)}`;
}
