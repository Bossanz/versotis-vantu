# TrustAI Risk-Weighted Readiness Scoring — Design Specification

## Purpose

Extend the TrustAI onboarding MVP with a transparent readiness dashboard and governance task manager. The system calculates ISO 42001, NIST AI RMF, and overall readiness percentages from task progress, evidence, risk weighting, and critical blockers. The result is a preparation indicator only; it must never be presented as certification or a formal compliance determination.

## Success Criteria

- A user can understand how every percentage was calculated.
- Updating a task status or its evidence updates all affected scores immediately.
- A cross-mapped task contributes to each relevant framework without being double-counted in the overall score.
- Critical controls can block readiness even when the raw weighted score is high.
- ISO 42001, NIST AI RMF, category, and overall scores are visible separately.
- The starter catalog is clearly identified as implementation guidance rather than a complete reproduction of either standard.
- All scoring behavior is deterministic and covered by unit tests.

## Scope

### Included

- Versioned starter control catalog derived from the local AWS ISO 42001 governance reference and TrustAI product requirements.
- ISO 42001 and NIST AI RMF cross-mapping metadata.
- Task status and evidence-presence controls.
- Pure risk-weighted score calculation.
- Critical-gate cap and blocked status.
- Overall, framework, and category score presentation.
- Critical blockers and prioritized next-action lists.
- Local persistence for task progress.
- A readiness dashboard reached after completing onboarding.

### Excluded

- Claims of ISO certification, conformity, or formal compliance.
- A complete licensed reproduction of ISO/IEC 42001 requirements.
- Auditor approval workflows or cryptographic evidence verification.
- File uploads, cloud storage, backend accounts, and multi-user collaboration.
- Automated AWS, GitHub, model, or infrastructure scanning.
- Automated NIST/ISO legal interpretation.

## Scoring Model

### Task States

Each applicable governance task has one status multiplier:

| Status | Multiplier | Meaning |
| --- | ---: | --- |
| `not_started` | 0.00 | No meaningful work recorded. |
| `in_progress` | 0.25 | Work has begun but is incomplete. |
| `completed` | 0.50 | The task is complete by self-attestation but has no evidence reference. |
| `verified` | 1.00 | The task is complete and at least one evidence reference is present. |
| `not_applicable` | excluded | The task is removed from numerator and denominator. |

The UI must not allow `verified` without evidence. Removing the last evidence reference automatically changes `verified` to `completed`.

### Risk Weights

| Priority | Weight |
| --- | ---: |
| `critical` | 3 |
| `high` | 2 |
| `normal` | 1 |

For each applicable task:

`earned points = risk weight × status multiplier`

For each score scope:

`raw readiness = sum(earned points) ÷ sum(risk weights) × 100`

The displayed value is rounded to the nearest whole number. Internal calculation retains full precision until display.

### Score Scopes

- **Overall:** calculated from unique applicable task IDs so cross-mapped tasks are counted once.
- **ISO 42001:** calculated from applicable tasks mapped to at least one ISO reference.
- **NIST AI RMF:** calculated from applicable tasks mapped to at least one NIST reference.
- **Category:** calculated from applicable tasks in the selected ISO clause group or NIST core function.
- An empty scope displays `Not scoped` rather than `0%`.

### Critical Gate

A critical task passes only when its status is `verified` and it has evidence. If any applicable critical task is not passed:

- the displayed overall readiness is capped at 69%;
- the readiness state is `Blocked`;
- the raw uncapped score remains available in scoring output for transparency;
- every failing critical task appears in the blockers list.

Framework scores remain uncapped so users can see their actual progress, but each affected framework displays a blocker indicator.

### Readiness Labels

When no critical blocker exists:

| Score | Label |
| ---: | --- |
| 0–39 | Initial |
| 40–69 | Developing |
| 70–84 | Managed |
| 85–100 | Audit-ready |

`Audit-ready` must always be accompanied by the disclaimer that the score is not certification or an auditor conclusion.

## Starter Control Catalog

The first catalog is versioned as `trustai-starter-2026.1`. Every task contains:

- stable task ID;
- title and plain-language description;
- category;
- risk priority;
- ISO 42001 references;
- NIST AI RMF references;
- evidence suggestions;
- applicability tags such as role, lifecycle stage, affected users, framework choice, and readiness objective;
- source note distinguishing TrustAI product guidance from the AWS implementation reference.

The initial catalog includes at least these task families:

1. AI policy and governance ownership.
2. AI system inventory and intended-purpose documentation.
3. AI impact assessment.
4. AI risk rating and risk acceptance.
5. Data classification, lineage, privacy, and retention.
6. Bias and fairness assessment.
7. Human oversight and safety controls.
8. Logging, traceability, and transparency.
9. Security and least privilege.
10. Model/system validation and approval.
11. Production approval and change control.
12. Continuous monitoring, incident response, and retirement.

The AWS repository supplies practical implementation examples such as Bedrock Guardrails, CloudTrail, SageMaker Model Cards, Macie, Security Hub, OPA/Rego, and deployment gates. These are evidence suggestions, not mandatory controls for non-AWS users.

## Applicability

The onboarding answer set determines which starter tasks are in scope:

- selected framework controls ISO/NIST score inclusion;
- organization role influences developer, provider, and deployer tasks;
- lifecycle stage hides future operational tasks only when they genuinely do not apply yet; future readiness tasks should normally remain applicable;
- regulated or vulnerable affected users activates enhanced impact, fairness, oversight, and review tasks;
- audit preparation activates stronger evidence expectations;
- `not_applicable` remains a user decision and requires a short rationale.

