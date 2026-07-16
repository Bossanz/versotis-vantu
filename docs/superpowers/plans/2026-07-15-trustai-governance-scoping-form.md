# TrustAI Governance Scoping Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive React/Vite governance-scoping wizard that turns company and AI-system answers into a reviewable ISO 42001 and NIST AI RMF scope dossier.

**Architecture:** A single-route TypeScript SPA uses one reducer-backed draft as its source of truth. Focused step components collect data, pure domain functions validate and derive the dossier, a versioned local-storage adapter persists drafts, and view-level components render review and completion states.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, semantic HTML, and plain CSS with custom properties.

## Global Constraints

- Build with React and Vite as requested in `PRODUCT.md`.
- Use TypeScript for form contracts and maintainability.
- Keep dependencies minimal; do not add animation or icon libraries for simple effects.
- Use CSS custom properties for color, spacing, type, border, radius, depth, and motion tokens.
- Use `#0F232E`, `#FF5532`, `#872822`, `#EDEDED`, and `#D9D9D9` from `color-set.jpg` in their specified semantic roles.
- The implementation is frontend-only and must run locally with standard package scripts.
- Do not claim certification, compliance, or evidence-backed readiness percentages.
- Support keyboard navigation, visible focus, WCAG AA contrast, and `prefers-reduced-motion`.

---

## File Map

- `package.json` — scripts and dependency manifest.
- `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json` — Vite and TypeScript entry configuration.
- `src/main.tsx` — browser mount point.
- `src/App.tsx` — application view state and workflow composition.
- `src/styles.css` — Gridgeist tokens, 12-column composition, responsive transformations, and interaction states.
- `src/domain/scoping.ts` — form types, constants, validation, dossier derivation, and initial state.
- `src/domain/scoping.test.ts` — pure domain tests.
- `src/lib/draftStorage.ts` — versioned local-storage adapter.
- `src/lib/draftStorage.test.ts` — persistence and corrupt-data tests.
- `src/components/Field.tsx` — shared accessible label/help/error wrapper.
- `src/components/ChoiceGroup.tsx` — keyboard-native radio/checkbox option presentation.
- `src/components/StepRail.tsx` — desktop progress rail and mobile progress header.
- `src/components/ScopeDossier.tsx` — derived read-only context summary.
- `src/components/steps/OrganizationStep.tsx` — organization fields.
- `src/components/steps/AiSystemStep.tsx` — AI-system fields.
- `src/components/steps/GovernanceRoleStep.tsx` — governance-role selection.
- `src/components/steps/FrameworkStep.tsx` — framework and objective selection.
- `src/components/ReviewScreen.tsx` — complete summary and section edit actions.
- `src/components/CompletionScreen.tsx` — completion and restart actions.
- `src/App.test.tsx` — end-to-end component workflow tests.
- `src/test/setup.ts` — DOM matcher setup.

### Task 1: Scaffold the Typed, Tested Vite Application

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `src/main.tsx`
- Create: `src/test/setup.ts`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, and `npm test` scripts; the `#root` browser mount point.

- [ ] **Step 1: Create the package manifest**

```json
{
  "name": "trustai-scoping",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "typescript": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "jsdom": "latest",
    "vitest": "latest"
  }
}
```

- [ ] **Step 2: Create Vite and TypeScript configuration**

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
```

```json
// tsconfig.json
{"files":[],"references":[{"path":"./tsconfig.app.json"}]}
```

```json
// tsconfig.app.json
{"compilerOptions":{"target":"ES2022","useDefineForClassFields":true,"lib":["ES2022","DOM","DOM.Iterable"],"allowJs":false,"skipLibCheck":true,"esModuleInterop":true,"allowSyntheticDefaultImports":true,"strict":true,"forceConsistentCasingInFileNames":true,"module":"ESNext","moduleResolution":"Bundler","resolveJsonModule":true,"isolatedModules":true,"noEmit":true,"jsx":"react-jsx"},"include":["src","vite.config.ts"]}
```

- [ ] **Step 3: Create the browser and test entry points**

```html
<!-- index.html -->
<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0F232E"><title>TrustAI — Governance Scope</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>
```

```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
```

```ts
// src/test/setup.ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 4: Install and verify the test runner**

