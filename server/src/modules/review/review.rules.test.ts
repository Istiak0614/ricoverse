// server/src/modules/review/review.rules.test.ts
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { publicAuthorName, summarize } from './review.rules';

describe('summarize', () => {
  it('no reviews → zeros', () => {
    const s = summarize([]);
    assert.equal(s.average, 0);
    assert.equal(s.count, 0);
    assert.deepEqual(s.breakdown, { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 });
  });

  it('average to one decimal, star breakdown and fit counts', () => {
    const s = summarize([
      { rating: 5, fit: 'true' },
      { rating: 4, fit: 'true' },
      { rating: 4, fit: 'small' },
      { rating: 2 },
    ]);
    assert.equal(s.average, 3.8);
    assert.equal(s.count, 4);
    assert.deepEqual(s.breakdown, { '5': 1, '4': 2, '3': 0, '2': 1, '1': 0 });
    assert.deepEqual(s.fit, { small: 1, true: 2, large: 0 });
  });
});

describe('publicAuthorName — never shows a full name', () => {
  it('first name + last initial', () => {
    assert.equal(publicAuthorName('Nadia Rahman'), 'Nadia R.');
    assert.equal(publicAuthorName('  Tanvir  Ahmed  Khan '), 'Tanvir K.');
  });
  it('single name or none', () => {
    assert.equal(publicAuthorName('Nadia'), 'Nadia');
    assert.equal(publicAuthorName(''), 'Verified buyer');
    assert.equal(publicAuthorName(undefined), 'Verified buyer');
  });
});
