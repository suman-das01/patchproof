import test from 'node:test';
import assert from 'node:assert/strict';
import { shippingPaise } from './shipping.mjs';

test('standard delivery below ₹500 costs ₹49', () => {
  assert.equal(shippingPaise(49999), 4900);
});
test('standard delivery at ₹500 is free', () => {
  assert.equal(shippingPaise(50000), 0);
});
