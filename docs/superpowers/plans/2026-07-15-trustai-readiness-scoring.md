# TrustAI Readiness Scoring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a risk-weighted readiness workspace that scores unique governance tasks overall and separately for ISO 42001 and NIST AI RMF.

**Architecture:** Pure domain modules own the versioned task catalog and deterministic scoring engine. A reducer-backed readiness workspace edits local task progress, derives scores on every change, and replaces the onboarding completion screen. Existing local-only behavior and Gridgeist tokens remain unchanged.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, plain CSS.

## Global Constraints

- Scores are self-assessed readiness guidance, not certification or a formal compliance determination.
- Status multipliers are exactly `0`, `0.25`, `0.5`, and `1`; `not_applicable` is excluded.
- Risk weights are exactly `critical=3`, `high=2`, and `normal=1`.
- Any applicable unverified critical task caps overall readiness at `69` and sets state to `Blocked`.
- Overall counts unique task IDs; ISO and NIST scopes count mapped tasks independently.
- A task cannot remain `verified` without evidence; `not_applicable` requires rationale.
- The starter catalog is `trustai-starter-2026.1` and must be described as implementation guidance.
- No backend, uploads, authentication, or new dependencies.

---

### Task 1: Scoring Domain and Starter Catalog

**Files:**
- Create: `src/domain/readiness.ts`
- Create: `src/domain/readiness.test.ts`
- Create: `src/data/governanceCatalog.ts`

**Interfaces:**
- Produces: `TaskStatus`, `TaskPriority`, `EvidenceReference`, `GovernanceTaskDefinition`, `GovernanceTaskProgress`, `ReadinessResult`, `scoreReadiness(tasks, progress)`, `STARTER_CATALOG`, and `CATALOG_ID`.

- [ ] **Step 1: Write failing scoring tests**

```ts
it('applies risk weights and status multipliers', () => {
  const result = scoreReadiness(tasks, progress);
  expect(result.rawOverall).toBe(58);
});

it('caps overall score when a critical task lacks evidence', () => {
  expect(scoreReadiness(tasks, progress).overall).toBe(69);
  expect(scoreReadiness(tasks, progress).label).toBe('Blocked');
});

it('counts cross-mapped tasks once overall and in both frameworks', () => {
  const result = scoreReadiness(tasks, progress);
  expect(result.overallPoints.possible).toBe(3);
  expect(result.iso?.points.possible).toBe(3);
  expect(result.nist?.points.possible).toBe(3);
});
```

- [ ] **Step 2: Verify RED**

Run: `pnpm test src/domain/readiness.test.ts`

Expected: FAIL because `readiness.ts` does not exist.

- [ ] **Step 3: Implement exact scoring rules**

```ts
export const STATUS_MULTIPLIER = { not_started:0, in_progress:.25, completed:.5, verified:1 } as const;
export const PRIORITY_WEIGHT = { normal:1, high:2, critical:3 } as const;

export function normalizedStatus(progress: GovernanceTaskProgress): Exclude<TaskStatus,'not_applicable'> {
  return progress.status === 'verified' && progress.evidence.length === 0 ? 'completed' : progress.status === 'not_applicable' && !progress.notApplicableReason.trim() ? 'not_started' : progress.status as Exclude<TaskStatus,'not_applicable'>;
}
```

`scoreReadiness` must calculate raw points, cap only overall, return `null` for empty framework scopes, list critical blockers, group category scores, and rank next actions by priority weight then available weighted gain then catalog order.

- [ ] **Step 4: Create the versioned catalog**

Create at least 12 tasks covering policy ownership, inventory, impact assessment, risk assessment, data governance, fairness, oversight, transparency, security, validation, production approval, monitoring, incident response, and retirement. Include ISO/NIST cross-mappings, evidence suggestions, priority, category, and `trustai`/`aws-reference` source notes.

- [ ] **Step 5: Verify GREEN**

Run: `pnpm test src/domain/readiness.test.ts`

Expected: all scoring tests PASS.

### Task 2: Readiness Progress Persistence

**Files:**
- Create: `src/lib/readinessStorage.ts`
- Create: `src/lib/readinessStorage.test.ts`

**Interfaces:**
- Consumes: catalog task IDs and `GovernanceTaskProgress`.
- Produces: `loadReadinessProgress(storage, catalog)`, `saveReadinessProgress(storage, progress)`, and `clearReadinessProgress(storage)`.

