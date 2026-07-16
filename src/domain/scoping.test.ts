import { describe, expect, it } from 'vitest';
import { INITIAL_FORM, deriveDossier, validateStep } from './scoping';

describe('validateStep', () => {
  it('requires organization fields', () => {
    expect(validateStep('organization', INITIAL_FORM)).toEqual(
      expect.objectContaining({
        companyName: expect.any(String),
        companySize: expect.any(String),
        industry: expect.any(String),
        regions: expect.any(String),
      }),
    );
  });

  it('accepts a valid organization', () => {
    const data = {
      ...INITIAL_FORM,
      companyName: 'Siam Models',
      companySize: '11–50',
      industry: 'Technology',
      regions: ['Thailand / Southeast Asia'],
    };
    expect(validateStep('organization', data)).toEqual({});
  });

  it('requires a meaningful AI purpose', () => {
    expect(
      validateStep('aiSystem', {
        ...INITIAL_FORM,
        systemName: 'Copilot',
        purpose: 'Too short',
        lifecycle: 'Pilot',
        affectedUsers: ['Business customers'],
      }).purpose,
    ).toMatch(/20/);
  });
});

describe('deriveDossier', () => {
  it('shows both framework tracks and sensitive-user context', () => {
    const data = {
      ...INITIAL_FORM,
      frameworks: 'Both' as const,
      affectedUsers: ['Regulated or vulnerable groups'],
      roles: ['Developer'],
    };
    expect(deriveDossier(data).frameworkLines).toEqual([
      'ISO 42001 · management system',
      'NIST AI RMF · risk lifecycle',
    ]);
    expect(deriveDossier(data).signals).toContain('Elevated impact review');
  });
});
