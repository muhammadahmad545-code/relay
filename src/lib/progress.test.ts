import assert from 'node:assert/strict';
import { test } from 'node:test';
import { overallProgress, timeLeft } from './progress';

test('one big file moves the overall progress smoothly', () => {
  assert.equal(overallProgress([{ bytes: 50, size: 100, status: 'active' }]), 0.5);
  assert.equal(overallProgress([{ bytes: 100, size: 100, status: 'done' }, { bytes: 0, size: 300, status: 'active' }]), 0.25);
  assert.equal(overallProgress([]), 0);
  assert.equal(overallProgress([{ bytes: 0, size: 0, status: 'done' }]), 1);
});

test('time left is worded for people', () => {
  assert.equal(timeLeft(50, 100, 10), 'less than a minute left');
  assert.equal(timeLeft(10, 130, 10), 'about 2 min left');
  assert.equal(timeLeft(1, 3601, 1), 'about 1 h left');
  assert.equal(timeLeft(1, 5401, 1), 'about 1 h 30 min left');
  assert.equal(timeLeft(0, 100, 10), null);
  assert.equal(timeLeft(100, 100, 10), null);
  assert.equal(timeLeft(10, 100, 0.2), null);
});
