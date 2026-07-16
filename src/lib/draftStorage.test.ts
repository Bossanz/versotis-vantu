import { expect, it } from 'vitest';
import { INITIAL_FORM } from '../domain/scoping';
import { clearDraft, loadDraft, saveDraft } from './draftStorage';

function memoryStorage(): Storage {
  const map = new Map<string, string>();

  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, value),
  };
}

it('round trips a versioned draft', () => {
  const storage = memoryStorage();
  const data = { ...INITIAL_FORM, companyName: 'Siam Models' };

  expect(saveDraft(storage, data).ok).toBe(true);
  expect(loadDraft(storage)).toEqual({ ok: true, data });
  clearDraft(storage);
  expect(loadDraft(storage).data).toEqual(INITIAL_FORM);
});

it('ignores corrupt data', () => {
  const storage = memoryStorage();
  storage.setItem('trustai:scope:v1', '{bad');

  expect(loadDraft(storage)).toEqual({
    ok: false,
    data: INITIAL_FORM,
    reason: 'Draft could not be restored.',
  });
});
