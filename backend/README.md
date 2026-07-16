# TrustAI Demo Backend

Go/Gin API with a thread-safe in-memory store. It uses the fixed identities `demo-user` and `demo-organization`. All scopes, progress, evidence references, and audit events are erased whenever the process restarts.

```powershell
$env:GOCACHE="$PWD\.gocache"
go run ./cmd/api
```

The API listens on `http://localhost:8080`; health is available at `/health`. Evidence endpoints store labels and notes only, never file contents. Readiness results are self-assessed guidance and not certification.