Run: `pnpm install && pnpm test`

Expected: dependencies install; Vitest exits with code 1 and reports no test files because Task 2 has not created tests yet.

- [ ] **Step 5: Commit if Git is available**

```bash
git add package.json index.html vite.config.ts tsconfig.json tsconfig.app.json src/main.tsx src/test/setup.ts
git commit -m "build: scaffold TrustAI scoping app"
```

If the workspace remains outside a Git repository, record “commit skipped: no Git repository” and continue.

### Task 2: Define and Test the Scoping Domain

**Files:**
- Create: `src/domain/scoping.ts`
- Create: `src/domain/scoping.test.ts`

**Interfaces:**
- Produces: `ScopingFormData`, `StepId`, `INITIAL_FORM`, `validateStep(step, data)`, and `deriveDossier(data)`.

- [ ] **Step 1: Write failing validation and dossier tests**

```ts
// src/domain/scoping.test.ts
import { describe, expect, it } from 'vitest';
import { INITIAL_FORM, deriveDossier, validateStep } from './scoping';

describe('validateStep', () => {
  it('requires organization fields', () => {
    expect(validateStep('organization', INITIAL_FORM)).toEqual(expect.objectContaining({ companyName: expect.any(String), companySize: expect.any(String), industry: expect.any(String), regions: expect.any(String) }));
  });
  it('accepts a valid organization', () => {
    const data = { ...INITIAL_FORM, companyName: 'Siam Models', companySize: '11–50', industry: 'Technology', regions: ['Thailand / Southeast Asia'] };
    expect(validateStep('organization', data)).toEqual({});
  });
  it('requires a meaningful AI purpose', () => {
    expect(validateStep('aiSystem', { ...INITIAL_FORM, systemName: 'Copilot', purpose: 'Too short', lifecycle: 'Pilot', affectedUsers: ['Business customers'] }).purpose).toMatch(/20/);
  });
});

describe('deriveDossier', () => {
  it('shows both framework tracks and sensitive-user context', () => {
    const data = { ...INITIAL_FORM, frameworks: 'Both', affectedUsers: ['Regulated or vulnerable groups'], roles: ['Developer'] };
    expect(deriveDossier(data).frameworkLines).toEqual(['ISO 42001 · management system', 'NIST AI RMF · risk lifecycle']);
    expect(deriveDossier(data).signals).toContain('Elevated impact review');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test -- src/domain/scoping.test.ts`

Expected: FAIL because `src/domain/scoping.ts` does not exist.

- [ ] **Step 3: Implement the domain contract**

```ts
// src/domain/scoping.ts
export type StepId = 'organization' | 'aiSystem' | 'roles' | 'framework';
export type FrameworkChoice = '' | 'ISO 42001' | 'NIST AI RMF' | 'Both';
export type ScopingFormData = {
  companyName: string; companySize: string; industry: string; regions: string[];
  systemName: string; purpose: string; lifecycle: string; affectedUsers: string[];
  roles: string[]; frameworks: FrameworkChoice; objective: string;
};
export type FieldErrors = Partial<Record<keyof ScopingFormData, string>>;
export type Dossier = { frameworkLines: string[]; signals: string[]; summary: string };

export const INITIAL_FORM: ScopingFormData = { companyName:'', companySize:'', industry:'', regions:[], systemName:'', purpose:'', lifecycle:'', affectedUsers:[], roles:[], frameworks:'', objective:'' };
export const STEPS: { id: StepId; label: string; eyebrow: string }[] = [
  { id:'organization', label:'Organization', eyebrow:'01 · Context' },
  { id:'aiSystem', label:'AI system', eyebrow:'02 · System' },
  { id:'roles', label:'Governance role', eyebrow:'03 · Responsibility' },
  { id:'framework', label:'Framework scope', eyebrow:'04 · Standard' },
];

export function validateStep(step: StepId, data: ScopingFormData): FieldErrors {
  const errors: FieldErrors = {};
  if (step === 'organization') {
    if (data.companyName.trim().length < 2) errors.companyName = 'Enter at least 2 characters.';
    if (!data.companySize) errors.companySize = 'Select a company size.';
    if (!data.industry) errors.industry = 'Select an industry.';
    if (!data.regions.length) errors.regions = 'Select at least one operating region.';
  }
  if (step === 'aiSystem') {
    if (data.systemName.trim().length < 2) errors.systemName = 'Enter at least 2 characters.';
    if (data.purpose.trim().length < 20) errors.purpose = 'Describe the purpose in at least 20 characters.';
    if (!data.lifecycle) errors.lifecycle = 'Select a lifecycle stage.';
    if (!data.affectedUsers.length) errors.affectedUsers = 'Select at least one affected group.';
  }
  if (step === 'roles' && !data.roles.length) errors.roles = 'Select at least one governance role.';
  if (step === 'framework') {
    if (!data.frameworks) errors.frameworks = 'Select a target framework.';
    if (!data.objective) errors.objective = 'Select a readiness objective.';
  }
  return errors;
}

export function deriveDossier(data: ScopingFormData): Dossier {
  const frameworkLines = data.frameworks === 'Both' ? ['ISO 42001 · management system','NIST AI RMF · risk lifecycle'] : data.frameworks ? [`${data.frameworks} · ${data.frameworks === 'ISO 42001' ? 'management system' : 'risk lifecycle'}`] : ['Framework not selected'];
  const signals = [data.lifecycle && `${data.lifecycle} lifecycle`, data.roles.length && `${data.roles.length} governance role${data.roles.length > 1 ? 's' : ''}`, data.affectedUsers.includes('Regulated or vulnerable groups') && 'Elevated impact review'].filter(Boolean) as string[];
  return { frameworkLines, signals, summary: data.companyName && data.systemName ? `${data.companyName} · ${data.systemName}` : 'Scope develops as you answer' };
}
```

