// Run with Node 24: node --test tests/review-dates.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { addWordsToReview, getAllReviewWords, getWordsDueForReview, updateReviewWord } from '../services/reviewService.ts';

for (const [zone, start, tomorrow, next] of [
    ['America/New_York', '2026-03-08', '2026-03-09', '2026-03-12'],
    ['America/New_York', '2026-11-01', '2026-11-02', '2026-11-05'],
    ['Asia/Shanghai', '2026-12-31', '2027-01-01', '2027-01-04'],
]) {
    test(`${zone} from ${start}`, t => {
        const tz = process.env.TZ;
        const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
        t.after(() => {
            if (tz === undefined) delete process.env.TZ;
            else process.env.TZ = tz;
            if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
            else delete globalThis.localStorage;
        });
        process.env.TZ = zone;
        const data = new Map();
        Object.defineProperty(globalThis, 'localStorage', {
            configurable: true,
            value: { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) },
        });
        t.mock.timers.enable({ apis: ['Date'], now: new Date(start + 'T12:00:00') });
        addWordsToReview([{ word: 'calendar' }]);
        assert.equal(getAllReviewWords()[0].nextReviewDate, tomorrow);
        assert.deepEqual(getWordsDueForReview(), []);
        t.mock.timers.setTime(new Date(tomorrow + 'T00:01:00').getTime());
        const [due] = getWordsDueForReview();
        assert.equal(due.word, 'calendar');
        updateReviewWord(due, 'good');
        const [updated] = getAllReviewWords();
        assert.equal(updated.level, 1);
        assert.equal(updated.nextReviewDate, next);
    });
}
