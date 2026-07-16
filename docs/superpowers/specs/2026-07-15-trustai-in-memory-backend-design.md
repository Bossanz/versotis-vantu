# TrustAI In-Memory Go Backend — Design Specification

## Purpose

Add a real Go HTTP API behind the TrustAI onboarding and readiness workspace without requiring a database. The backend becomes authoritative for scopes, task progress, evidence metadata, audit events, and readiness calculations. A fixed demo identity keeps the MVP immediately usable while preserving boundaries for future JWT authentication, PostgreSQL, and S3/R2.

## Scope

### Included

- Go backend using Gin.
- Fixed demo user and organization middleware.
- Thread-safe in-memory persistence.
- Scope, task progress, evidence metadata, audit event, and readiness APIs.
- Server-side risk-weighted scoring identical to the approved frontend formula.
- CORS configuration for the local Vite frontend.
- Frontend API client and backend-connected onboarding/readiness workflow.
- Unit, handler, race-safety, and frontend integration tests.

### Excluded

- PostgreSQL, Docker, migrations, authentication UI, JWT, file uploads, S3/R2, email, and multi-user collaboration.
- Persistence after backend restart.
- Certification or formal ISO/NIST compliance claims.

## Runtime Architecture

```text
React/Vite
   -> JSON HTTP API
Gin handlers
   -> Scope service / readiness service
Store interface
   -> MemoryStore (sync.RWMutex)
```

The server listens on `BACKEND_ADDR`, defaulting to `:8080`. The frontend reads `VITE_API_URL`, defaulting to `http://localhost:8080/api/v1`.

## Demo Identity

Every API request under `/api/v1` receives this identity from middleware:

- user ID: `demo-user`
- organization ID: `demo-organization`
- display name: `Demo User`

All store lookups require the organization ID. This prevents handler code from assuming a global unscoped store and allows JWT claims to replace the middleware later.

## Domain Model

### Scope

- ID
- organization ID
- company and AI-system onboarding fields
- selected frameworks and objective
- catalog ID
- created/updated timestamps

### Task Progress

- scope ID and stable task ID
- status: `not_started`, `in_progress`, `completed`, `verified`, `not_applicable`
- not-applicable rationale
- evidence references
- updated timestamp

### Evidence Reference

- ID
- label
- note
- created timestamp

Evidence remains metadata only. The API must not accept or imply file contents.

### Audit Event

- ID
- scope ID
- actor ID
- event type
- task ID where applicable
- summary
- timestamp

Events are appended for scope creation/deletion, task status changes, and evidence addition/removal.

## Store Interface

The service consumes an interface rather than `MemoryStore` directly:

```go
type Store interface {
    CreateScope(context.Context, Scope, []TaskProgress) error
    GetScope(context.Context, orgID, scopeID string) (Scope, error)
    DeleteScope(context.Context, orgID, scopeID string) error
    ListTasks(context.Context, orgID, scopeID string) ([]TaskProgress, error)
    UpdateTask(context.Context, orgID, scopeID string, TaskProgress) error
    AppendAuditEvent(context.Context, orgID, scopeID string, AuditEvent) error
    ListAuditEvents(context.Context, orgID, scopeID string) ([]AuditEvent, error)
}
```

`MemoryStore` owns maps protected by `sync.RWMutex`. Returned structs and slices are copied so callers cannot mutate internal state without a write method.

## API Contract

All JSON errors use:

```json
{ "error": { "code": "not_found", "message": "Scope was not found." } }
```

### Health

- `GET /health` → `200 {"status":"ok"}`

### Scopes

- `POST /api/v1/scopes` validates onboarding data, creates a UUID scope, scopes the starter catalog, creates initial progress, appends an audit event, and returns scope plus readiness.
- `GET /api/v1/scopes/:id` returns scope plus readiness.
- `DELETE /api/v1/scopes/:id` deletes scope-related memory and returns `204`.

### Tasks

