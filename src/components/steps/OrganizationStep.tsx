import type { FieldErrors, ScopingFormData } from '../../domain/scoping';
import { ChoiceGroup } from '../ChoiceGroup';
import { describedBy, Field } from '../Field';

type Props = { data: ScopingFormData; errors: FieldErrors; update: <K extends keyof ScopingFormData>(key: K, value: ScopingFormData[K]) => void };
const companySizes = ['1–10', '11–50', '51–200', '201+'];
const industries = ['Technology', 'Financial services', 'Healthcare', 'Retail', 'Professional services', 'Other'];
const regions = ['Thailand / Southeast Asia', 'European Union', 'United States', 'Other'];

export function OrganizationStep({ data, errors, update }: Props) {
  return <section aria-labelledby="organization-title"><h1 id="organization-title">Organization</h1><Field id="companyName" label="Company name" error={errors.companyName}><input id="companyName" value={data.companyName} maxLength={100} aria-invalid={Boolean(errors.companyName)} aria-describedby={describedBy('companyName', false, errors.companyName)} onChange={(event) => update('companyName', event.target.value)} /></Field><Field id="companySize" label="Company size" error={errors.companySize}><select id="companySize" value={data.companySize} aria-invalid={Boolean(errors.companySize)} aria-describedby={describedBy('companySize', false, errors.companySize)} onChange={(event) => update('companySize', event.target.value)}><option value="">Select company size</option>{companySizes.map((option) => <option key={option}>{option}</option>)}</select></Field><Field id="industry" label="Industry" error={errors.industry}><select id="industry" value={data.industry} aria-invalid={Boolean(errors.industry)} aria-describedby={describedBy('industry', false, errors.industry)} onChange={(event) => update('industry', event.target.value)}><option value="">Select industry</option>{industries.map((option) => <option key={option}>{option}</option>)}</select></Field><ChoiceGroup legend="Operating regions" name="regions" options={regions.map((value) => ({ value, label: value }))} selected={data.regions} multiple error={errors.regions} onChange={(values) => update('regions', values)} /></section>;
}
