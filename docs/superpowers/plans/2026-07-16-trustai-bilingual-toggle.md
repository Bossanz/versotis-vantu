# TrustAI Bilingual Toggle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a lightweight TH/EN toggle for core TrustAI UI copy.

**Architecture:** A small i18n helper owns locale load/save and dictionary lookup. `App` owns locale state and passes translated labels into the readiness workspace and governance task list. This first pass keeps the full governance task catalog in English.

**Tech Stack:** React, TypeScript, Vitest, Testing Library.

## Global Constraints

- Support `en` and `th`.
- Save selected locale in `localStorage` as `trustai:locale`.
- Default to `en`.
- Keep English compliance terms where useful.
- Do not translate full governance task catalog titles/descriptions in this pass.
- Do not add external i18n dependencies.

---

### Task 1: i18n Helper

**Files:**
- Create: `src/lib/i18n.ts`
- Test: `src/lib/i18n.test.ts`

**Interfaces:**
- Produces: `type Locale='en'|'th'`
- Produces: `loadLocale(storage:Storage):Locale`
- Produces: `saveLocale(storage:Storage,locale:Locale):boolean`
- Produces: `t(locale:Locale,key:TranslationKey):string`

- [ ] **Step 1: Write failing tests**

```ts
import {expect,it} from 'vitest';
import {loadLocale,saveLocale,t} from './i18n';

function memory():Storage{const data=new Map<string,string>();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>void data.set(k,v),removeItem:k=>void data.delete(k),clear:()=>data.clear(),key:i=>[...data.keys()][i]??null,get length(){return data.size}} as Storage}

it('defaults to English and persists Thai locale',()=>{
 const storage=memory();
 expect(loadLocale(storage)).toBe('en');
 expect(saveLocale(storage,'th')).toBe(true);
 expect(loadLocale(storage)).toBe('th');
});

it('falls back to the key when a translation is missing',()=>{
 expect(t('th','missing.key' as never)).toBe('missing.key');
});

it('translates core readiness labels',()=>{
 expect(t('th','nav.governanceTasks')).toBe('งานกำกับดูแล');
 expect(t('th','actions.runAutomatedChecks')).toBe('รัน Automated checks');
});
```

- [ ] **Step 2: Run RED**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\lib\\i18n.test.ts --pool=threads --maxWorkers=1`
Expected: FAIL because `i18n.ts` does not exist.

- [ ] **Step 3: Implement helper**

Create dictionary with keys for topbar, nav, readiness, and governance actions.

- [ ] **Step 4: Run GREEN**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\lib\\i18n.test.ts --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 2: Language Toggle Component

**Files:**
- Create: `src/components/LanguageToggle.tsx`
- Test: `src/components/LanguageToggle.test.tsx`

**Interfaces:**
- Consumes: `Locale`
- Produces: `LanguageToggle({locale,onChange})`

- [ ] **Step 1: Write failing test**

```tsx
import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach,expect,it,vi} from 'vitest';
import {LanguageToggle} from './LanguageToggle';

afterEach(cleanup);

it('switches locale with pressed state',async()=>{
 const onChange=vi.fn();
 render(<LanguageToggle locale="en" onChange={onChange}/>);
 expect(screen.getByRole('button',{name:'EN'})).toHaveAttribute('aria-pressed','true');
 await userEvent.click(screen.getByRole('button',{name:'TH'}));
 expect(onChange).toHaveBeenCalledWith('th');
});
```

- [ ] **Step 2: Run RED**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\components\\LanguageToggle.test.tsx --pool=threads --maxWorkers=1`
Expected: FAIL because component does not exist.

- [ ] **Step 3: Implement component**

Create two buttons `TH` and `EN` with `aria-pressed`.

- [ ] **Step 4: Run GREEN**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\components\\LanguageToggle.test.tsx --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 3: Wire Locale Into App and Readiness

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/readiness/ReadinessWorkspace.tsx`
- Modify: `src/components/readiness/GovernanceTaskList.tsx`
- Modify: `src/components/readiness/ReadinessOverview.tsx`
- Modify: `src/components/readiness/Methodology.tsx`
- Modify: `src/App.test.tsx`
- Modify: `src/components/readiness/ReadinessWorkspace.test.tsx`
- Modify: `src/components/readiness/GovernanceTaskList.test.tsx`

**Interfaces:**
- `ReadinessWorkspace` accepts `locale: Locale`
- `GovernanceTaskList`, `ReadinessOverview`, and `Methodology` accept `locale: Locale`

- [ ] **Step 1: Write failing App test**

Add test that clicks `TH` and expects Thai topbar/readiness text after submit.

- [ ] **Step 2: Run RED**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\App.test.tsx --pool=threads --maxWorkers=1`
Expected: FAIL because toggle does not exist.

- [ ] **Step 3: Implement wiring**

Use `loadLocale`, `saveLocale`, `t`, and `LanguageToggle` in topbars. Translate core readiness nav/action labels.

- [ ] **Step 4: Update existing tests for new required prop**

Pass `locale="en"` in direct `ReadinessWorkspace`/`GovernanceTaskList` tests.

- [ ] **Step 5: Run targeted tests**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\App.test.tsx src\\components\\readiness\\ReadinessWorkspace.test.tsx src\\components\\readiness\\GovernanceTaskList.test.tsx --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 4: Styling and Verification

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Add compact toggle CSS**

Style `.language-toggle` as a segmented control matching the existing grid UI.

- [ ] **Step 2: Full tests**

Run: `.\\node_modules\\.bin\\vitest.CMD run --pool=threads --maxWorkers=1`
Expected: all tests pass.

- [ ] **Step 3: TypeScript and build**

Run: `.\\node_modules\\.bin\\tsc.CMD -b`
Expected: exit code 0.

Run: `.\\node_modules\\.bin\\vite.CMD build`
Expected: exit code 0.
