import assert from 'node:assert/strict';
import test from 'node:test';
import { applyGrammarTextChange } from './grammarDraftState';
import type { GrammarCorrection } from '../types';

const correctionFor = (original: string): GrammarCorrection => ({
  original,
  corrected: `${original} (fixed)`,
  explanation: 'test',
});

// Offline stand-in for the provider: counts calls, never touches network.
function mockCheck() {
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    async check(text: string) {
      calls += 1;
      return correctionFor(text);
    },
  };
}

test('editing A to B clears the stale correction and error, with no new request', async () => {
  const provider = mockCheck();
  let state = { text: 'A', correction: await provider.check('A'), error: 'old error' };

  state = applyGrammarTextChange(state, 'B');

  assert.deepEqual(state, { text: 'B', correction: null, error: null });
  assert.equal(provider.calls, 1);
});

test('clearing A to empty clears the stale correction and error', async () => {
  const provider = mockCheck();
  let state = { text: 'A', correction: await provider.check('A'), error: null };

  state = applyGrammarTextChange(state, '');

  assert.deepEqual(state, { text: '', correction: null, error: null });
  assert.equal(provider.calls, 1);
});

test('checking again after an edit shows only the new result', async () => {
  const provider = mockCheck();
  let state = { text: 'A', correction: await provider.check('A'), error: null };

  state = applyGrammarTextChange(state, 'B');
  state = { ...state, correction: await provider.check(state.text) };

  assert.equal(state.correction?.original, 'B');
  assert.equal(provider.calls, 2);
});
