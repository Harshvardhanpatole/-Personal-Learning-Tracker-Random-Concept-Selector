import { ApiError, stringValue } from './http.js';

export function validateBulkConceptNames(submitted) {
  if (!Array.isArray(submitted) || submitted.length === 0) throw new ApiError(400, 'Add at least one concept.');
  if (submitted.length > 500) throw new ApiError(400, 'You can add up to 500 concepts at a time.');
  return submitted.map((name, index) => stringValue(name, 160, `Concept ${index + 1}`, { required: true }));
}
