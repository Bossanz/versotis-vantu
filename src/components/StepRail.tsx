import { STEPS, type StepId } from '../domain/scoping';

type Props = { active: StepId; completed: StepId[]; onSelect: (id: StepId) => void };

export function StepRail({ active, completed, onSelect }: Props) {
  const current = STEPS.findIndex((step) => step.id === active);
  return <nav className="step-rail" aria-label="Form progress"><p className="mobile-progress">Step {current + 1} of {STEPS.length}</p><ol>{STEPS.map((step, index) => <li key={step.id} className={step.id === active ? 'active' : ''}><button type="button" disabled={!completed.includes(step.id) && step.id !== active} aria-current={step.id === active ? 'step' : undefined} onClick={() => onSelect(step.id)}><span>{String(index + 1).padStart(2, '0')}</span> {step.label}</button></li>)}</ol></nav>;
}