- [ ] **Step 4: Run the test and commit**

Run: `pnpm test -- src/domain/scoping.test.ts`

Expected: PASS with 4 tests.

```bash
git add src/domain/scoping.ts src/domain/scoping.test.ts
git commit -m "feat: define governance scoping domain"
```

### Task 3: Add Versioned Draft Persistence

**Files:**
- Create: `src/lib/draftStorage.ts`
- Create: `src/lib/draftStorage.test.ts`

**Interfaces:**
- Consumes: `ScopingFormData`, `INITIAL_FORM` from `src/domain/scoping.ts`.
- Produces: `loadDraft(storage)`, `saveDraft(storage, data)`, and `clearDraft(storage)` returning safe result objects.

- [ ] **Step 1: Write failing persistence tests**

```ts
// src/lib/draftStorage.test.ts
import { describe, expect, it } from 'vitest';
import { INITIAL_FORM } from '../domain/scoping';
import { clearDraft, loadDraft, saveDraft } from './draftStorage';

function memoryStorage(): Storage {
  const map = new Map<string,string>();
  return { get length(){return map.size}, clear:()=>map.clear(), getItem:k=>map.get(k)??null, key:i=>[...map.keys()][i]??null, removeItem:k=>void map.delete(k), setItem:(k,v)=>void map.set(k,v) };
}

it('round trips a versioned draft', () => {
  const storage = memoryStorage(); const data = { ...INITIAL_FORM, companyName:'Siam Models' };
  expect(saveDraft(storage, data).ok).toBe(true);
  expect(loadDraft(storage)).toEqual({ ok:true, data });
  clearDraft(storage); expect(loadDraft(storage).data).toEqual(INITIAL_FORM);
});

it('ignores corrupt data', () => {
  const storage = memoryStorage(); storage.setItem('trustai:scope:v1', '{bad');
  expect(loadDraft(storage)).toEqual({ ok:false, data:INITIAL_FORM, reason:'Draft could not be restored.' });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test -- src/lib/draftStorage.test.ts`

Expected: FAIL because `draftStorage.ts` does not exist.

- [ ] **Step 3: Implement the safe storage adapter**

