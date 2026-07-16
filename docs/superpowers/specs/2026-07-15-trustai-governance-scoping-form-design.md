# TrustAI Governance Scoping Form — Design Specification

## Purpose

Create the first usable TrustAI product surface: a guided onboarding and governance-scoping form for B2B AI startups. The form converts company and AI-system context into a clear ISO 42001 and NIST AI RMF scope summary. It should help a founder, CTO, lead engineer, or compliance officer understand what the product needs from them without requiring prior framework expertise.

## Success Criteria

- A first-time user can complete the form in approximately five minutes.
- The interface explains why each answer matters without turning the flow into compliance training.
- Users can select ISO 42001, NIST AI RMF, or both and see a tailored review summary.
- Form state survives an accidental page refresh through local draft persistence.
- The experience works with keyboard navigation and at mobile and desktop widths.
- The result establishes the context needed for a future unified governance checklist.

## Scope

### Included

- Four-step onboarding wizard.
- Organization, AI-system, governance-role, and framework-scoping fields.
- Field validation and accessible error feedback.
- Persistent local draft state.
- Review screen and generated scope summary.
- Responsive desktop and mobile compositions.
- Lightweight success state that represents checklist generation.

### Excluded

- Authentication and multi-tenant accounts.
- Backend persistence or APIs.
- The complete governance task manager.
- Evidence uploads and document templates.
- Real ISO/NIST control calculation, certification, or legal conclusions.
- Cloud integrations and automated model evaluation.

## Experience Architecture

The application is a single React/Vite route organized as a four-step workflow followed by review and completion states.

1. **Organization** — company name, company size, industry, and operating regions.
2. **AI system** — system name, purpose, lifecycle stage, and affected user groups.
3. **Governance role** — Developer, Provider, and/or Deployer, with concise definitions.
4. **Framework scope** — ISO 42001, NIST AI RMF, or both, plus the readiness objective.
5. **Review** — a structured dossier summarizing answers and framework implications.
6. **Completion** — confirmation that the tailored governance scope is ready.

Users move forward with one primary action and can return to completed steps without losing data. The review screen provides an edit action for each section.

## Information and Form Requirements

### Organization

- Company name: required free text, 2–100 characters.
- Company size: required single select with `1–10`, `11–50`, `51–200`, and `201+`.
- Industry: required single select with common startup sectors and `Other`.
- Operating regions: required multi-select with `Thailand / Southeast Asia`, `European Union`, `United States`, and `Other`.

### AI System

- System name: required free text, 2–100 characters.
- Purpose: required textarea, 20–500 characters.
- Lifecycle stage: required single select with `Concept`, `Development`, `Pilot`, and `Production`.
- Affected users: required multi-select with `Internal staff`, `Business customers`, `End consumers`, and `Regulated or vulnerable groups`.

### Governance Role

- Roles: required multi-select. At least one of `Developer`, `Provider`, or `Deployer` must be chosen.
- Each option includes a plain-language definition and an example.
- Selecting multiple roles is allowed because startups often build, provide, and operate the same AI system.

### Framework Scope

- Framework: required single choice among `ISO 42001`, `NIST AI RMF`, and `Both`.
- Readiness objective: required single choice among `Internal governance`, `Enterprise customer review`, and `Audit preparation`.
- The interface communicates that TrustAI prepares evidence and readiness; it does not certify the organization.

## Visual Direction

### Thesis

A governance workspace built like a controlled technical dossier: rational grid, strong information order, quiet rules, and one decisive warm accent.

### Gridgeist Translation

- Structural influence: Swiss 12-column grid.
- Expressive influence: editorial type scale and asymmetric balance.
- Product-native motif: framework references, scope metadata, and the evolving dossier summary.
- Visible rules express sequence and alignment; they do not outline every field as a card.
- The form itself is dominant. Decoration remains subordinate to user decisions and framework context.

### Color System

The supplied `color-set.jpg` defines the palette.

- `#0F232E`: primary ink, navigation foundation, and high-contrast surfaces.
- `#FF5532`: primary action, selected progress, focus emphasis, and key highlights.
- `#872822`: destructive or high-risk error emphasis only.
- `#EDEDED`: page background and quiet surface.
- `#D9D9D9`: dividers, disabled controls, and secondary surfaces.
- White may be used as a form surface where needed for contrast.

Semantic status colors are derived conservatively and must meet WCAG AA contrast in their actual component state. Orange is not used for ordinary decoration so that active controls remain obvious.

### Typography and Shape

- Use the repository’s available system sans stack to avoid a network font dependency.
- Display headings use large, compact line-height and restrained weight.
- Labels are clear sans text; technical metadata and step numbers use a system monospace stack.
- Corners are square or subtly rounded, with a single restrained radius scale.
- Shadows are minimal. Borders and surface contrast communicate hierarchy.

