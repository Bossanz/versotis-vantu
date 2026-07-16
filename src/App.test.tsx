import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from './App';

beforeEach(() => {
  localStorage.clear();
  vi.useRealTimers();
});

afterEach(cleanup);

async function completeScope() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Company name'), 'Siam Models');
  await user.selectOptions(screen.getByLabelText('Company size'), '201+');
  await user.selectOptions(screen.getByLabelText('Industry'), 'Technology');
  await user.click(screen.getByLabelText('Thailand / Southeast Asia'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.type(screen.getByLabelText('AI system name'), 'Credit Guide');
  await user.type(
    screen.getByLabelText('Purpose'),
    'Supports credit application review decisions.',
  );
  await user.selectOptions(screen.getByLabelText('Lifecycle stage'), 'Pilot');
  await user.click(screen.getByLabelText('Business customers'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('checkbox', { name: /Developer/ }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('radio', { name: /ISO 42001/ }));
  await user.click(screen.getByRole('radio', { name: /Internal governance/ }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  return user;
}

async function reachRoles() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Company name'), 'Siam Models');
  await user.selectOptions(screen.getByLabelText('Company size'), '201+');
  await user.selectOptions(screen.getByLabelText('Industry'), 'Technology');
  await user.click(screen.getByLabelText('Thailand / Southeast Asia'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.type(screen.getByLabelText('AI system name'), 'Credit Guide');
  await user.type(screen.getByLabelText('Purpose'), 'Supports credit application review decisions.');
  await user.selectOptions(screen.getByLabelText('Lifecycle stage'), 'Pilot');
  await user.click(screen.getByLabelText('Business customers'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  return user;
}

it('blocks progress and focuses the first invalid field', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: /Continue/ }));
  await waitFor(() => expect(screen.getByLabelText('Company name')).toHaveFocus());
  expect(screen.getByText('Enter at least 2 characters.')).toBeVisible();
});

it('focuses the first invalid choice for regions, roles, and framework', async () => {
  const first = render(<App />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Company name'), 'Siam Models');
  await user.selectOptions(screen.getByLabelText('Company size'), '201+');
  await user.selectOptions(screen.getByLabelText('Industry'), 'Technology');
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(screen.getByLabelText('Thailand / Southeast Asia')).toHaveFocus());

  first.unmount(); localStorage.clear(); render(<App />);
  const roleUser = await reachRoles();
  await roleUser.click(screen.getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(screen.getByRole('checkbox', { name: /Developer/ })).toHaveFocus());

  await roleUser.click(screen.getByRole('checkbox', { name: /Developer/ }));
  await roleUser.click(screen.getByRole('button', { name: 'Continue' }));
  await roleUser.click(screen.getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(screen.getByRole('radio', { name: /ISO 42001/ })).toHaveFocus());
});

it('restores a saved company name', async () => {
  const first = render(<App />);
  await userEvent.type(screen.getByLabelText('Company name'), 'Siam Models');
  first.unmount();
  render(<App />);
  expect(screen.getByLabelText('Company name')).toHaveValue('Siam Models');
});

it('exposes progress and dossier landmarks and only enables visited steps', async () => {
  render(<App />);
  expect(screen.getByRole('navigation', { name: 'Form progress' })).toBeVisible();
  expect(screen.getByRole('complementary', { name: 'Live scope dossier' })).toBeVisible();
  expect(screen.getByRole('button', { name: /02 AI system/ })).toBeDisabled();

  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Company name'), 'Siam Models');
  await user.selectOptions(screen.getByLabelText('Company size'), '201+');
  await user.selectOptions(screen.getByLabelText('Industry'), 'Technology');
  await user.click(screen.getByLabelText('Thailand / Southeast Asia'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByRole('button', { name: /01 Organization/ })).toBeEnabled();
  await user.click(screen.getByRole('button', { name: /01 Organization/ }));
  expect(screen.getByLabelText('Company name')).toHaveValue('Siam Models');
});

it('exposes progress, form, and live dossier landmarks', () => {
  render(<App />);
  expect(screen.getByRole('navigation', { name: 'Form progress' })).toBeVisible();
  expect(screen.getByRole('main')).toBeVisible();
  expect(screen.getByRole('complementary', { name: 'Live scope dossier' })).toBeVisible();
});

it('reviews every section and lets each edit action return to its step', async () => {
  render(<App />);
  const user = await completeScope();
  expect(screen.getByRole('heading', { name: 'Review scope' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Review scope' })).toHaveFocus();
  expect(screen.getByText('Siam Models')).toBeVisible();
  for (const name of ['Organization', 'AI system', 'Governance role', 'Framework scope']) {
    expect(screen.getByRole('region', { name })).toBeVisible();
  }

  const edits = [
    ['Edit Organization', 'Organization'],
    ['Edit AI system', 'AI system'],
    ['Edit Governance role', 'Governance role'],
    ['Edit Framework scope', 'Framework scope'],
  ] as const;
  for (const [button, heading] of edits) {
    await user.click(screen.getByRole('button', { name: button }));
    expect(screen.getByRole('heading', { name: heading })).toBeVisible();
    expect(screen.getByRole('heading', { name: heading })).toHaveFocus();
    while (!screen.queryByRole('heading', { name: 'Review scope' })) {
      await user.click(screen.getByRole('button', { name: 'Continue' }));
    }
  }
});

it('invalidates edited and later steps and blocks submission until all steps are valid', async () => {
  const submitOperation = vi.fn().mockResolvedValue(undefined);
  render(<App submitOperation={submitOperation} />);
  const user = await completeScope();
  await user.click(screen.getByRole('button', { name: 'Edit Organization' }));
  await user.clear(screen.getByLabelText('Company name'));
  expect(screen.getByRole('button', { name: /02 AI system/ })).toBeDisabled();
  expect(screen.queryByRole('button', { name: 'Submit scope' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByText('Enter at least 2 characters.')).toBeVisible();
  expect(submitOperation).not.toHaveBeenCalled();
});

it('moves focus to each destination heading after client-side navigation', async () => {
  render(<App />);
  const user = userEvent.setup();
  expect(screen.getByRole('heading', { name: 'Organization' })).toHaveFocus();
  await user.type(screen.getByLabelText('Company name'), 'Siam Models');
  await user.selectOptions(screen.getByLabelText('Company size'), '201+');
  await user.selectOptions(screen.getByLabelText('Industry'), 'Technology');
  await user.click(screen.getByLabelText('Thailand / Southeast Asia'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByRole('heading', { name: 'AI system' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: /01 Organization/ }));
  expect(screen.getByRole('heading', { name: 'Organization' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Organization' })).toHaveFocus();
});

it('prevents duplicate submission and opens readiness workspace', async () => {
  const submitOperation = vi.fn().mockResolvedValue(undefined);
  render(<App submitOperation={submitOperation} />);
  const user = await completeScope();
  const submit = screen.getByRole('button', { name: 'Submit scope' });
  await user.dblClick(submit);
  expect(submit).toBeDisabled();
  expect(submit).toHaveTextContent('Submitting');
  expect(await screen.findByRole('heading', { name: 'Overall readiness' })).toBeVisible();
  expect(submitOperation).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/weighted points earned/i)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Governance tasks' })).toBeVisible();
});

it('falls back to local readiness mode when backend submission fails', async () => {
  const submitOperation = vi.fn().mockRejectedValueOnce(new Error('network unavailable'));
  render(<App submitOperation={submitOperation} />);
  const user = await completeScope();
  await user.click(screen.getByRole('button', { name: 'Submit scope' }));
  expect(await screen.findByRole('heading', { name: 'Overall readiness' })).toBeVisible();
  expect(screen.getByText(/Progress saved on this device/i)).toBeVisible();
  expect(submitOperation).toHaveBeenCalledTimes(1);
});

it('switches core UI copy to Thai and persists the locale', async () => {
  const submitOperation = vi.fn().mockResolvedValue(undefined);
  render(<App submitOperation={submitOperation} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'TH' }));
  expect(screen.getByRole('button', { name: 'ถัดไป' })).toBeVisible();
  expect(localStorage.getItem('trustai:locale')).toBe('th');
  await user.type(screen.getByLabelText('Company name'), 'Siam Models');
  await user.selectOptions(screen.getByLabelText('Company size'), '201+');
  await user.selectOptions(screen.getByLabelText('Industry'), 'Technology');
  await user.click(screen.getByLabelText('Thailand / Southeast Asia'));
  await user.click(screen.getByRole('button', { name: 'ถัดไป' }));
  await user.type(screen.getByLabelText('AI system name'), 'Credit Guide');
  await user.type(screen.getByLabelText('Purpose'), 'Supports credit application review decisions.');
  await user.selectOptions(screen.getByLabelText('Lifecycle stage'), 'Pilot');
  await user.click(screen.getByLabelText('Business customers'));
  await user.click(screen.getByRole('button', { name: 'ถัดไป' }));
  await user.click(screen.getByRole('checkbox', { name: /Developer/ }));
  await user.click(screen.getByRole('button', { name: 'ถัดไป' }));
  await user.click(screen.getByRole('radio', { name: /ISO 42001/ }));
  await user.click(screen.getByRole('radio', { name: /Internal governance/ }));
  await user.click(screen.getByRole('button', { name: 'ถัดไป' }));
  await user.click(screen.getByRole('button', { name: 'ส่ง Scope' }));
  expect(await screen.findByRole('button', { name: 'งานกำกับดูแล' })).toBeVisible();
});
