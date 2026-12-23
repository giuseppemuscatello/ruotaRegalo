import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveParticipant,
  shouldTriggerSpin,
  computeRiggedSpinTarget,
} from '../logic.js';

const EXPECTED_REJECTION =
  'La fortuna è cieca ma a te non ti vede proprio, non ci sono regali per te. Ritenta.';

test('resolveParticipant recognizes Sara regardless of case and whitespace', () => {
  const res1 = resolveParticipant('Sara');
  assert.equal(res1.status, 'sara');
  assert.equal(res1.normalizedName, 'sara');
  assert.equal(res1.title, 'Vinci un biglietto per...');
  assert.equal(res1.targetId, 'gazzelle');

  const res2 = resolveParticipant('  sArA  ');
  assert.equal(res2.status, 'sara');
  assert.equal(res2.targetId, 'gazzelle');
});

test('resolveParticipant recognizes Simona regardless of case and whitespace', () => {
  const res1 = resolveParticipant('Simona');
  assert.equal(res1.status, 'simona');
  assert.equal(res1.normalizedName, 'simona');
  assert.equal(res1.title, 'Vinci ...');
  assert.equal(res1.targetId, 'euro_1000');

  const res2 = resolveParticipant('  SIMONA ');
  assert.equal(res2.status, 'simona');
  assert.equal(res2.targetId, 'euro_1000');
});

test('resolveParticipant rejects other names and empty input with exact message', () => {
  for (const name of ['Marco', 'Giulia', '', '   ', null, undefined]) {
    const res = resolveParticipant(name);
    assert.equal(res.status, 'rejected');
    assert.equal(res.message, EXPECTED_REJECTION);
  }
});

test('shouldTriggerSpin triggers only when absolute velocity meets threshold', () => {
  assert.equal(shouldTriggerSpin(0), false);
  assert.equal(shouldTriggerSpin(120), false);
  assert.equal(shouldTriggerSpin(-449), false);
  assert.equal(shouldTriggerSpin(450), true);
  assert.equal(shouldTriggerSpin(-600), true);
  assert.equal(shouldTriggerSpin(300, 250), true);
});

test('computeRiggedSpinTarget lands on targetIndex when spinning left (direction = -1)', () => {
  const itemCount = 8;
  const itemWidth = 240;
  const loopWidth = itemCount * itemWidth;

  for (const currentOffset of [0, -135, -920, 480]) {
    for (const targetIndex of [0, 3, 7]) {
      const target = computeRiggedSpinTarget({
        currentOffset,
        itemCount,
        itemWidth,
        targetIndex,
        extraSpins: 5,
        direction: -1,
      });

      assert.ok(
        target <= currentOffset - 5 * loopWidth,
        `Expected ${target} <= ${currentOffset - 5 * loopWidth}`,
      );
      const rawIdx = Math.round(-target / itemWidth);
      const wrappedIdx = ((rawIdx % itemCount) + itemCount) % itemCount;
      assert.equal(wrappedIdx, targetIndex);
      assert.equal(target, -rawIdx * itemWidth);
    }
  }
});

test('computeRiggedSpinTarget lands on targetIndex when spinning right (direction = 1)', () => {
  const itemCount = 8;
  const itemWidth = 240;
  const loopWidth = itemCount * itemWidth;

  for (const currentOffset of [0, -500, 300]) {
    for (const targetIndex of [0, 2, 6]) {
      const target = computeRiggedSpinTarget({
        currentOffset,
        itemCount,
        itemWidth,
        targetIndex,
        extraSpins: 4,
        direction: 1,
      });

      assert.ok(
        target >= currentOffset + 4 * loopWidth,
        `Expected ${target} >= ${currentOffset + 4 * loopWidth}`,
      );
      const rawIdx = Math.round(-target / itemWidth);
      const wrappedIdx = ((rawIdx % itemCount) + itemCount) % itemCount;
      assert.equal(wrappedIdx, targetIndex);
      assert.equal(target, -rawIdx * itemWidth);
    }
  }
});
