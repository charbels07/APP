import { stepPlace } from '../lib/stepNames';

const names = (n: number) => Array.from({ length: n }, (_, i) => stepPlace(i, n));

describe('the word above each step of a sequence', () => {
  it('four steps read First, Next, Then, Last', () => {
    expect(names(4)).toEqual(['first', 'next', 'then', 'last']);
  });
  it('short sequences never end on "Last" before three steps', () => {
    expect(names(1)).toEqual(['first']);
    expect(names(2)).toEqual(['first', 'next']);
    expect(names(3)).toEqual(['first', 'next', 'last']);
  });
  it('a long sequence repeats "Then" in the middle', () => {
    expect(names(6)).toEqual(['first', 'next', 'then', 'then', 'then', 'last']);
  });
});
