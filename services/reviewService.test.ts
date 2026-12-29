import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal localStorage mock for deterministic offline tests.
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
  setItem: (key: string, value: string) => { store.set(key, value); },
  removeItem: (key: string) => { store.delete(key); },
  clear: () => { store.clear(); },
};

const { addWordsToReview, getAllReviewWords } = await import('./reviewService.ts');

test('dedupes exact/mixed-case duplicates within a batch and keeps first occurrence', () => {
  store.clear();
  addWordsToReview([
    { word: 'Adapt', definition: 'first', example: '1' },
    { word: 'adapt', definition: 'second', example: '2' },
    { word: 'ADAPT', definition: 'third', example: '3' },
  ] as any);

  const words = getAllReviewWords();
  assert.equal(words.length, 1);
  assert.equal(words[0].word, 'Adapt');
  assert.equal(words[0].definition, 'first');
});

test('does not duplicate words already stored', () => {
  store.clear();
  addWordsToReview([{ word: 'Resilient', definition: 'd1', example: 'e1' }] as any);
  addWordsToReview([
    { word: 'resilient', definition: 'd2', example: 'e2' },
    { word: 'Novel', definition: 'd3', example: 'e3' },
  ] as any);

  const words = getAllReviewWords();
  assert.deepEqual(words.map((w: any) => w.word), ['Resilient', 'Novel']);
});

test('keeps distinct words and preserves existing entries unchanged', () => {
  store.clear();
  addWordsToReview([{ word: 'Alpha', definition: 'a', example: 'ea' }] as any);
  const before = JSON.parse(store.get('ielts-copilot-review-words')!);

  addWordsToReview([
    { word: 'Beta', definition: 'b', example: 'eb' },
    { word: 'Gamma', definition: 'g', example: 'eg' },
  ] as any);

  const words = getAllReviewWords();
  assert.deepEqual(words.map((w: any) => w.word), ['Alpha', 'Beta', 'Gamma']);
  assert.deepEqual(words[0], before[0]);
});
