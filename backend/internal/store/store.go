package store
import("context";"errors";"trustai/backend/internal/domain")
var ErrNotFound=errors.New("not found")
type Store interface{CreateScope(context.Context,domain.Scope,[]domain.TaskProgress)error;GetScope(context.Context,string,string)(domain.Scope,error);DeleteScope(context.Context,string,string)error;ListTasks(context.Context,string,string)([]domain.TaskProgress,error);UpdateTask(context.Context,string,string,domain.TaskProgress)error;AppendAuditEvent(context.Context,string,string,domain.AuditEvent)error;ListAuditEvents(context.Context,string,string)([]domain.AuditEvent,error)}