Applicability rules must be explicit pure data/functions, not hidden inside UI components.

## Data Contracts

```ts
type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'verified'
  | 'not_applicable';

type TaskPriority = 'critical' | 'high' | 'normal';

type EvidenceReference = {
  id: string;
  label: string;
  note: string;
};

type GovernanceTaskDefinition = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  isoRefs: string[];
  nistRefs: string[];
  evidenceSuggestions: string[];
  applicability: ApplicabilityRule[];
  source: 'trustai' | 'aws-reference';
};

type GovernanceTaskProgress = {
  taskId: string;
  status: TaskStatus;
  evidence: EvidenceReference[];
  notApplicableReason: string;
  updatedAt: string;
};
```

Evidence in the frontend MVP is a metadata reference and note, not an uploaded file.

## Scoring Engine Boundaries

The scoring module is pure and UI-independent. It accepts task definitions and progress, then returns:

- raw and capped overall scores;
- framework scores;
- category scores;
- readiness label;
- critical blockers;
- prioritized next actions;
- numerator and denominator point totals for explanation;
- human-readable score reasons.

Invalid progress is normalized safely:

- missing progress becomes `not_started`;
- `verified` without evidence becomes `completed`;
- `not_applicable` without a rationale is rejected by UI validation and treated as applicable by the engine;
- unknown task IDs do not affect scoring;
- duplicate task definitions fail catalog validation in development/tests.

## User Experience

### Navigation

Completing onboarding opens the readiness workspace rather than the previous static completion screen. The workspace provides:

- `Overview` — readiness scores, blockers, and next actions;
- `Governance tasks` — editable task list grouped by category;
- `Methodology` — formula, weights, cap rules, catalog version, and disclaimers.

### Overview

- One dominant overall readiness figure.
- Separate ISO 42001 and NIST AI RMF figures.
- Category progress rows using text, fraction, and percentage so state is not conveyed by color alone.
- A visible `Blocked` treatment when critical gates fail.
- A short explanation such as `18.5 of 31 weighted points earned`.
- Top three next actions ranked by criticality, available weighted gain, and task order.

### Governance Tasks

- Group tasks by governance category rather than generic cards.
- Show title, priority, framework mappings, evidence count, current status, and weighted contribution.
- Allow status changes through a native select or segmented control with accessible labels.
- Provide an evidence metadata editor for label and note.
- Require a rationale for `not_applicable`.
- Update the overview immediately without a page reload.

### Methodology

- Display the complete formula and status multipliers.
- Explain the 69% critical cap.
- Show catalog ID and source notes.
- State that the score is self-assessed readiness guidance and not ISO certification, NIST endorsement, or legal advice.

## Persistence and Privacy

- Store progress locally under a versioned key separate from onboarding answers.
- Persist the catalog version with progress so migrations are explicit.
- Apply the existing local-draft privacy requirements: device-only disclosure, clear-data action, safe runtime validation, and finite retention.
- Never store uploaded file contents because file upload is out of scope.
- A catalog version mismatch falls back safely and preserves only progress for task IDs that still exist.

## Error Handling

- A task status change that violates evidence or rationale rules produces an inline error and preserves the prior valid state.
- Storage failures do not block scoring; the workspace displays `Changes not saved on this device`.
- An invalid catalog prevents the readiness workspace from calculating misleading results and displays a recoverable configuration error.
- Empty framework scopes display `Not scoped`.
- Scores never return `NaN`, negative values, or values above 100.

## Accessibility and Responsive Behavior

- Percentages are accompanied by descriptive text and earned/possible points.
- Progress visuals expose accessible names and values.
- Blockers use text and iconography in addition to color.
- Task editors use native controls with visible focus and associated errors.
- Score updates use a polite status announcement without moving focus unexpectedly.
- Desktop uses the established Gridgeist grid; mobile prioritizes overall score, blockers, next actions, then task categories.
- Motion remains functional and respects `prefers-reduced-motion`.

## Testing Strategy

### Scoring Unit Tests

- every status multiplier;
- every risk weight;
- applicable and not-applicable denominators;
- verified-without-evidence normalization;
- critical cap at high raw scores;
- uncapped state when every critical task passes;
- unique overall task counting and cross-mapped framework counting;
- empty scope handling;
- category totals;
- rounding boundaries;
- stable next-action ordering;
- invalid/duplicate catalog behavior.

### Component and Workflow Tests

- completion transitions into the readiness workspace;
- changing status updates overall and framework scores;
- evidence enables verified status;
- removing evidence downgrades verified status;
- not-applicable requires rationale;
- blocker text and score cap are announced;
- task progress persists and restores safely;
- methodology exposes weights, formula, catalog version, and disclaimer;
- clear-data action removes onboarding and task progress.

### Visual Review

- desktop and mobile score hierarchy;
- long task titles and multiple mapping tags;
- blocked and audit-ready states;
- focus, error, selected, disabled, and storage-failure states;
- contrast for all score and progress states.

## Delivery Boundary

This feature produces a useful readiness estimate from a controlled starter catalog. Production claims must remain bounded: the catalog is implementation guidance, task evidence is self-attested metadata, and the resulting percentage is not a formal ISO/IEC 42001 or NIST determination.
