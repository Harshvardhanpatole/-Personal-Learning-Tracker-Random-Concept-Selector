import { useEffect, useState } from 'react';
import Modal from './Modal';

const MAX_CONCEPTS = 500;
const MAX_NAME_LENGTH = 160;

export default function BulkAddConceptModal({ open, onClose, onSave, existingConcepts }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setText('');
      setError('');
    }
  }, [open]);

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const existingNames = new Set(existingConcepts.map((concept) => concept.name.toLowerCase()));
  const seenNames = new Set(existingNames);
  const concepts = [];
  let duplicateCount = 0;
  let invalidCount = 0;

  for (const name of lines) {
    if (name.length > MAX_NAME_LENGTH) {
      invalidCount += 1;
      continue;
    }
    const normalized = name.toLowerCase();
    if (seenNames.has(normalized)) {
      duplicateCount += 1;
      continue;
    }
    seenNames.add(normalized);
    concepts.push(name);
  }

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (lines.length > MAX_CONCEPTS) {
      setError(`You can add up to ${MAX_CONCEPTS} concepts at a time.`);
      return;
    }
    if (!concepts.length) {
      setError('There are no new valid concepts to add.');
      return;
    }

    setSaving(true);
    try {
      await onSave({ concepts, duplicateCount, invalidCount });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add concepts in bulk">
      <form onSubmit={submit}>
        <label htmlFor="bulk-concepts" className="label">One concept per line</label>
        <textarea
          id="bulk-concepts"
          autoFocus
          rows={12}
          className="field resize-y"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={'Arrays\nLinked lists\nStacks and queues'}
        />
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {lines.length} non-empty lines · {concepts.length} ready · {duplicateCount} duplicates · {invalidCount} over {MAX_NAME_LENGTH} characters. Maximum {MAX_CONCEPTS} lines.
        </p>
        {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button disabled={saving} className="btn-primary">{saving ? 'Adding…' : 'Add concepts'}</button>
        </div>
      </form>
    </Modal>
  );
}
