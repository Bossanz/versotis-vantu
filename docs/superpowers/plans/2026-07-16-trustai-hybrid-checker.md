# TrustAI Hybrid Checker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a demo automated checker that can update governance task progress from mock policy-as-code results.

**Architecture:** Keep this first version frontend-local so it works even when the demo backend is not running. A pure domain function maps check results to task progress, and the Governance tasks UI exposes a `Run automated checks` button that applies the mapping through the existing `onChange` flow.

**Tech Stack:** React, TypeScript, Vitest, Testing Library.

## Global Constraints

- No database required.
- No live AWS, Terraform, or OPA CLI execution in this first demo.
- Use mock pass/fail results that represent files in `aws-iso42001-governance-framework/mock-infra`.
- Preserve manual task editing after automated checks run.
- Keep the implementation scoped to the current readiness workspace.

---

### Task 1: Automated Check Mapper

**Files:**
- Create: `src/domain/automatedChecks.ts`
- Test: `src/domain/automatedChecks.test.ts`

**Interfaces:**
- Produces: `runDemoAutomatedChecks(progress: GovernanceTaskProgress[], mode?: 'passed' | 'failed'): GovernanceTaskProgress[]`
- Consumes: `GovernanceTaskProgress` from `src/domain/readiness.ts`

- [ ] **Step 1: Write the failing test**

```ts
import {expect,it} from 'vitest';
import {runDemoAutomatedChecks} from './automatedChecks';

it('verifies mapped controls when demo checks pass',()=>{
 const result=runDemoAutomatedChecks([], 'passed');
 expect(result).toEqual(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
  expect.objectContaining({taskId:'RAI-001',status:'verified'}),
 ]));
 expect(result.find(item=>item.taskId==='SEC-001')?.evidence[0].label).toMatch(/Automated check passed/);
});

it('keeps failed controls in progress with evidence context',()=>{
 const result=runDemoAutomatedChecks([], 'failed');
 expect(result.find(item=>item.taskId==='SEC-001')).toEqual(expect.objectContaining({status:'in_progress'}));
 expect(result.find(item=>item.taskId==='SEC-001')?.evidence[0].label).toMatch(/Automated check failed/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\domain\\automatedChecks.test.ts --pool=threads --maxWorkers=1`
Expected: FAIL because `src/domain/automatedChecks.ts` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import type {GovernanceTaskProgress,TaskStatus} from './readiness';

const mappedTaskIds=['SEC-001','TR-001','RAI-001','GOV-001'] as const;

export function runDemoAutomatedChecks(progress:GovernanceTaskProgress[],mode:'passed'|'failed'='passed'):GovernanceTaskProgress[]{
 const now=new Date().toISOString();
 const byId=new Map(progress.map(item=>[item.taskId,item]));
 const status:TaskStatus=mode==='passed'?'verified':'in_progress';
 const label=mode==='passed'?'Automated check passed - mock policy-as-code':'Automated check failed - mock policy-as-code';
 for(const taskId of mappedTaskIds){
  const current=byId.get(taskId);
  byId.set(taskId,{
   taskId,
   status,
   evidence:[...(current?.evidence??[]),{id:`${taskId}-auto-${Date.now()}`,label,note:mode}],
   notApplicableReason:current?.notApplicableReason??'',
   updatedAt:now,
  });
 }
 return [...byId.values()];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\domain\\automatedChecks.test.ts --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 2: Governance Tasks UI Trigger

**Files:**
- Modify: `src/components/readiness/GovernanceTaskList.tsx`
- Modify: `src/components/readiness/GovernanceTaskList.test.tsx`

**Interfaces:**
- Consumes: `runDemoAutomatedChecks(progress, 'passed')`
- Produces: a visible `Run automated checks` button.

- [ ] **Step 1: Write the failing test**

```ts
it('runs demo automated checks from the task workspace',async()=>{
 const onChange=vi.fn();
 render(<GovernanceTaskList tasks={STARTER_CATALOG} progress={[]} onChange={onChange}/>);
 await userEvent.click(screen.getByRole('button',{name:'Run automated checks'}));
 expect(onChange).toHaveBeenCalledWith(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
 ]));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\components\\readiness\\GovernanceTaskList.test.tsx --pool=threads --maxWorkers=1`
Expected: FAIL because the button does not exist.

- [ ] **Step 3: Write minimal implementation**

Import `runDemoAutomatedChecks`, then add a toolbar before the task list:

```tsx
<div className="task-toolbar">
 <button type="button" className="primary" onClick={()=>onChange(runDemoAutomatedChecks(progress,'passed'))}>Run automated checks</button>
</div>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\components\\readiness\\GovernanceTaskList.test.tsx --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 3: Verification

**Files:**
- Verify only.

- [ ] **Step 1: Run full frontend tests**

Run: `.\\node_modules\\.bin\\vitest.CMD run --pool=threads --maxWorkers=1`
Expected: all tests pass.

- [ ] **Step 2: Run TypeScript and production build**

Run: `.\\node_modules\\.bin\\tsc.CMD -b`
Expected: exit code 0.

Run: `.\\node_modules\\.bin\\vite.CMD build`
Expected: exit code 0.

- [ ] **Step 3: Confirm user-facing behavior**

Expected: On `Governance tasks`, clicking `Run automated checks` updates mapped tasks and raises readiness score in the workspace.
