package store
import("context";"sync";"trustai/backend/internal/domain")
type record struct{scope domain.Scope;tasks map[string]domain.TaskProgress;audit []domain.AuditEvent}
type Memory struct{mu sync.RWMutex;records map[string]*record}
func NewMemory()*Memory{return &Memory{records:map[string]*record{}}}
func key(org,id string)string{return org+"/"+id}
func copyProgress(p domain.TaskProgress)domain.TaskProgress{p.Evidence=append([]domain.Evidence(nil),p.Evidence...);return p}
func(m *Memory)CreateScope(_ context.Context,s domain.Scope,tasks []domain.TaskProgress)error{m.mu.Lock();defer m.mu.Unlock();r:=&record{scope:s,tasks:map[string]domain.TaskProgress{}};for _,p:=range tasks{r.tasks[p.TaskID]=copyProgress(p)};m.records[key(s.OrganizationID,s.ID)]=r;return nil}
func(m *Memory)GetScope(_ context.Context,org,id string)(domain.Scope,error){m.mu.RLock();defer m.mu.RUnlock();r,ok:=m.records[key(org,id)];if !ok{return domain.Scope{},ErrNotFound};s:=r.scope;s.Regions=append([]string(nil),s.Regions...);s.AffectedUsers=append([]string(nil),s.AffectedUsers...);s.Roles=append([]string(nil),s.Roles...);return s,nil}
func(m *Memory)DeleteScope(_ context.Context,org,id string)error{m.mu.Lock();defer m.mu.Unlock();k:=key(org,id);if _,ok:=m.records[k];!ok{return ErrNotFound};delete(m.records,k);return nil}
func(m *Memory)ListTasks(_ context.Context,org,id string)([]domain.TaskProgress,error){m.mu.RLock();defer m.mu.RUnlock();r,ok:=m.records[key(org,id)];if !ok{return nil,ErrNotFound};out:=make([]domain.TaskProgress,0,len(r.tasks));for _,p:=range r.tasks{out=append(out,copyProgress(p))};return out,nil}
func(m *Memory)UpdateTask(_ context.Context,org,id string,p domain.TaskProgress)error{m.mu.Lock();defer m.mu.Unlock();r,ok:=m.records[key(org,id)];if !ok{return ErrNotFound};if _,ok=r.tasks[p.TaskID];!ok{return ErrNotFound};r.tasks[p.TaskID]=copyProgress(p);return nil}
func(m *Memory)AppendAuditEvent(_ context.Context,org,id string,e domain.AuditEvent)error{m.mu.Lock();defer m.mu.Unlock();r,ok:=m.records[key(org,id)];if !ok{return ErrNotFound};r.audit=append(r.audit,e);return nil}
func(m *Memory)ListAuditEvents(_ context.Context,org,id string)([]domain.AuditEvent,error){m.mu.RLock();defer m.mu.RUnlock();r,ok:=m.records[key(org,id)];if !ok{return nil,ErrNotFound};out:=append([]domain.AuditEvent(nil),r.audit...);for i,j:=0,len(out)-1;i<j;i,j=i+1,j-1{out[i],out[j]=out[j],out[i]};return out,nil}