```ts
// src/lib/draftStorage.ts
import { INITIAL_FORM, type ScopingFormData } from '../domain/scoping';
const KEY = 'trustai:scope:v1';
type Result = { ok:boolean; data:ScopingFormData; reason?:string };

export function loadDraft(storage: Storage): Result {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return { ok:true, data:INITIAL_FORM };
    const parsed = JSON.parse(raw) as { version:number; data:ScopingFormData };
    if (parsed.version !== 1 || !parsed.data || typeof parsed.data.companyName !== 'string') throw new Error('invalid');
    return { ok:true, data:{ ...INITIAL_FORM, ...parsed.data } };
  } catch { return { ok:false, data:INITIAL_FORM, reason:'Draft could not be restored.' }; }
}
export function saveDraft(storage: Storage, data: ScopingFormData): Result {
  try { storage.setItem(KEY, JSON.stringify({ version:1, data })); return { ok:true, data }; }
  catch { return { ok:false, data, reason:'Draft not saved on this device.' }; }
}
export function clearDraft(storage: Storage): void { try { storage.removeItem(KEY); } catch { /* reset remains usable */ } }
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test -- src/lib/draftStorage.test.ts`

Expected: PASS with 2 tests.

```bash
git add src/lib/draftStorage.ts src/lib/draftStorage.test.ts
git commit -m "feat: persist versioned scoping drafts"
```

### Task 4: Build Accessible Fields and All Four Steps

**Files:**
- Create: `src/components/Field.tsx`
- Create: `src/components/ChoiceGroup.tsx`
- Create: `src/components/steps/OrganizationStep.tsx`
- Create: `src/components/steps/AiSystemStep.tsx`
- Create: `src/components/steps/GovernanceRoleStep.tsx`
- Create: `src/components/steps/FrameworkStep.tsx`
- Create: `src/components/steps/steps.test.tsx`

**Interfaces:**
- Consumes: `ScopingFormData`, `FieldErrors`.
- Produces: each step accepts `{ data, errors, update }`, where `update<K extends keyof ScopingFormData>(key: K, value: ScopingFormData[K]): void`.

- [ ] **Step 1: Write a failing accessible-step test**

```tsx
// src/components/steps/steps.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { INITIAL_FORM } from '../../domain/scoping';
import { GovernanceRoleStep } from './GovernanceRoleStep';

it('announces the role error and updates selections', async () => {
  const update = vi.fn();
  render(<GovernanceRoleStep data={INITIAL_FORM} errors={{ roles:'Select at least one governance role.' }} update={update} />);
  expect(screen.getByText('Select at least one governance role.')).toHaveAttribute('role','alert');
  await userEvent.click(screen.getByRole('checkbox', { name:/Developer/ }));
  expect(update).toHaveBeenCalledWith('roles', ['Developer']);
});
```

- [ ] **Step 2: Run it and verify failure**

Run: `pnpm test -- src/components/steps/steps.test.tsx`

Expected: FAIL because the step component does not exist.

- [ ] **Step 3: Implement shared accessible primitives**

```tsx
// src/components/Field.tsx
import type { ReactNode } from 'react';
export function Field({ id, label, help, error, children }:{ id:string; label:string; help?:string; error?:string; children:ReactNode }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{help && <p id={`${id}-help`} className="help">{help}</p>}<div>{children}</div>{error && <p id={`${id}-error`} className="error" role="alert">{error}</p>}</div>;
}
export const describedBy = (id:string, help:boolean, error?:string) => [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
```

```tsx
// src/components/ChoiceGroup.tsx
export function ChoiceGroup({ legend, name, options, selected, multiple=false, error, onChange }:{ legend:string; name:string; options:{value:string;label:string;description?:string}[]; selected:string[]; multiple?:boolean; error?:string; onChange:(values:string[])=>void }) {
  return <fieldset className="choice-group" aria-describedby={error ? `${name}-error` : undefined}><legend>{legend}</legend><div className="choice-grid">{options.map(option => { const checked=selected.includes(option.value); return <label className={`choice ${checked?'is-selected':''}`} key={option.value}><input type={multiple?'checkbox':'radio'} name={name} value={option.value} checked={checked} onChange={()=>onChange(multiple ? checked ? selected.filter(v=>v!==option.value) : [...selected,option.value] : [option.value])}/><span><strong>{option.label}</strong>{option.description && <small>{option.description}</small>}</span></label> })}</div>{error && <p id={`${name}-error`} className="error" role="alert">{error}</p>}</fieldset>;
}
```

- [ ] **Step 4: Implement the four step components**

Create a shared prop type in each file:

```tsx
type Props={data:ScopingFormData;errors:FieldErrors;update:<K extends keyof ScopingFormData>(key:K,value:ScopingFormData[K])=>void};
```

