package main
import("log";"os";"trustai/backend/internal/api";"trustai/backend/internal/service";"trustai/backend/internal/store")
func main(){addr:=os.Getenv("BACKEND_ADDR");if addr==""{addr=":8080"};log.Printf("TrustAI demo API listening on %s (in-memory data resets on restart)",addr);if err:=api.NewRouter(service.New(store.NewMemory())).Run(addr);err!=nil{log.Fatal(err)}}
