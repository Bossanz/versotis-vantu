import type { FieldErrors, ScopingFormData } from '../../domain/scoping';
import { ChoiceGroup } from '../ChoiceGroup';

type Props = { data: ScopingFormData; errors: FieldErrors; update: <K extends keyof ScopingFormData>(key: K, value: ScopingFormData[K]) => void };
const roles = [
  { value: 'Developer', label: 'Developer', description: 'Builds or materially changes the AI system.' },
  { value: 'Provider', label: 'Provider', description: 'Offers the AI system to customers or partners.' },
  { value: 'Deployer', label: 'Deployer', description: 'Operates the AI system in a real workflow.' },
];

export function GovernanceRoleStep({ data, errors, update }: Props) {
  return <section aria-labelledby="role-title"><h1 id="role-title">Governance role</h1><ChoiceGroup legend="Select your governance roles" name="roles" options={roles} selected={data.roles} multiple error={errors.roles} onChange={(values) => update('roles', values)} /></section>;
}
