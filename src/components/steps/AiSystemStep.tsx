import type { FieldErrors, ScopingFormData } from '../../domain/scoping';
import { ChoiceGroup } from '../ChoiceGroup';
import { describedBy, Field } from '../Field';

type Props = { data: ScopingFormData; errors: FieldErrors; update: <K extends keyof ScopingFormData>(key: K, value: ScopingFormData[K]) => void };
const lifecycle = ['Concept', 'Development', 'Pilot', 'Production'];
const affectedUsers = ['Internal staff', 'Business customers', 'End consumers', 'Regulated or vulnerable groups'];

export function AiSystemStep({ data, errors, update }: Props) {
  return <section aria-labelledby="ai-system-title"><h1 id="ai-system-title">AI system</h1><Field id="systemName" label="AI system name" error={errors.systemName}><input id="systemName" value={data.systemName} maxLength={100} aria-invalid={Boolean(errors.systemName)} aria-describedby={describedBy('systemName', false, errors.systemName)} onChange={(event) => update('systemName', event.target.value)} /></Field><Field id="purpose" label="Purpose" help="Describe what the system does and the decisions it supports." error={errors.purpose}><textarea id="purpose" value={data.purpose} maxLength={500} aria-invalid={Boolean(errors.purpose)} aria-describedby={describedBy('purpose', true, errors.purpose)} onChange={(event) => update('purpose', event.target.value)} /></Field><Field id="lifecycle" label="Lifecycle stage" error={errors.lifecycle}><select id="lifecycle" value={data.lifecycle} aria-invalid={Boolean(errors.lifecycle)} aria-describedby={describedBy('lifecycle', false, errors.lifecycle)} onChange={(event) => update('lifecycle', event.target.value)}><option value="">Select lifecycle stage</option>{lifecycle.map((option) => <option key={option}>{option}</option>)}</select></Field><ChoiceGroup legend="Affected users" name="affectedUsers" options={affectedUsers.map((value) => ({ value, label: value }))} selected={data.affectedUsers} multiple error={errors.affectedUsers} onChange={(values) => update('affectedUsers', values)} /></section>;
}