Each component must render the exact fields and choices from the approved design. Use native `input`, `textarea`, and `select` elements wrapped by `Field`; use `ChoiceGroup` for regions, affected users, roles, framework, and objective. Use these exact option arrays:

```ts
const companySizes=['1–10','11–50','51–200','201+'];
const industries=['Technology','Financial services','Healthcare','Retail','Professional services','Other'];
const regions=['Thailand / Southeast Asia','European Union','United States','Other'];
const lifecycle=['Concept','Development','Pilot','Production'];
const affectedUsers=['Internal staff','Business customers','End consumers','Regulated or vulnerable groups'];
const roles=[
  {value:'Developer',label:'Developer',description:'Builds or materially changes the AI system.'},
  {value:'Provider',label:'Provider',description:'Offers the AI system to customers or partners.'},
  {value:'Deployer',label:'Deployer',description:'Operates the AI system in a real workflow.'}
];
const frameworks=[
  {value:'ISO 42001',label:'ISO 42001',description:'AI management system and organizational controls.'},
  {value:'NIST AI RMF',label:'NIST AI RMF',description:'Govern, map, measure, and manage AI risk.'},
  {value:'Both',label:'Both frameworks',description:'Create one cross-mapped governance scope.'}
];
const objectives=['Internal governance','Enterprise customer review','Audit preparation'];
```

For text inputs, set `aria-invalid={Boolean(errors.field)}` and `aria-describedby={describedBy(...)}`. Set `maxLength={100}` on names and `maxLength={500}` on purpose.

- [ ] **Step 5: Run tests and commit**

Run: `pnpm test -- src/components/steps/steps.test.tsx`

Expected: PASS.

```bash
git add src/components
git commit -m "feat: add accessible governance form steps"
```

### Task 5: Compose the Wizard, Dossier, Review, and Completion Flow

**Files:**
- Create: `src/components/StepRail.tsx`
- Create: `src/components/ScopeDossier.tsx`
- Create: `src/components/ReviewScreen.tsx`
- Create: `src/components/CompletionScreen.tsx`
- Create: `src/App.tsx`
- Create: `src/App.test.tsx`

**Interfaces:**
- Consumes: domain functions, storage adapter, and step components.
- Produces: exported `App` component and the full working form workflow.

- [ ] **Step 1: Write failing workflow tests**

```tsx
// src/App.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { App } from './App';

beforeEach(()=>localStorage.clear());

it('blocks progress and focuses the first invalid field', async () => {
  render(<App />); await userEvent.click(screen.getByRole('button',{name:/Continue/}));
  expect(screen.getByLabelText('Company name')).toHaveFocus();
  expect(screen.getByText('Enter at least 2 characters.')).toBeVisible();
});

it('restores a saved company name', async () => {
  const first=render(<App />); await userEvent.type(screen.getByLabelText('Company name'),'Siam Models'); first.unmount();
  render(<App />); expect(screen.getByLabelText('Company name')).toHaveValue('Siam Models');
});
```

- [ ] **Step 2: Run and verify failure**

Run: `pnpm test -- src/App.test.tsx`

Expected: FAIL because `App.tsx` does not exist.

- [ ] **Step 3: Implement supporting views**

```tsx
// src/components/StepRail.tsx
import { STEPS, type StepId } from '../domain/scoping';
export function StepRail({active,completed,onSelect}:{active:StepId;completed:StepId[];onSelect:(id:StepId)=>void}) { const current=STEPS.findIndex(s=>s.id===active); return <nav className="step-rail" aria-label="Form progress"><p className="mobile-progress">Step {current+1} of {STEPS.length}</p><ol>{STEPS.map((step,index)=><li key={step.id} className={step.id===active?'active':''}><button type="button" disabled={!completed.includes(step.id) && step.id!==active} aria-current={step.id===active?'step':undefined} onClick={()=>onSelect(step.id)}><span>{String(index+1).padStart(2,'0')}</span>{step.label}</button></li>)}</ol></nav> }
```

