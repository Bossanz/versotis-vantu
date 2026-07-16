import type { FieldErrors, FrameworkChoice, ScopingFormData } from '../../domain/scoping';
import { ChoiceGroup } from '../ChoiceGroup';

type Props = { data: ScopingFormData; errors: FieldErrors; update: <K extends keyof ScopingFormData>(key: K, value: ScopingFormData[K]) => void };
const frameworks = [
  { value: 'ISO 42001', label: 'ISO 42001', description: 'AI management system and organizational controls.' },
  { value: 'NIST AI RMF', label: 'NIST AI RMF', description: 'Govern, map, measure, and manage AI risk.' },
  { value: 'Both', label: 'Both frameworks', description: 'Create one cross-mapped governance scope.' },
];
const objectives = ['Internal governance', 'Enterprise customer review', 'Audit preparation'];

export function FrameworkStep({ data, errors, update }: Props) {
  return <section aria-labelledby="framework-title"><h1 id="framework-title">Framework scope</h1><ChoiceGroup legend="Target framework" name="frameworks" options={frameworks} selected={data.frameworks ? [data.frameworks] : []} error={errors.frameworks} onChange={(values) => update('frameworks', values[0] as FrameworkChoice)} /><ChoiceGroup legend="Readiness objective" name="objective" options={objectives.map((value) => ({ value, label: value }))} selected={data.objective ? [data.objective] : []} error={errors.objective} onChange={(values) => update('objective', values[0])} /></section>;
}
