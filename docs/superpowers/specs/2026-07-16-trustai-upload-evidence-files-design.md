# TrustAI Upload Evidence Files Design

## Goal

Add a local upload flow that lets a user attach demo evidence files and automatically map those files to governance tasks so readiness can move from manual-only scoring toward evidence-driven scoring.

## Scope

This first version runs entirely in the browser. It does not upload file contents to the backend, persist files, run OPA, parse full Terraform plans, or connect to AWS. It reads selected `.json`, `.txt`, and `.md` files locally, detects simple policy/evidence signals, and updates existing governance task progress through the current `onChange` flow.

## User Experience

In the `Governance tasks` tab, add an `Upload evidence files` control near `Run automated checks`. The user can select one or more files. After reading them, the UI shows a short status message:

- `Mapped 3 evidence files to governance tasks.` when at least one task is matched.
- `No mapped controls found in selected files.` when no keyword/signal matches.
- `Evidence files could not be read.` when a read operation fails.

Mapped tasks receive an evidence reference using the uploaded file name. JSON files that match control signals are marked `verified`; text/markdown files that match control signals are marked `in_progress` because they represent reviewable documentation rather than machine-verified infrastructure.

## Mapping Rules

Map file name and content case-insensitively:

- `SEC-001`: `iam`, `least privilege`, `wildcard`, `access policy`, `security control`
- `TR-001`: `cloudtrail`, `logging`, `traceability`, `audit log`, `monitoring`
- `GOV-001`: `risk`, `impact assessment`, `assessment`, `residual`
- `RAI-001`: `guardrail`, `human oversight`, `oversight`, `safety control`

Evidence label format:

- JSON: `Uploaded evidence verified - <filename>`
- Text/Markdown: `Uploaded evidence needs review - <filename>`

Evidence note records `local-upload`.

## Architecture

Create a pure domain mapper in `src/domain/evidenceFiles.ts`. It takes `{name, text}` objects plus current progress and returns updated progress with a match count. The React component only reads files and calls this mapper; it does not contain mapping rules.

`GovernanceTaskList.tsx` owns the file input UI because it already owns task-level updates. Existing manual editing remains unchanged.

## Error Handling

If any selected file cannot be read, show the read error message and leave progress unchanged. If files are readable but no rules match, show the no-match message and leave progress unchanged.

## Testing

Add unit tests for the domain mapper:

- JSON file with IAM/logging/guardrail signals verifies mapped controls.
- Markdown/text risk assessment maps as `in_progress`.
- No matching content returns zero matches and preserves progress.

Add component tests for `GovernanceTaskList`:

- Uploading a matching file calls `onChange` with mapped task progress.
- Uploading a non-matching file shows the no-match message.

Run full frontend tests, TypeScript build, and Vite production build before completion.
