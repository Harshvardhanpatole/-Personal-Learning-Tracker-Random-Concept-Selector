import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, stringValue } from '../src/utils/http.js';
import { validateBulkConceptNames } from '../src/utils/concepts.js';

test('stringValue trims valid input and supports optional fields', () => {
  assert.equal(stringValue('  Java  ', 20, 'Name', { required: true }), 'Java');
  assert.equal(stringValue('', 20, 'Description'), null);
});

test('stringValue rejects missing or oversized required input', () => {
  assert.throws(() => stringValue('', 20, 'Name', { required: true }), ApiError);
  assert.throws(() => stringValue('12345', 4, 'Name'), ApiError);
});

test('validateBulkConceptNames trims names and enforces the 500-concept limit', () => {
  assert.deepEqual(validateBulkConceptNames(['  Arrays  ', 'Linked lists']), ['Arrays', 'Linked lists']);
  assert.equal(validateBulkConceptNames(Array.from({ length: 500 }, () => 'DSA')).length, 500);
  assert.throws(() => validateBulkConceptNames(Array.from({ length: 501 }, () => 'DSA')), ApiError);
  assert.throws(() => validateBulkConceptNames(['']), ApiError);
});
