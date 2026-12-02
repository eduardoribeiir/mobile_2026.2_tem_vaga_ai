import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyDetails } from '../src/utils/adCompatibility.ts';

test('confirms that the API returned the amenities and resident count actually sent', () => {
  const body = { comodidades: ['Wi-Fi', 'Garagem'], moradores: 0 };
  const saved = { comodidades: ['Garagem', 'Wi-Fi'], moradores: 0 };
  assert.equal(verifyDetails(saved, body), saved);
  assert.throws(() => verifyDetails({}, body), /backend pode ter salvo/);
  assert.throws(() => verifyDetails({ comodidades: ['Wi-Fi'], moradores: 0 }, body), /backend pode ter salvo/);
  assert.throws(() => verifyDetails({ comodidades: body.comodidades, moradores: null }, body), /backend pode ter salvo/);
  const empty = { comodidades: [], moradores: null };
  assert.equal(verifyDetails(empty, empty), empty);
  assert.throws(() => verifyDetails({}, empty), /backend pode ter salvo/);
});
