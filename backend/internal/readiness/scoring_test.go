package readiness

import (
 "testing"
 "trustai/backend/internal/domain"
)

func TestCalculateCapsUnverifiedCriticalTask(t *testing.T){
 defs:=[]domain.TaskDefinition{{ID:"critical",Priority:"critical",ISORefs:[]string{"A.5.2"},NISTRefs:[]string{"MAP 1.1"}},{ID:"high",Priority:"high",ISORefs:[]string{"9.1"}}}
 progress:=[]domain.TaskProgress{{TaskID:"critical",Status:"completed"},{TaskID:"high",Status:"verified",Evidence:[]domain.Evidence{{ID:"e",Label:"proof"}}}}
 result:=Calculate(defs,progress)
 if result.RawOverall!=70||result.Overall!=69||result.Label!="Blocked"{t.Fatalf("unexpected result: %+v",result)}
 if len(result.Blockers)!=1||result.Blockers[0].ID!="critical"{t.Fatalf("expected critical blocker")}
}

func TestCalculateCountsCrossMappedOnceOverall(t *testing.T){
 defs:=[]domain.TaskDefinition{{ID:"task",Priority:"critical",ISORefs:[]string{"A.5.2"},NISTRefs:[]string{"MAP 1.1"}}}
 progress:=[]domain.TaskProgress{{TaskID:"task",Status:"verified",Evidence:[]domain.Evidence{{ID:"e",Label:"proof"}}}}
 result:=Calculate(defs,progress)
 if result.OverallPoints.Possible!=3||result.ISO==nil||result.NIST==nil||result.ISO.Points.Possible!=3||result.NIST.Points.Possible!=3{t.Fatalf("cross mapping counted incorrectly: %+v",result)}
}
