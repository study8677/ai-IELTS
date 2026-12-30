import assert from 'node:assert/strict';
import test from 'node:test';
import { applyEssayDraftChange } from './writingDraftState';
import type { WritingFeedback } from '../types';

function makeFeedback(bandScore: number, revisedEssay: string): WritingFeedback {
  return {
    bandScore,
    feedback: {
      taskResponse: `TR for ${bandScore}`,
      coherenceAndCohesion: `CC for ${bandScore}`,
      lexicalResource: `LR for ${bandScore}`,
      grammaticalRangeAndAccuracy: `GRA for ${bandScore}`,
    },
    revisedEssay,
  };
}

test('editing essay A into B invalidates previous feedback without invoking analyzer', async () => {
  let analyzeCalls = 0;
  const mockAnalyze = async (_q: string, text: string) => {
    analyzeCalls += 1;
    return makeFeedback(text.includes('B') ? 7.5 : 6.5, `Revised: ${text}`);
  };

  let essay = 'Essay A draft text';
  let feedback: WritingFeedback | null = await mockAnalyze('Q', essay);
  assert.equal(analyzeCalls, 1);
  assert.equal(feedback.bandScore, 6.5);

  const afterEdit = applyEssayDraftChange('Essay B updated draft text', essay, feedback);
  essay = afterEdit.essay;
  feedback = afterEdit.feedback;
  assert.equal(essay, 'Essay B updated draft text');
  assert.equal(feedback, null);
  assert.equal(analyzeCalls, 1);

  feedback = await mockAnalyze('Q', essay);
  assert.equal(analyzeCalls, 2);
  assert.equal(feedback.bandScore, 7.5);
  assert.equal(feedback.revisedEssay, 'Revised: Essay B updated draft text');
});

test('clearing the essay invalidates previous feedback and unchanged text keeps it', () => {
  const feedbackB = makeFeedback(7.5, 'Revised B');

  const unchanged = applyEssayDraftChange('Essay B', 'Essay B', feedbackB);
  assert.equal(unchanged.feedback, feedbackB);

  const cleared = applyEssayDraftChange('', 'Essay B', feedbackB);
  assert.equal(cleared.essay, '');
  assert.equal(cleared.feedback, null);
});
