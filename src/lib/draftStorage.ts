import { INITIAL_FORM, type ScopingFormData } from '../domain/scoping';

const KEY = 'trustai:scope:v1';

type Result = {
  ok: boolean;
  data: ScopingFormData;
  reason?: string;
};

export function loadDraft(storage: Storage): Result {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return { ok: true, data: INITIAL_FORM };

    const parsed = JSON.parse(raw) as {
      version: number;
      data: ScopingFormData;
    };
    if (
      parsed.version !== 1 ||
      !parsed.data ||
      typeof parsed.data.companyName !== 'string'
    ) {
      throw new Error('invalid');
    }

    return { ok: true, data: { ...INITIAL_FORM, ...parsed.data } };
  } catch {
    return {
      ok: false,
      data: INITIAL_FORM,
      reason: 'Draft could not be restored.',
    };
  }
}

export function saveDraft(storage: Storage, data: ScopingFormData): Result {
  try {
    storage.setItem(KEY, JSON.stringify({ version: 1, data }));
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      data,
      reason: 'Draft not saved on this device.',
    };
  }
}

export function clearDraft(storage: Storage): void {
  try {
    storage.removeItem(KEY);
  } catch {
    // Reset remains usable when device storage is unavailable.
  }
}
