import { GUIDE } from '../data/guide';
import { GUIDE_SPOTS, spotsOf } from '../data/guideSpots';
import { chaptersOf, firstPlace } from '../data/guideTailored';
import { createDefaultProfile } from '../data/defaults';
import { moveTour, placeAmong, placeText, veilPath, visiblePart, type Rect } from '../lib/guideTour';

const inside = (r: Rect, a: Rect) => r.x >= a.x && r.y >= a.y && r.x + r.w <= a.x + a.w && r.y + r.h <= a.y + a.h;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('the guide as a tour of the screen', () => {
  it('says for every chapter, and for every step where they differ, what to point at', () => {
    for (const c of GUIDE) {
      const s = GUIDE_SPOTS[c.id];
      expect([c.id, s !== undefined]).toEqual([c.id, true]);
      if (Array.isArray(s)) expect([c.id, s.length]).toEqual([c.id, c.steps.fr.length]);
    }
    for (const id of Object.keys(GUIDE_SPOTS)) expect(id === 'your_board' || GUIDE.some((c) => c.id === id)).toBe(true);
    // The words and folders named are on the main board.
    const cells = createDefaultProfile().boards.core.cells.filter(Boolean);
    const names = Object.values(GUIDE_SPOTS).flat().flatMap((s) => s.split(/[|+]/));
    for (const n of names) {
      const [kind, id] = n.split(':');
      if (kind === 'word') expect(cells.some((c) => c!.concept === id && !c!.folder)).toBe(true);
      if (kind === 'folder') expect(cells.some((c) => c!.folder === id)).toBe(true);
    }
    expect(spotsOf('sentence', 0)).toEqual([['word:i', 'word:want', 'word:play'], ['strip']]);
    expect(spotsOf('workspace', 2)).toEqual([]);
  });

  it('goes through every step of a track, in order, forwards and back', () => {
    for (const track of ['start', 'pro'] as const) {
      const order = chaptersOf(createDefaultProfile(), track).map((c) => ({ id: c.id, steps: c.steps.fr.length }));
      const all = order.flatMap((c) => Array.from({ length: c.steps }, (_, step) => ({ id: c.id, step })));
      const walk = (from: (typeof all)[0], by: 1 | -1) => {
        const out = [from];
        for (let p = moveTour(order, from, by); p; p = moveTour(order, p, by)) out.push(p);
        return out;
      };
      expect(walk(all[0], 1)).toEqual(all);
      expect(walk(all[all.length - 1], -1)).toEqual([...all].reverse());
    }
  });

  it('starts by itself while nothing was read, then opens on the list', () => {
    const p = createDefaultProfile();
    expect(firstPlace(p, false)).toEqual({ id: 'screen', step: 0 });
    expect(firstPlace(p, true)).toBeNull();
    p.guide = { seen: true, read: ['screen'] };
    expect(firstPlace(p, false)).toBeNull();
    p.guide = { ...p.guide, tailored: {} as never };
    expect(firstPlace(p, false)).toEqual({ id: 'your_board', step: 0 });
  });

  it('never covers the bar, nor what it points at when there is room', () => {
    const tablet = { x: 100, y: 0, w: 1080, h: 800 };
    const phone = { x: 0, y: 0, w: 390, h: 730 };
    const cases: [Rect, Rect, { w: number; h: number }, boolean][] = [
      [{ x: 6, y: 300, w: 88, h: 96 }, tablet, { w: 500, h: 300 }, true], // a button of the bar, on the left
      [{ x: 1186, y: 700, w: 88, h: 50 }, tablet, { w: 500, h: 300 }, true], // … on the right
      [{ x: 108, y: 8, w: 1064, h: 90 }, tablet, { w: 640, h: 400 }, true], // the sentence strip
      [{ x: 1000, y: 700, w: 80, h: 80 }, tablet, { w: 400, h: 200 }, true], // a card in the corner
      [{ x: 108, y: 106, w: 1064, h: 686 }, tablet, { w: 400, h: 220 }, false], // the whole board
      [{ x: 150, y: 736, w: 60, h: 60 }, phone, { w: 500, h: 420 }, true], // the bar under the board
      [{ x: 150, y: 736, w: 60, h: 60 }, phone, { w: 500, h: 1400 }, true], // a very long text: it scrolls
      [{ x: 8, y: 90, w: 374, h: 630 }, phone, { w: 500, h: 1400 }, false],
    ];
    for (const [target, area, size, clear] of cases) {
      const p = placeText(target, area, size);
      expect(inside(p, area)).toBe(true);
      if (clear) {
        expect(overlap(p, target)).toBe(false);
        expect(p.arrow).toBeTruthy();
      }
    }
    expect(placeText(null, tablet, { w: 400, h: 200 })).toEqual({ x: 440, y: 300, w: 400, h: 200 });
  });

  it('covers none of the lit cards when another place has room', () => {
    const area = { x: 100, y: 0, w: 1080, h: 820 };
    const card = (c: number, r: number) => ({ x: 108 + c * 89, y: 104 + r * 101, w: 83, h: 95 });
    for (const lit of [[card(0, 0), card(1, 0), card(3, 2)], [0, 1, 2, 3, 4, 5, 6].map((r) => card(10, r))]) {
      const p = placeAmong(lit, area, { w: 440, h: 180 });
      expect(inside(p, area)).toBe(true);
      expect(lit.some((r) => overlap(p, r))).toBe(false);
    }
    // Over the whole board: the arrow goes well into it.
    const over = placeText({ x: 108, y: 100, w: 1064, h: 712 }, area, { w: 440, h: 200 });
    expect(Math.abs(over.arrow!.to.y - over.arrow!.from.y)).toBeGreaterThan(50);
  });

  it('lights only what is in sight', () => {
    const area = { x: 0, y: 0, w: 300, h: 300 };
    expect(visiblePart({ x: 400, y: 10, w: 50, h: 50 }, area)).toBeNull();
    expect(visiblePart({ x: 270, y: 10, w: 50, h: 50 }, area)).toEqual({ x: 270, y: 10, w: 30, h: 50 });
    expect(veilPath(300, 300, [area, area]).match(/M/g)).toHaveLength(3);
  });
});
