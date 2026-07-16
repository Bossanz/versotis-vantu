package api

import (
 "bytes"
 "encoding/json"
 "net/http"
 "net/http/httptest"
 "testing"
 "trustai/backend/internal/service"
 "trustai/backend/internal/store"
)

func TestScopeWorkflow(t *testing.T){
 router:=NewRouter(service.New(store.NewMemory()))
 body:=map[string]any{"companyName":"Siam Models","companySize":"11-50","industry":"Technology","regions":[]string{"Thailand / Southeast Asia"},"systemName":"Credit Guide","purpose":"Supports credit application review decisions.","lifecycle":"Pilot","affectedUsers":[]string{"Business customers"},"roles":[]string{"Developer"},"frameworks":"Both","objective":"Internal governance"}
 raw,_:=json.Marshal(body);w:=httptest.NewRecorder();req:=httptest.NewRequest(http.MethodPost,"/api/v1/scopes",bytes.NewReader(raw));req.Header.Set("Content-Type","application/json");router.ServeHTTP(w,req)
 if w.Code!=http.StatusCreated{t.Fatalf("create: %d %s",w.Code,w.Body.String())}
 var created struct{Scope struct{ID string `json:"id"`} `json:"scope"`;Readiness struct{Label string `json:"label"`} `json:"readiness"`};_ = json.Unmarshal(w.Body.Bytes(),&created)
 if created.Scope.ID==""||created.Readiness.Label!="Blocked"{t.Fatalf("unexpected response: %s",w.Body.String())}
 w=httptest.NewRecorder();router.ServeHTTP(w,httptest.NewRequest(http.MethodGet,"/api/v1/scopes/"+created.Scope.ID+"/tasks",nil));if w.Code!=200{t.Fatalf("tasks: %d",w.Code)}
}

func TestHealthAndValidation(t *testing.T){router:=NewRouter(service.New(store.NewMemory()));w:=httptest.NewRecorder();router.ServeHTTP(w,httptest.NewRequest(http.MethodGet,"/health",nil));if w.Code!=200{t.Fatal(w.Code)};w=httptest.NewRecorder();req:=httptest.NewRequest(http.MethodPost,"/api/v1/scopes",bytes.NewBufferString(`{"companyName":"x"}`));req.Header.Set("Content-Type","application/json");router.ServeHTTP(w,req);if w.Code!=422{t.Fatalf("expected 422, got %d",w.Code)}}
