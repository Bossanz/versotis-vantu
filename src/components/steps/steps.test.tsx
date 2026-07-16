import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { INITIAL_FORM } from '../../domain/scoping';
import { AiSystemStep } from './AiSystemStep';
import { FrameworkStep } from './FrameworkStep';
import { GovernanceRoleStep } from './GovernanceRoleStep';
import { OrganizationStep } from './OrganizationStep';

afterEach(cleanup);

it('announces the role error and updates selections', async () => {
  const update = vi.fn();
  render(<GovernanceRoleStep data={INITIAL_FORM} errors={{ roles: 'Select at least one governance role.' }} update={update} />);
  expect(screen.getByText('Select at least one governance role.')).toHaveAttribute('role', 'alert');
  await userEvent.click(screen.getByRole('checkbox', { name: /Developer/ }));
  expect(update).toHaveBeenCalledWith('roles', ['Developer']);
});

it('renders and updates every organization field with accessible errors', async () => {
  const update = vi.fn();
  const { container } = render(<OrganizationStep data={INITIAL_FORM} errors={{ companyName: 'Name error', regions: 'Region error' }} update={update} />);
  const name = screen.getByRole('textbox', { name: /Company name/i });
  expect(name).toHaveAttribute('maxlength', '100');
  expect(name).toHaveAttribute('aria-invalid', 'true');
  expect(name).toHaveAccessibleDescription(expect.stringContaining('Name error'));
  await userEvent.type(name, 'A');
  expect(update).toHaveBeenCalledWith('companyName', 'A');
  const companySize = screen.getByRole('combobox', { name: /Company size/i });
  expect(within(companySize).getAllByRole('option').map((option) => option.textContent)).toEqual(['Select company size', '1–10', '11–50', '51–200', '201+']);
  await userEvent.selectOptions(companySize, '11–50');
  expect(update).toHaveBeenCalledWith('companySize', '11–50');
  const industry = screen.getByRole('combobox', { name: /Industry/i });
  expect(within(industry).getAllByRole('option').map((option) => option.textContent)).toEqual(['Select industry', 'Technology', 'Financial services', 'Healthcare', 'Retail', 'Professional services', 'Other']);
  await userEvent.selectOptions(industry, 'Healthcare');
  expect(update).toHaveBeenCalledWith('industry', 'Healthcare');
  expect(within(container).getAllByRole('checkbox').map((choice) => choice.getAttribute('value'))).toEqual(['Thailand / Southeast Asia', 'European Union', 'United States', 'Other']);
  await userEvent.click(screen.getByRole('checkbox', { name: 'European Union' }));
  expect(update).toHaveBeenCalledWith('regions', ['European Union']);
  expect(screen.getByText('Region error')).toHaveAttribute('role', 'alert');
  const regionsGroup = screen.getByRole('group', { name: 'Operating regions' });
  expect(regionsGroup).toHaveAttribute('aria-describedby', 'regions-error');
  expect(document.getElementById(regionsGroup.getAttribute('aria-describedby')!)).toHaveTextContent('Region error');
});

it('renders and updates every AI system field', async () => {
  const update = vi.fn();
  const { container } = render(<AiSystemStep data={INITIAL_FORM} errors={{ purpose: 'Purpose error' }} update={update} />);
  expect(screen.getByRole('textbox', { name: /AI system name/i })).toHaveAttribute('maxlength', '100');
  await userEvent.type(screen.getByRole('textbox', { name: /AI system name/i }), 'A');
  expect(update).toHaveBeenCalledWith('systemName', 'A');
  const purpose = screen.getByRole('textbox', { name: /Purpose/i });
  expect(purpose).toHaveAttribute('maxlength', '500');
  expect(purpose).toHaveAttribute('aria-invalid', 'true');
  expect(purpose).toHaveAccessibleDescription('Describe what the system does and the decisions it supports. Purpose error');
  await userEvent.type(purpose, 'A');
  expect(update).toHaveBeenCalledWith('purpose', 'A');
  const lifecycle = screen.getByRole('combobox', { name: /Lifecycle/i });
  expect(within(lifecycle).getAllByRole('option').map((option) => option.textContent)).toEqual(['Select lifecycle stage', 'Concept', 'Development', 'Pilot', 'Production']);
  await userEvent.selectOptions(lifecycle, 'Pilot');
  expect(update).toHaveBeenCalledWith('lifecycle', 'Pilot');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Business customers' }));
  expect(update).toHaveBeenCalledWith('affectedUsers', ['Business customers']);
  expect(within(container).getAllByRole('checkbox').map((choice) => choice.getAttribute('value'))).toEqual(['Internal staff', 'Business customers', 'End consumers', 'Regulated or vulnerable groups']);
});

it('reflects controlled selections and removes a selected checkbox', async () => {
  const update = vi.fn();
  render(<GovernanceRoleStep data={{ ...INITIAL_FORM, roles: ['Developer'] }} errors={{}} update={update} />);
  expect(screen.getByRole('checkbox', { name: /Developer/ })).toBeChecked();
  await userEvent.click(screen.getByRole('checkbox', { name: /Developer/ }));
  expect(update).toHaveBeenCalledWith('roles', []);
});

it('renders framework and objective choices as single-select groups', async () => {
  const update = vi.fn();
  const { container } = render(<FrameworkStep data={INITIAL_FORM} errors={{ frameworks: 'Framework error', objective: 'Objective error' }} update={update} />);
  expect(within(container).getAllByRole('radio').map((choice) => choice.getAttribute('value'))).toEqual(['ISO 42001', 'NIST AI RMF', 'Both', 'Internal governance', 'Enterprise customer review', 'Audit preparation']);
  await userEvent.click(screen.getByRole('radio', { name: /Both frameworks/ }));
  expect(update).toHaveBeenCalledWith('frameworks', 'Both');
  await userEvent.click(screen.getByRole('radio', { name: 'Audit preparation' }));
  expect(update).toHaveBeenCalledWith('objective', 'Audit preparation');
  expect(screen.getByText('Framework error')).toHaveAttribute('role', 'alert');
  expect(screen.getByText('Objective error')).toHaveAttribute('role', 'alert');
});

it('reflects controlled single-select choices', () => {
  render(<FrameworkStep data={{ ...INITIAL_FORM, frameworks: 'NIST AI RMF', objective: 'Internal governance' }} errors={{}} update={vi.fn()} />);
  expect(screen.getByRole('radio', { name: /NIST AI RMF/ })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Internal governance' })).toBeChecked();
});
