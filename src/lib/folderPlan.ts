/**
 * Words suggested for a new folder from its name (owner's request, 1 December 2026): the usual
 * words of a known kind of folder ("animaux", "fruits": `src/data/folderTopics.ts`), else those of
 * a known situation ("piscine": the activity boards' library), else pictures found for the name.
 * One suggestion per word; the family keeps, removes or adds.
 */
import { DALT_SITUATION_WORDS } from '../data/daltWords';
import { FOLDER_TOPICS, type FolderTopic } from '../data/folderTopics';
import { situationWordKind } from '../data/situationKinds';
import type { Lang } from '../model/types';
import { daltKey } from './dalt';
import { PICTO_SENSITIVE, type PreparedIndex } from './pictoSearch';
import { normalize } from './search';
import { pictoForWord, planAutomatically, planFromLibrary, resolveSituationWord, type PlanItem } from './tlaPlanner';

/** Most words a new folder starts with. */
export const FOLDER_WORDS = 24;

/** The kind of folder a name is about ("Les animaux", "animals", "حيوانات"). */
export function folderTopic(name: string): FolderTopic | undefined {
  const words = normalize(name).split(/[\s'-]+/).filter(Boolean);
  return FOLDER_TOPICS.find((topic) =>
    topic.names.some((n) => {
      const key = normalize(n);
      return words.some((w) => w === key || (key.length >= 5 && w.startsWith(key)));
    }),
  );
}

const frOf = (index: PreparedIndex, item: PlanItem) => item.labels?.fr ?? index.byId.get(item.id)?.[4][0] ?? '';

/** One line per word and per picture, nothing without a name, nothing flagged sensitive. */
function tidy(index: PreparedIndex, items: PlanItem[]): PlanItem[] {
  const ids = new Set<number>();
  const names = new Set<string>();
  const out: PlanItem[] = [];
  for (const item of items) {
    const it = index.byId.get(item.id);
    const name = normalize(frOf(index, item));
    if (!it || !name || ids.has(item.id) || names.has(name) || (it[8] ?? 0) & PICTO_SENSITIVE) continue;
    ids.add(item.id);
    names.add(name);
    out.push(item);
    if (out.length >= FOLDER_WORDS) break;
  }
  return out;
}

export function folderPlan(index: PreparedIndex, name: string, lang: Lang): PlanItem[] {
  if (normalize(name).length < 2) return [];
  const topic = folderTopic(name);
  if (topic) {
    const items: PlanItem[] = [];
    for (const w of topic.words) {
      const { label, id } = resolveSituationWord(index, w);
      // Only a picture the library names by this very word (or one pinned by hand): never a near miss.
      const named = id !== undefined && (w.includes('#') || index.byId.get(id)?.[10] === daltKey(DALT_SITUATION_WORDS[w] ?? '') || index.byId.get(id)?.[4].some((k) => normalize(k) === normalize(label)));
      if (id !== undefined && named) items.push({ id, labels: { fr: label }, cls: situationWordKind(label) });
    }
    return tidy(index, items);
  }
  const plan = planFromLibrary(index, name, lang) ?? planAutomatically(index, name, lang);
  return tidy(index, plan.words);
}

/** A word the family adds by writing it: its picture, named as written. Undefined: no picture found. */
export function folderWord(index: PreparedIndex, word: string, lang: Lang): PlanItem | undefined {
  const text = word.trim();
  if (!text) return undefined;
  const id = pictoForWord(index, text, lang);
  return id === undefined ? undefined : { id, labels: { [lang]: text } };
}
