import type { WritingFeedback } from '../types';

export function applyEssayDraftChange(
  nextEssay: string,
  currentEssay: string,
  currentFeedback: WritingFeedback | null,
): { essay: string; feedback: WritingFeedback | null } {
  return {
    essay: nextEssay,
    feedback: nextEssay !== currentEssay ? null : currentFeedback,
  };
}