- `GET /api/v1/scopes/:id/tasks` returns definitions joined with progress.
- `PUT /api/v1/scopes/:id/tasks/:taskId` accepts status and rationale, validates transitions, updates progress, appends an audit event, and returns task plus readiness.
- `verified` without evidence returns `422`.
- `not_applicable` without a rationale returns `422`.

### Evidence

- `POST /api/v1/scopes/:id/tasks/:taskId/evidence` accepts non-empty label and optional note, generates an evidence ID, appends the reference and audit event, and returns task plus readiness.
- `DELETE /api/v1/scopes/:id/tasks/:taskId/evidence/:evidenceId` removes the reference and appends an audit event.
- Removing the last evidence from a verified task automatically changes it to `completed`.

### Readiness and Audit

- `GET /api/v1/scopes/:id/readiness` returns raw/capped overall score, ISO score, NIST score, category scores, label, blockers, next actions, and point totals.
- `GET /api/v1/scopes/:id/audit-events` returns newest-first events.

## Readiness Rules

- Status multipliers: `0`, `0.25`, `0.5`, `1`.
- Priority weights: critical `3`, high `2`, normal `1`.
- Valid `not_applicable` tasks are excluded.
- Overall counts unique task IDs.
- ISO and NIST scores include tasks mapped to each framework.
- Any applicable critical task not verified with evidence caps overall at `69` and sets label to `Blocked`.
- Empty framework scopes return `null`, not `0`.
- Scores are rounded only for display/API fields; point totals retain fractional values.

## Frontend Data Flow

1. Onboarding submission calls `POST /scopes`.
2. The returned scope ID and readiness open the readiness workspace.
3. Workspace loads tasks and readiness from the API.
4. Status/evidence mutations call their API endpoints and use returned readiness immediately.
5. The frontend displays loading, API unavailable, not found, validation, and retry states.
6. `Start a new scope` deletes the active scope, clears its local scope ID, and returns to onboarding.

Only the active scope ID may remain in `localStorage`; onboarding answers, task progress, and evidence are authoritative in backend memory.

## Validation

- Names: 2–100 characters.
- Purpose: 20–500 characters.
- All select values and arrays must match the approved closed sets.
- Framework must be ISO 42001, NIST AI RMF, or Both.
- Empty and unknown task/evidence IDs return `404`.
- Invalid JSON or state transitions return `422`.
- Request bodies have a conservative size limit.

## Concurrency and Failure Handling

- `MemoryStore` is safe under concurrent requests and verified with `go test -race` where supported.
- Mutations are atomic within the memory store.
- Missing scopes never create implicit records.
- Panics are recovered by Gin middleware and returned as a generic `500` without internal details.
- Restart data loss is stated in README and the UI demo banner.

## Project Structure

```text
backend/
  cmd/api/main.go
  internal/api/router.go
  internal/api/handlers.go
  internal/domain/models.go
  internal/readiness/scoring.go
  internal/catalog/catalog.go
  internal/service/service.go
  internal/store/store.go
  internal/store/memory.go
  go.mod
  README.md
```

## Testing

- Scoring unit tests cover weights, multipliers, cross-mapping, N/A exclusion, critical cap, empty scopes, and rounding.
- Memory store tests cover tenant isolation, copy safety, deletion, missing records, and concurrent reads/writes.
- Handler tests use `httptest` for successful workflow, validation errors, missing resources, status/evidence rules, audit events, and CORS.
- Frontend tests mock the API boundary and verify onboarding submission, loading/error/retry, task mutation, evidence mutation, score refresh, and new-scope deletion.
- Completion requires `go test ./...`, `go test -race ./...` when supported, frontend tests, frontend production build, and backend compilation.

## Delivery Boundary

This backend is intentionally ephemeral. It is suitable for demonstrating the complete TrustAI workflow but not production storage. Replacing `MemoryStore` with PostgreSQL and demo identity with JWT must not require changes to scoring or handler contracts.
