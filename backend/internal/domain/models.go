package domain

import "time"

type Scope struct { ID string `json:"id"`; OrganizationID string `json:"organizationId"`; CompanyName string `json:"companyName"`; CompanySize string `json:"companySize"`; Industry string `json:"industry"`; Regions []string `json:"regions"`; SystemName string `json:"systemName"`; Purpose string `json:"purpose"`; Lifecycle string `json:"lifecycle"`; AffectedUsers []string `json:"affectedUsers"`; Roles []string `json:"roles"`; Frameworks string `json:"frameworks"`; Objective string `json:"objective"`; CatalogID string `json:"catalogId"`; CreatedAt time.Time `json:"createdAt"`; UpdatedAt time.Time `json:"updatedAt"` }
type Evidence struct { ID string `json:"id"`; Label string `json:"label"`; Note string `json:"note"`; CreatedAt time.Time `json:"createdAt"` }
type TaskDefinition struct { ID string `json:"id"`; Title string `json:"title"`; Description string `json:"description"`; Category string `json:"category"`; Priority string `json:"priority"`; ISORefs []string `json:"isoRefs"`; NISTRefs []string `json:"nistRefs"`; EvidenceSuggestions []string `json:"evidenceSuggestions"`; Source string `json:"source"` }
type TaskProgress struct { TaskID string `json:"taskId"`; Status string `json:"status"`; Evidence []Evidence `json:"evidence"`; NotApplicableReason string `json:"notApplicableReason"`; UpdatedAt time.Time `json:"updatedAt"` }
type TaskView struct { TaskDefinition; TaskProgress }
type AuditEvent struct { ID string `json:"id"`; ScopeID string `json:"scopeId"`; ActorID string `json:"actorId"`; Type string `json:"type"`; TaskID string `json:"taskId,omitempty"`; Summary string `json:"summary"`; CreatedAt time.Time `json:"createdAt"` }
type Points struct { Earned float64 `json:"earned"`; Possible float64 `json:"possible"` }
type ScopeScore struct { Score int `json:"score"`; Points Points `json:"points"` }
type Readiness struct { RawOverall int `json:"rawOverall"`; Overall int `json:"overall"`; Label string `json:"label"`; OverallPoints Points `json:"overallPoints"`; ISO *ScopeScore `json:"iso"`; NIST *ScopeScore `json:"nist"`; Categories map[string]ScopeScore `json:"categories"`; Blockers []TaskDefinition `json:"blockers"`; NextActions []TaskDefinition `json:"nextActions"` }