```tsx
// src/components/ScopeDossier.tsx
import { deriveDossier, type ScopingFormData } from '../domain/scoping';
export function ScopeDossier({data}:{data:ScopingFormData}) { const d=deriveDossier(data); return <aside className="dossier" aria-label="Live scope dossier"><div className="dossier-head"><p>Live scope</p><span>Draft</span></div><h2>{d.summary}</h2><section><h3>Framework tracks</h3>{d.frameworkLines.map(x=><p key={x}>{x}</p>)}</section><section><h3>Current signals</h3>{d.signals.length ? <ul>{d.signals.map(x=><li key={x}>{x}</li>)}</ul> : <p>Complete the form to reveal scope signals.</p>}</section><small>Readiness guidance only. TrustAI does not issue certification.</small></aside> }
```

`ReviewScreen` receives `{ data, onEdit, onSubmit, submitting }`, renders four semantic sections with the submitted values, and exposes buttons named `Edit Organization`, `Edit AI system`, `Edit Governance role`, and `Edit Framework scope`. `CompletionScreen` receives `onRestart` and renders the heading `Governance scope ready`, a certification disclaimer, and a `Start another scope` button.

- [ ] **Step 4: Implement reducer-backed App orchestration**

```tsx
// src/App.tsx
import { useEffect, useReducer, useRef, useState } from 'react';
import { INITIAL_FORM, STEPS, validateStep, type FieldErrors, type ScopingFormData, type StepId } from './domain/scoping';
import { clearDraft, loadDraft, saveDraft } from './lib/draftStorage';
import { StepRail } from './components/StepRail';
import { ScopeDossier } from './components/ScopeDossier';
import { OrganizationStep } from './components/steps/OrganizationStep';
import { AiSystemStep } from './components/steps/AiSystemStep';
import { GovernanceRoleStep } from './components/steps/GovernanceRoleStep';
import { FrameworkStep } from './components/steps/FrameworkStep';
import { ReviewScreen } from './components/ReviewScreen';
import { CompletionScreen } from './components/CompletionScreen';

type View=StepId|'review'|'complete';
function reducer(state:ScopingFormData, action:{key:keyof ScopingFormData;value:ScopingFormData[keyof ScopingFormData]}|{reset:true}) { return 'reset' in action ? INITIAL_FORM : {...state,[action.key]:action.value}; }
export function App(){
  const restored=useRef(loadDraft(localStorage));
  const [data,dispatch]=useReducer(reducer,restored.current.data);
  const [view,setView]=useState<View>('organization'); const [completed,setCompleted]=useState<StepId[]>([]); const [errors,setErrors]=useState<FieldErrors>({}); const [saveState,setSaveState]=useState(restored.current.ok?'Draft saved':'Draft not restored'); const [submitting,setSubmitting]=useState(false);
  useEffect(()=>{ const id=setTimeout(()=>setSaveState(saveDraft(localStorage,data).ok?'Draft saved':'Draft not saved'),250); return()=>clearTimeout(id) },[data]);
  const update=<K extends keyof ScopingFormData>(key:K,value:ScopingFormData[K])=>dispatch({key,value});
  const next=()=>{ if(view==='review'||view==='complete')return; const found=validateStep(view,data); setErrors(found); if(Object.keys(found).length){ requestAnimationFrame(()=>document.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby] input')?.focus()); return; } setCompleted(x=>[...new Set([...x,view])]); const index=STEPS.findIndex(s=>s.id===view); setView(index===STEPS.length-1?'review':STEPS[index+1].id); setErrors({}); };
  const stepProps={data,errors,update}; const Step=view==='organization'?OrganizationStep:view==='aiSystem'?AiSystemStep:view==='roles'?GovernanceRoleStep:FrameworkStep;
  const restart=()=>{clearDraft(localStorage);dispatch({reset:true});setCompleted([]);setView('organization');};
  const submit=async()=>{setSubmitting(true);await new Promise(r=>setTimeout(r,450));clearDraft(localStorage);setSubmitting(false);setView('complete');};
  if(view==='complete')return <CompletionScreen onRestart={restart}/>;
  return <><header className="topbar"><a className="skip" href="#main">Skip to form</a><strong>TrustAI</strong><p>Governance scoping / MVP</p><span role="status">{saveState}</span></header><main id="main" className="app-grid"><StepRail active={view==='review'?'framework':view} completed={completed} onSelect={setView}/><section className="form-panel">{view==='review'?<ReviewScreen data={data} onEdit={setView} onSubmit={submit} submitting={submitting}/>:<><p className="eyebrow">{STEPS.find(s=>s.id===view)?.eyebrow}</p><Step {...stepProps}/><div className="actions">{view!=='organization'&&<button type="button" className="secondary" onClick={()=>setView(STEPS[STEPS.findIndex(s=>s.id===view)-1].id)}>Back</button>}<button type="button" className="primary" onClick={next}>Continue</button></div></>}</section><ScopeDossier data={data}/></main></>;
}
```