- [ ] **Step 1: Write failing persistence tests**

```ts
it('restores only progress for known task ids', () => {
  expect(loadReadinessProgress(storage, catalog)).toEqual([knownProgress]);
});

it('normalizes verified progress without evidence', () => {
  expect(loadReadinessProgress(storage, catalog)[0].status).toBe('completed');
});
```

- [ ] **Step 2: Verify RED**

Run: `pnpm test src/lib/readinessStorage.test.ts`

Expected: FAIL because the adapter does not exist.

- [ ] **Step 3: Implement safe versioned persistence**

Use key `trustai:readiness:v1`, envelope `{ version:1, catalogId:'trustai-starter-2026.1', savedAt, progress }`, safe JSON/type parsing, known-ID filtering, and exception-safe fallback to an empty array.

- [ ] **Step 4: Verify GREEN**

Run: `pnpm test src/lib/readinessStorage.test.ts`

Expected: all persistence tests PASS.

### Task 3: Readiness Workspace UI

**Files:**
- Create: `src/components/readiness/ReadinessWorkspace.tsx`
- Create: `src/components/readiness/ReadinessOverview.tsx`
- Create: `src/components/readiness/GovernanceTaskList.tsx`
- Create: `src/components/readiness/Methodology.tsx`
- Create: `src/components/readiness/ReadinessWorkspace.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: scoped catalog, initial progress, `onProgressChange`.
- Produces: accessible `Overview`, `Governance tasks`, and `Methodology` views.

- [ ] **Step 1: Write failing workspace tests**

```tsx
it('updates scores when task progress and evidence change', async () => {
  render(<ReadinessWorkspace tasks={tasks} initialProgress={[]} />);
  await userEvent.selectOptions(screen.getByLabelText(/Impact assessment status/), 'completed');
  expect(screen.getByText(/50% contribution/)).toBeVisible();
});

it('shows the formula, catalog id, and certification disclaimer', async () => {
  await userEvent.click(screen.getByRole('button',{name:'Methodology'}));
  expect(screen.getByText('trustai-starter-2026.1')).toBeVisible();
  expect(screen.getByText(/not certification/i)).toBeVisible();
});
```

- [ ] **Step 2: Verify RED**

Run: `pnpm test src/components/readiness/ReadinessWorkspace.test.tsx`

Expected: FAIL because workspace components do not exist.

- [ ] **Step 3: Implement the workspace**

Use one dominant overall figure, ISO/NIST figures, earned/possible points, blockers, next actions, grouped task rows, native status selects, evidence label/note editor, rationale validation, polite score announcement, and methodology disclosure. `verified` without evidence must downgrade to `completed`; removing last evidence must do the same.

- [ ] **Step 4: Extend the existing Gridgeist CSS**

Reuse existing tokens. Add `.readiness-shell`, `.score-hero`, `.framework-scores`, `.task-row`, `.score-meter`, `.blocker-list`, and mobile rules. Do not introduce new color hex values or generic repeated card styling.

- [ ] **Step 5: Verify GREEN**

Run: `pnpm test src/components/readiness/ReadinessWorkspace.test.tsx`

Expected: all workspace tests PASS.

### Task 4: Integrate Onboarding with Readiness

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Consumes: `STARTER_CATALOG`, readiness storage, and `ReadinessWorkspace`.
- Produces: onboarding submission opens the scoped readiness workspace and restart clears both onboarding and readiness progress.

- [ ] **Step 1: Write failing integration tests**

```tsx
it('opens readiness workspace after onboarding submission', async () => {
  await completeWizard();
  expect(screen.getByRole('heading',{name:/Overall readiness/})).toBeVisible();
});
```

- [ ] **Step 2: Verify RED**

Run: `pnpm test src/App.test.tsx`

Expected: FAIL because completion still opens the static completion screen.

- [ ] **Step 3: Integrate the workspace**

Replace the completion state with the readiness view. Scope catalog tasks by selected framework and roles, load/save progress, preserve the readiness view after refresh using the completed onboarding draft, and provide a `Start a new scope` action that clears both storage keys.

- [ ] **Step 4: Run final verification**

Run: `pnpm test && pnpm build`

Expected: all tests PASS and Vite production build exits `0`.

