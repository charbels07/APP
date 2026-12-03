/**
 * The word written above each step of an open sequence (owner's request, 3 December 2026, after a
 * TD Snap video): First, Next, Then … Last. Two steps are "First, Next"; "Last" needs three.
 */
export type StepPlace = 'first' | 'next' | 'then' | 'last';

export function stepPlace(index: number, count: number): StepPlace {
  if (index <= 0) return 'first';
  if (count >= 3 && index === count - 1) return 'last';
  return index === 1 ? 'next' : 'then';
}