### Signature Move

A live “scope dossier” occupies the right-side grid on desktop. It updates as the user answers and displays compact ISO/NIST implications. On mobile it becomes a collapsible summary below the step header, preserving context without competing with the form.

## Responsive Composition

### Desktop

- Top bar contains TrustAI identity, draft status, and workflow context.
- A narrow left rail shows step numbers and completion state.
- The central six-column region contains the current form.
- The right four-column region contains the live scope dossier.
- Major edges align to the same container and grid tracks.

### Mobile

- The left rail becomes a compact progress header with current step and total steps.
- The form occupies the full width.
- The live dossier moves below the header as an expandable summary.
- Actions become a stable bottom region without obscuring inputs.
- Content order is recomposed for one-handed scanning rather than reduced proportionally from desktop.

## Components and Boundaries

- `App`: owns the current view and draft lifecycle.
- `ScopingWizard`: coordinates steps, navigation, and validation gates.
- `StepRail`: presents progress and allows navigation to completed steps.
- `OrganizationStep`, `AiSystemStep`, `GovernanceRoleStep`, `FrameworkStep`: each owns the fields and explanatory content for one subject.
- `ScopeDossier`: derives and displays a summary from current form values; it never mutates form state.
- `ReviewScreen`: displays all answers and section-level edit actions.
- `CompletionScreen`: confirms successful local completion and offers restart.
- Shared field primitives provide consistent labels, help text, validation messages, focus states, and disabled states.

Components remain small and communicate through explicit props. Framework implication copy is stored as structured data rather than embedded across presentation components.

## Data Flow and State

- A single typed `ScopingFormData` object is the source of truth.
- React Hook Form manages field state and validation if already available after scaffolding; otherwise the implementation uses controlled React state without adding unnecessary dependencies.
- On valid step submission, values are committed to the draft and the active step advances.
- Draft data is serialized to `localStorage` after meaningful changes under a versioned key.
- On load, valid compatible draft data is restored. Invalid or obsolete data is ignored safely.
- `ScopeDossier` derives labels and framework implications deterministically from current data.
- Final submission is simulated locally and transitions to the completion state.

## Validation and Error Handling

- Required fields are validated when advancing and revalidated after correction.
- The first invalid field receives focus.
- Each error is associated with its field using accessible description attributes.
- A step-level error summary appears only when it adds navigation value.
- Local-storage failures do not block form completion; the top bar changes from `Draft saved` to `Draft not saved` with a concise explanation.
- Submission simulation prevents duplicate actions and exposes a recoverable failure state if an artificial error path is enabled for testing.
- No copy suggests that completing the form guarantees compliance or certification.

## Interaction and Motion

- Forward and backward actions use native buttons; navigation uses links only where it changes location.
- Selected option panels expose clear checked states and remain operable by keyboard.
- Step changes use a short opacity/translate transition to communicate progression.
- Dossier changes use restrained emphasis on the updated row.
- All animation is disabled or simplified under `prefers-reduced-motion`.
- Focus indicators use a high-contrast outline and are never removed.

## Content Strategy

Copy is direct, product-specific, and educational only where needed. Framework terminology is paired with plain-language consequences. Examples use a fictional B2B AI startup context. The interface avoids invented readiness percentages because the MVP form does not yet contain a validated scoring model.

## Testing and Review

### Functional

- Validate required, minimum-length, maximum-length, and multi-select rules.
- Verify forward/back navigation and editing from the review screen.
- Verify local draft save, restore, reset, invalid-data handling, and storage failure handling.
- Verify derived dossier content for ISO, NIST, and both-framework selections.
- Verify duplicate final submission is prevented.

### Accessibility

- Complete the workflow using keyboard only.
- Verify logical tab order, visible focus, field labels, error associations, and status announcements.
- Check color contrast for default, hover, selected, disabled, focus, success, and error states.
- Verify reduced-motion behavior.

### Responsive and Visual

- Inspect representative mobile, tablet, and desktop widths.
- Check that the desktop grid aligns and that the mobile layout is recomposed cleanly.
- Confirm no horizontal overflow, obscured actions, cramped text, or orphaned controls.
- Compare the rendered interface against the Gridgeist review checklist, prioritizing clarity, hierarchy, alignment, interaction, and accessibility.

## Implementation Constraints

- Build with React and Vite as requested in `PRODUCT.md`.
- Use TypeScript for form contracts and maintainability.
- Keep dependencies minimal; do not add animation or icon libraries for simple effects.
- Use CSS custom properties for the color, spacing, type, border, radius, depth, and motion tokens.
- The initial implementation is frontend-only and must run locally with standard package scripts.