- [ ] **Step 5: Run workflow tests and commit**

Run: `pnpm test -- src/App.test.tsx`

Expected: PASS with 2 tests.

```bash
git add src/App.tsx src/App.test.tsx src/components
git commit -m "feat: compose TrustAI scoping workflow"
```

### Task 6: Apply the Gridgeist Visual System and Responsive Behavior

**Files:**
- Create: `src/styles.css`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Consumes: class names emitted by Task 4 and Task 5.
- Produces: desktop 12-column layout, mobile recomposition, visible interaction states, and reduced-motion behavior.

- [ ] **Step 1: Add a structural regression test**

```tsx
it('exposes progress, form, and live dossier landmarks', () => {
  render(<App />);
  expect(screen.getByRole('navigation',{name:'Form progress'})).toBeVisible();
  expect(screen.getByRole('main')).toBeVisible();
  expect(screen.getByRole('complementary',{name:'Live scope dossier'})).toBeVisible();
});
```

- [ ] **Step 2: Implement the tokenized visual system**

Create `src/styles.css` with these required foundations, then style all emitted classes without introducing new colors outside semantic translucent variants:

```css
:root{--ink:#0f232e;--accent:#ff5532;--danger:#872822;--paper:#ededed;--line:#d9d9d9;--white:#fff;--muted:#5a6870;--s1:.375rem;--s2:.625rem;--s3:1rem;--s4:1.5rem;--s5:2.25rem;--s6:3.5rem;--radius:6px;--rule:1px solid var(--line);--fast:140ms;--slow:260ms;--ease:cubic-bezier(.2,.8,.2,1);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:var(--paper);font-synthesis:none}
*{box-sizing:border-box}body{margin:0;min-width:320px;min-height:100vh;background:var(--paper)}button,input,select,textarea{font:inherit}button{cursor:pointer}button:disabled{cursor:not-allowed}a,button,input,select,textarea{outline-offset:3px}:focus-visible{outline:3px solid var(--accent)}
.skip{position:fixed;left:1rem;top:-5rem;background:var(--white);padding:.75rem;z-index:20}.skip:focus{top:1rem}
.topbar{min-height:72px;display:grid;grid-template-columns:2fr 7fr 3fr;align-items:center;padding:0 clamp(1rem,4vw,4rem);border-bottom:1px solid #2d414b;background:var(--ink);color:var(--white)}.topbar p,.topbar span{margin:0;font:12px/1.2 ui-monospace,monospace;letter-spacing:.04em}.topbar span{text-align:right}
.app-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));min-height:calc(100vh - 72px);max-width:1600px;margin:auto}.step-rail{grid-column:span 2;padding:var(--s5) var(--s4);border-right:var(--rule)}.step-rail ol{list-style:none;padding:0;margin:0}.step-rail li{border-top:var(--rule)}.step-rail button{width:100%;display:flex;gap:var(--s3);padding:var(--s3) 0;border:0;background:transparent;text-align:left;color:var(--muted)}.step-rail .active button{color:var(--ink);font-weight:700}.step-rail .active span{color:var(--accent)}.mobile-progress{display:none}
.form-panel{grid-column:span 6;background:var(--white);padding:clamp(2rem,5vw,5rem);animation:enter var(--slow) var(--ease)}.dossier{grid-column:span 4;background:var(--ink);color:var(--white);padding:clamp(1.5rem,4vw,4rem);border-left:1px solid #2d414b}.dossier-head{display:flex;justify-content:space-between;border-bottom:1px solid #52636c;padding-bottom:var(--s3)}.dossier h2{font-size:clamp(1.75rem,3vw,3.5rem);line-height:.98}.dossier section{border-top:1px solid #52636c;padding-block:var(--s4)}.dossier h3,.eyebrow{font:12px/1.2 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em;color:var(--accent)}
.field,.choice-group{margin:0 0 var(--s5)}label,legend{font-weight:700}legend{margin-bottom:var(--s3)}.help,.error{font-size:.875rem}.help{color:var(--muted)}.error{color:var(--danger);font-weight:700}input[type=text],textarea,select{width:100%;margin-top:var(--s2);padding:.875rem;border:1px solid #99a1a5;border-radius:var(--radius);background:var(--white)}textarea{min-height:132px;resize:vertical}.choice-group{border:0;padding:0}.choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:var(--rule);border-left:var(--rule)}.choice{display:flex;gap:var(--s3);padding:var(--s3);border-right:var(--rule);border-bottom:var(--rule);font-weight:400;transition:background var(--fast)}.choice.is-selected{background:#ff553214;box-shadow:inset 4px 0 var(--accent)}.choice small{display:block;margin-top:.25rem;color:var(--muted)}
.actions{display:flex;justify-content:flex-end;gap:var(--s3);padding-top:var(--s4);border-top:var(--rule)}.primary,.secondary{min-height:46px;padding:.75rem 1.25rem;border-radius:var(--radius);font-weight:700}.primary{border:1px solid var(--accent);background:var(--accent);color:var(--ink)}.primary:hover{background:#ff6b4d}.secondary{border:1px solid var(--ink);background:transparent;color:var(--ink)}
@keyframes enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media(max-width:900px){.topbar{grid-template-columns:1fr auto}.topbar p{display:none}.app-grid{display:block}.step-rail{padding:var(--s3);border:0;border-bottom:var(--rule)}.step-rail ol{display:none}.mobile-progress{display:block;margin:0;font:12px/1.2 ui-monospace,monospace}.form-panel{padding:var(--s5) var(--s3)}.dossier{border:0}.choice-grid{grid-template-columns:1fr}.actions{position:sticky;bottom:0;background:var(--white);padding:var(--s3);margin:var(--s5) calc(var(--s3)*-1) calc(var(--s5)*-1)}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
```

