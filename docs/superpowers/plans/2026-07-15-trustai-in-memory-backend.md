# TrustAI In-Memory Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Go/Gin API that owns demo scopes, governance progress, evidence metadata, audit events, and readiness scoring without a database.

**Architecture:** Gin handlers call a service backed by a thread-safe `Store` interface implementation. The service owns validation, catalog scoping, mutations, audit events, and scoring. React uses a small API client and treats the backend response as authoritative.

**Tech Stack:** Go 1.25, Gin, standard-library UUID generation, React 19, TypeScript, Vitest.

## Global Constraints

- No database, Docker, authentication UI, file upload, or cloud dependency.
- Fixed `demo-user` and `demo-organization` identity.
- Data is erased when the backend restarts.
- Every store operation is organization-scoped and mutex protected.
- Server-side scoring exactly matches the approved risk-weighted rules.
- API errors use `{ "error": { "code", "message" } }`.
- Frontend stores only the active scope ID; backend owns task progress and evidence metadata.

---

### Task 1: Go Domain, Catalog, and Scoring

**Files:**
- Create: `backend/go.mod`
- Create: `backend/internal/domain/models.go`
- Create: `backend/internal/catalog/catalog.go`
- Create: `backend/internal/readiness/scoring.go`
- Create: `backend/internal/readiness/scoring_test.go`

**Interfaces:**
- Produces: `domain.Scope`, `TaskDefinition`, `TaskProgress`, `Evidence`, `AuditEvent`, and `readiness.Calculate(definitions, progress)`.

- [ ] Write table-driven failing tests for multipliers, weights, critical cap, cross-mapping, N/A exclusion, and empty scopes.
- [ ] Run `go test ./internal/readiness` and verify RED.
- [ ] Implement models, 13-task catalog `trustai-starter-2026.1`, and pure scoring.
- [ ] Run `go test ./internal/readiness` and verify GREEN.

### Task 2: Store and Service

**Files:**
- Create: `backend/internal/store/store.go`
- Create: `backend/internal/store/memory.go`
- Create: `backend/internal/store/memory_test.go`
- Create: `backend/internal/service/service.go`
- Create: `backend/internal/service/service_test.go`

**Interfaces:**
- Produces: organization-scoped CRUD methods and service methods `CreateScope`, `GetScope`, `Tasks`, `UpdateTask`, `AddEvidence`, `RemoveEvidence`, `Readiness`, `AuditEvents`, and `DeleteScope`.

- [ ] Write failing tests for tenant isolation, copy safety, deletion, missing IDs, verified/evidence rules, N/A rationale, evidence downgrade, and audit events.
- [ ] Run store/service tests and verify RED.
- [ ] Implement `Store`, mutex-protected `MemoryStore`, service validation, UUID generation, task creation, mutations, and audit append.
- [ ] Run store/service tests plus `go test -race ./...` and verify GREEN.

### Task 3: Gin HTTP API

**Files:**
- Create: `backend/internal/api/router.go`
- Create: `backend/internal/api/handlers.go`
- Create: `backend/internal/api/handlers_test.go`
- Create: `backend/cmd/api/main.go`
- Create: `backend/README.md`

**Interfaces:**
- Produces: `GET /health` and the approved `/api/v1/scopes` REST endpoints on `:8080`.

- [ ] Write failing `httptest` workflow tests for health, create/get/delete scope, task mutation, evidence mutation, readiness, audit, validation, missing resources, and CORS.
- [ ] Run API tests and verify RED.
- [ ] Implement Gin router, demo identity middleware, body-size limit, recovery, CORS, consistent errors, handlers, and server entrypoint.
- [ ] Run `go test ./...`, `go test -race ./...`, and `go build ./cmd/api`.

### Task 4: React API Integration

**Files:**
- Create: `src/lib/api.ts`
- Create: `src/lib/api.test.ts`
- Modify: `src/App.tsx`
- Modify: `src/components/readiness/ReadinessWorkspace.tsx`
- Modify: `src/components/readiness/GovernanceTaskList.tsx`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Produces: typed API client, backend-connected onboarding submission, backend task/evidence mutations, API error/retry state, and new-scope deletion.

- [ ] Write failing API-client and App integration tests using mocked `fetch`.
- [ ] Run focused tests and verify RED.
- [ ] Implement typed client using `VITE_API_URL`, store only `trustai:active-scope`, and make backend responses authoritative.
- [ ] Add visible demo-memory disclosure and API-unavailable retry state.
- [ ] Run frontend tests/build and complete end-to-end smoke test with the backend process.

### Final Verification

- [ ] Run `go test ./...` and `go test -race ./...` in `backend/`.
- [ ] Run `go build ./cmd/api` in `backend/`.
- [ ] Run `pnpm test` and `pnpm build` at workspace root.
- [ ] Start backend and frontend; verify `/health` and one scope/readiness workflow.

