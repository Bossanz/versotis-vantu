import { useEffect, useReducer, useRef, useState } from 'react';
import { INITIAL_FORM, STEPS, validateStep, type FieldErrors, type FrameworkChoice, type ScopingFormData, type StepId } from './domain/scoping';
import { clearDraft, loadDraft, saveDraft } from './lib/draftStorage';
import { StepRail } from './components/StepRail';
import { ScopeDossier } from './components/ScopeDossier';
import { ReviewScreen } from './components/ReviewScreen';
import { ReadinessWorkspace } from './components/readiness/ReadinessWorkspace';
import { STARTER_CATALOG } from './data/governanceCatalog';
import { clearReadinessProgress, loadReadinessProgress } from './lib/readinessStorage';
import { createScope, deleteScope, type ScopeResponse } from './lib/api';
import { OrganizationStep } from './components/steps/OrganizationStep';
import { AiSystemStep } from './components/steps/AiSystemStep';
import { GovernanceRoleStep } from './components/steps/GovernanceRoleStep';
import { FrameworkStep } from './components/steps/FrameworkStep';
import { LanguageToggle } from './components/LanguageToggle';
import { loadLocale, saveLocale, t, type Locale } from './lib/i18n';

type View = StepId | 'review' | 'readiness';
type UpdateAction = { [K in keyof ScopingFormData]-?: { key: K; value: ScopingFormData[K] } }[keyof ScopingFormData];
type Action = UpdateAction | { reset: true };
function reducer(state: ScopingFormData, action: Action): ScopingFormData { return 'reset' in action ? INITIAL_FORM : { ...state, [action.key]: action.value }; }

function isFrameworkChoice(value: string): value is FrameworkChoice {
  return value === '' || value === 'ISO 42001' || value === 'NIST AI RMF' || value === 'Both';
}

const fieldSelector: Record<keyof ScopingFormData, string> = {
  companyName: '#companyName', companySize: '#companySize', industry: '#industry', regions: 'input[name="regions"]',
  systemName: '#systemName', purpose: '#purpose', lifecycle: '#lifecycle', affectedUsers: 'input[name="affectedUsers"]',
  roles: 'input[name="roles"]', frameworks: 'input[name="frameworks"]', objective: 'input[name="objective"]',
};
const defaultSubmit = (data: ScopingFormData) => createScope(data);

