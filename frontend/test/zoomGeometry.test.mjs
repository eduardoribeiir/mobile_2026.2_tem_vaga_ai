import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampScale, constrainZoom, zoomAround } from '../src/utils/zoomGeometry.ts';

test('zoom limits and keeps the pinch focal point stationary', () => {
  assert.equal(clampScale(0.5), 1);
  assert.equal(clampScale(6), 4);
  assert.deepEqual(
    zoomAround({ scale: 1, x: 0, y: 0 }, 2, { x: 25, y: -50 }, { x: 25, y: -50 }),
    { scale: 2, x: -25, y: 50 },
  );
});

test('dragging stays within the actual contained image bounds', () => {
  const viewport = { width: 400, height: 800 };
  assert.deepEqual(
    constrainZoom({ scale: 2, x: 500, y: 500 }, viewport, { width: 800, height: 400 }),
    { scale: 2, x: 200, y: 0 },
  );
  assert.deepEqual(
    constrainZoom({ scale: 2, x: -500, y: -500 }, viewport, { width: 400, height: 800 }),
    { scale: 2, x: -200, y: -400 },
  );
  assert.deepEqual(
    constrainZoom({ scale: 1, x: 50, y: 50 }, viewport, { width: 400, height: 800 }),
    { scale: 1, x: 0, y: 0 },
  );
});
