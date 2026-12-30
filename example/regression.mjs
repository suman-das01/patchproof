import test from 'node:test';
import assert from 'node:assert/strict';
import { shippingPaise } from './shipping.mjs';

test('express remains paid even when standard shipping becomes free', () => {
  assert.equal(shippingPaise(50000,true),9900);
  assert.equal(shippingPaise(49999,true),9900);
});