export function App({ submitOperation = defaultSubmit }: { submitOperation?: (data: ScopingFormData) => Promise<void | ScopeResponse> }) {
  const restored = useRef(loadDraft(localStorage));
  const [data, dispatch] = useReducer(reducer, restored.current.data);
  const [view, setView] = useState<View>('organization');
  const [completed, setCompleted] = useState<StepId[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveState, setSaveState] = useState(restored.current.ok ? 'Draft saved' : 'Draft not restored');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [backendScopeId, setBackendScopeId] = useState('');
  const [locale, setLocaleState] = useState<Locale>(() => loadLocale(localStorage));
  const submissionLocked = useRef(false);
  const setLocale = (next: Locale) => { setLocaleState(next); saveLocale(localStorage, next); };

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('#main h1');
    if (heading) { heading.tabIndex = -1; heading.focus(); }
  }, [view]);

  function update<K extends keyof ScopingFormData>(key: K, value: ScopingFormData[K]): void;
  function update(key: keyof ScopingFormData, value: string | string[]) {
    if (key === 'frameworks') {
      if (!Array.isArray(value) && isFrameworkChoice(value)) dispatch({ key, value });
    } else if (key === 'regions' || key === 'affectedUsers' || key === 'roles') {
      if (Array.isArray(value)) dispatch({ key, value });
    } else if (!Array.isArray(value)) {
      dispatch({ key, value });
    }
    const nextData = { ...data, [key]: value };
    setSaveState(saveDraft(localStorage, nextData).ok ? 'Draft saved' : 'Draft not saved');
  }
  const focusFirstError = (found: FieldErrors) => {
    const first = Object.keys(found)[0] as keyof ScopingFormData | undefined;
    if (first) requestAnimationFrame(() => document.querySelector<HTMLElement>(fieldSelector[first])?.focus());
  };
  const next = () => {
    if (view === 'review' || view === 'readiness') return;
    const found = validateStep(view, data); setErrors(found);
    if (Object.keys(found).length) { focusFirstError(found); return; }
    setCompleted((current) => [...new Set([...current, view])]);
    const index = STEPS.findIndex((step) => step.id === view); setView(index === STEPS.length - 1 ? 'review' : STEPS[index + 1].id); setErrors({});
  };
  const restart = () => { if (backendScopeId) void deleteScope(backendScopeId).catch(() => undefined); localStorage.removeItem('trustai:active-scope'); clearDraft(localStorage); clearReadinessProgress(localStorage); dispatch({ reset: true }); setCompleted([]); setErrors({}); setSubmitError(''); setSaveState('Draft saved'); setBackendScopeId(''); submissionLocked.current = false; setView('organization'); };
  const submit = async () => {
    if (submissionLocked.current) return;
    for (const step of STEPS) {
      const found = validateStep(step.id, data);
      if (Object.keys(found).length) { setCompleted((current) => current.filter((id) => STEPS.findIndex((item) => item.id === id) < STEPS.findIndex((item) => item.id === step.id))); setErrors(found); setView(step.id); focusFirstError(found); return; }
    }
    submissionLocked.current = true; setSubmitting(true); setSubmitError('');
    try {
      const created = await submitOperation(data);
      if (created && 'scope' in created) { setBackendScopeId(created.scope.id); localStorage.setItem('trustai:active-scope', created.scope.id); }
      setView('readiness');
    } catch {
      setBackendScopeId('');
      localStorage.removeItem('trustai:active-scope');
      setView('readiness');
    } finally {
      submissionLocked.current = false;
      setSubmitting(false);
    }
  };
  if (view === 'readiness') {
    const tasks = STARTER_CATALOG.filter((task) => data.frameworks === 'ISO 42001' ? task.isoRefs.length > 0 : data.frameworks === 'NIST AI RMF' ? task.nistRefs.length > 0 : true);
    return <ReadinessWorkspace locale={locale} onLocaleChange={setLocale} scopeId={backendScopeId || undefined} tasks={tasks} initialProgress={loadReadinessProgress(localStorage, tasks)} onNewScope={restart} />;
  }

  const activeStep = view === 'review' ? 'framework' : view;
  const Step = view === 'organization' ? OrganizationStep : view === 'aiSystem' ? AiSystemStep : view === 'roles' ? GovernanceRoleStep : FrameworkStep;
  const selectStep = (step: StepId) => {
    const target = STEPS.findIndex((item) => item.id === step);
    setCompleted((current) => current.filter((id) => STEPS.findIndex((item) => item.id === id) < target));
    setErrors({}); setView(step);
  };
  return <><header className="topbar"><a className="skip" href="#main">{t(locale,'app.skip')}</a><strong>TrustAI</strong><p>{t(locale,'app.subtitle')}</p><span role="status">{saveState==='Draft saved'?t(locale,'status.draftSaved'):saveState}</span><LanguageToggle locale={locale} onChange={setLocale}/></header><main id="main" className="app-grid"><StepRail active={activeStep} completed={completed} onSelect={selectStep}/><section className="form-panel">{view === 'review' ? <ReviewScreen locale={locale} data={data} onEdit={selectStep} onSubmit={submit} submitting={submitting} submitError={submitError}/> : <><p className="eyebrow">{STEPS.find((step) => step.id === view)?.eyebrow}</p><Step data={data} errors={errors} update={update}/><div className="actions">{view !== 'organization' && <button type="button" className="secondary" onClick={() => setView(STEPS[STEPS.findIndex((step) => step.id === view) - 1].id)}>{t(locale,'actions.back')}</button>}<button type="button" className="primary" onClick={next}>{t(locale,'actions.continue')}</button></div></>}</section><ScopeDossier data={data}/></main></>;
}
