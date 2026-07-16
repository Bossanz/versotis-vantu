export type StepId = 'organization' | 'aiSystem' | 'roles' | 'framework';
export type FrameworkChoice = '' | 'ISO 42001' | 'NIST AI RMF' | 'Both';
export type ScopingFormData = {
  companyName: string;
  companySize: string;
  industry: string;
  regions: string[];
  systemName: string;
  purpose: string;
  lifecycle: string;
  affectedUsers: string[];
  roles: string[];
  frameworks: FrameworkChoice;
  objective: string;
};
export type FieldErrors = Partial<Record<keyof ScopingFormData, string>>;
export type Dossier = {
  frameworkLines: string[];
  signals: string[];
  summary: string;
};

export const INITIAL_FORM: ScopingFormData = {
  companyName: '',
  companySize: '',
  industry: '',
  regions: [],
  systemName: '',
  purpose: '',
  lifecycle: '',
  affectedUsers: [],
  roles: [],
  frameworks: '',
  objective: '',
};

export const STEPS: { id: StepId; label: string; eyebrow: string }[] = [
  { id: 'organization', label: 'Organization', eyebrow: '01 · Context' },
  { id: 'aiSystem', label: 'AI system', eyebrow: '02 · System' },
  { id: 'roles', label: 'Governance role', eyebrow: '03 · Responsibility' },
  { id: 'framework', label: 'Framework scope', eyebrow: '04 · Standard' },
];

export function validateStep(
  step: StepId,
  data: ScopingFormData,
): FieldErrors {
  const errors: FieldErrors = {};
  if (step === 'organization') {
    if (data.companyName.trim().length < 2)
      errors.companyName = 'Enter at least 2 characters.';
    if (!data.companySize) errors.companySize = 'Select a company size.';
    if (!data.industry) errors.industry = 'Select an industry.';
    if (!data.regions.length)
      errors.regions = 'Select at least one operating region.';
  }
  if (step === 'aiSystem') {
    if (data.systemName.trim().length < 2)
      errors.systemName = 'Enter at least 2 characters.';
    if (data.purpose.trim().length < 20)
      errors.purpose = 'Describe the purpose in at least 20 characters.';
    if (!data.lifecycle) errors.lifecycle = 'Select a lifecycle stage.';
    if (!data.affectedUsers.length)
      errors.affectedUsers = 'Select at least one affected group.';
  }
  if (step === 'roles' && !data.roles.length)
    errors.roles = 'Select at least one governance role.';
  if (step === 'framework') {
    if (!data.frameworks) errors.frameworks = 'Select a target framework.';
    if (!data.objective) errors.objective = 'Select a readiness objective.';
  }
  return errors;
}

export function deriveDossier(data: ScopingFormData): Dossier {
  const frameworkLines =
    data.frameworks === 'Both'
      ? [
          'ISO 42001 · management system',
          'NIST AI RMF · risk lifecycle',
        ]
      : data.frameworks
        ? [
            `${data.frameworks} · ${data.frameworks === 'ISO 42001' ? 'management system' : 'risk lifecycle'}`,
          ]
        : ['Framework not selected'];
  const signals = [
    data.lifecycle && `${data.lifecycle} lifecycle`,
    data.roles.length &&
      `${data.roles.length} governance role${data.roles.length > 1 ? 's' : ''}`,
    data.affectedUsers.includes('Regulated or vulnerable groups') &&
      'Elevated impact review',
  ].filter(Boolean) as string[];
  return {
    frameworkLines,
    signals,
    summary:
      data.companyName && data.systemName
        ? `${data.companyName} · ${data.systemName}`
        : 'Scope develops as you answer',
  };
}
