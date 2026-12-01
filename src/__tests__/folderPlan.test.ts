/**
 * "Create a new folder" (owner's request, 1 December 2026): the words suggested from the folder's
 * name, and what the family adds by writing.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { FOLDER_TOPICS } from '../data/folderTopics';
import { FOLDER_WORDS, folderPlan, folderTopic, folderWord } from '../lib/folderPlan';
import { PICTO_SENSITIVE, prepareIndex, type PictoIndex } from '../lib/pictoSearch';
import { normalize } from '../lib/search';
import { isAdultPanel } from '../lib/caregiverCode';

const raw: PictoIndex = JSON.parse(readFileSync(join(__dirname, '../../assets/picto/index.pidx'), 'utf8'));
const index = prepareIndex(raw);
const names = (items: { id: number; labels?: { fr?: string } }[]) => items.map((w) => w.labels?.fr ?? index.byId.get(w.id)?.[4][0]);

describe('a new folder: words suggested from its name', () => {
  it('recognises the kind of folder in French, English and Arabic, whatever is around the word', () => {
    expect(folderTopic('Animaux')?.id).toBe('animals');
    expect(folderTopic('les animaux de la ferme')?.id).toBe('animals');
    expect(folderTopic('animals')?.id).toBe('animals');
    expect(folderTopic('حيوانات')?.id).toBe('animals');
    expect(folderTopic('Vêtements')?.id).toBe('clothes');
    expect(folderTopic('Légumes')?.id).toBe('vegetables');
    expect(folderTopic('xyz')).toBeUndefined();
  });

  it('suggests the usual words of the folder, each one once, with a picture named by that word', () => {
    expect(names(folderPlan(index, 'animaux', 'fr'))).toEqual(expect.arrayContaining(['chien', 'chat', 'oiseau', 'poisson', 'cheval', 'vache']));
    expect(names(folderPlan(index, 'fruits', 'en'))).toEqual(expect.arrayContaining(['pomme', 'banane', 'fraise']));
    for (const topic of FOLDER_TOPICS) {
      const plan = folderPlan(index, topic.names[0], 'fr');
      // Most of the list has its picture (a word the library lacks is simply left out).
      expect(plan.length).toBeGreaterThanOrEqual(Math.min(7, topic.words.length));
      expect(plan.length).toBeLessThanOrEqual(FOLDER_WORDS);
      expect(new Set(plan.map((w) => w.id)).size).toBe(plan.length);
      for (const item of plan) {
        const it = index.byId.get(item.id)!;
        expect((it[8] ?? 0) & PICTO_SENSITIVE).toBe(0);
        const pinned = topic.words.some((w) => w.startsWith(`${item.labels!.fr}#`));
        expect(pinned || it[4].some((k) => normalize(k) === normalize(item.labels!.fr!))).toBe(true);
      }
    }
  });

  it('falls back on the activity boards’ library, then on pictures found for the name; nothing for nothing', () => {
    expect(names(folderPlan(index, 'piscine', 'fr')).length).toBeGreaterThan(3);
    const auto = folderPlan(index, 'jouets de bain', 'fr');
    expect(new Set(names(auto).map((n) => normalize(n ?? ''))).size).toBe(auto.length);
    expect(folderPlan(index, '', 'fr')).toEqual([]);
    expect(folderPlan(index, 'a', 'fr')).toEqual([]);
  });

  it('a word the family writes gets its picture and keeps the name as written', () => {
    const item = folderWord(index, 'Crocodile', 'fr')!;
    expect(item.labels).toEqual({ fr: 'Crocodile' });
    expect(index.byId.get(item.id)![4].map(normalize)).toContain('crocodile');
    expect(folderWord(index, '   ', 'fr')).toBeUndefined();
    expect(folderWord(index, 'qzxwvk', 'fr')).toBeUndefined();
  });

  it('the page is an adults’ panel: it closes with caregiver mode', () => {
    expect(isAdultPanel({ kind: 'newFolder' })).toBe(true);
  });
});
