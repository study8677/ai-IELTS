import type { GrammarCorrection } from '../types';

export interface GrammarDraftState {
  text: string;
  correction: GrammarCorrection | null;
  error: string | null;
}

// Editing the text makes any correction or error on screen stale, so both
// go away right away. This never starts a check by itself.
export function applyGrammarTextChange(
  state: GrammarDraftState,
  nextText: string,
): GrammarDraftState {
  if (nextText === state.text) {
    return state;
  }
  return { text: nextText, correction: null, error: null };
}