- [ ] **Step 3: Run tests and production build**

Run: `pnpm test && pnpm build`

Expected: all tests PASS; TypeScript and Vite complete without errors and create `dist/`.

- [ ] **Step 4: Commit**

```bash
git add src/styles.css src/App.test.tsx
git commit -m "style: apply Gridgeist governance dossier system"
```

### Task 7: Visual, Responsive, and Accessibility Verification

**Files:**
- Modify only files implicated by verified defects.

**Interfaces:**
- Consumes: complete application from Tasks 1–6.
- Produces: verified desktop/mobile implementation and a clean final test/build run.

- [ ] **Step 1: Run the application**

Run: `pnpm dev --host 127.0.0.1`

Expected: Vite reports a local URL and the app loads without console errors.

- [ ] **Step 2: Inspect representative viewports**

Inspect at `390×844`, `768×1024`, and `1440×1000`. Complete the workflow at each width. Verify no horizontal overflow; desktop uses 2/6/4 columns; mobile shows the compact progress header, full-width form, dossier after the form region, and unobscured sticky actions.

- [ ] **Step 3: Run the Gridgeist review checklist**

Read `C:\Users\CHAWAKAN\.codex\skills\gridgeist\references\review-checklist.md`. Check and fix issues in this order: clarity, hierarchy, alignment, typography/color, interaction/responsiveness, accessibility, implementation quality. Confirm that borders reveal relationships, the form is dominant, orange remains controlled, and no repeated generic SaaS cards were introduced.

- [ ] **Step 4: Verify keyboard and error behavior**

Using only Tab, Shift+Tab, Space, Enter, and arrow keys, complete the flow. Trigger every empty-step error and verify the first invalid field receives focus, error text is announced, selected controls remain visible, disabled step navigation cannot be activated, and restart clears the stored draft.

- [ ] **Step 5: Run final verification**

Run: `pnpm test && pnpm build`

Expected: every test PASS and the production build exits 0.

- [ ] **Step 6: Commit final corrections if Git is available**

```bash
git add src
git commit -m "fix: complete responsive and accessibility review"
```

If no corrections were required or Git remains unavailable, do not create an empty commit.

