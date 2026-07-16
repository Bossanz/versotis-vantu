import type {ScopingFormData} from '../domain/scoping';
import type {GovernanceTaskDefinition,GovernanceTaskProgress,ReadinessResult} from '../domain/readiness';
const BASE=import.meta.env.VITE_API_URL??'http://localhost:8080/api/v1';
export type ScopeResponse={scope:ScopingFormData&{id:string};readiness:ReadinessResult};
export type TaskView=GovernanceTaskDefinition&GovernanceTaskProgress;
async function request<T>(path:string,init?:RequestInit):Promise<T>{const response=await fetch(`${BASE}${path}`,{...init,headers:{'Content-Type':'application/json',...(init?.headers??{})}});if(!response.ok){let message=`Request failed (${response.status})`;try{const value=await response.json() as {error?:{message?:string}};message=value.error?.message??message}catch{/* preserve generic message */}throw new Error(message)}if(response.status===204)return undefined as T;return response.json() as Promise<T>}
export const createScope=(data:ScopingFormData)=>request<ScopeResponse>('/scopes',{method:'POST',body:JSON.stringify(data)});
export const deleteScope=(id:string)=>request<void>(`/scopes/${id}`,{method:'DELETE'});
export const getScopeTasks=async(id:string)=>(await request<{tasks:TaskView[]}>(`/scopes/${id}/tasks`)).tasks;
export const getReadiness=(id:string)=>request<ReadinessResult>(`/scopes/${id}/readiness`);
export const updateScopeTask=(scopeId:string,taskId:string,status:string,notApplicableReason='')=>request<{task:TaskView;readiness:ReadinessResult}>(`/scopes/${scopeId}/tasks/${taskId}`,{method:'PUT',body:JSON.stringify({status,notApplicableReason})});
export const addScopeEvidence=(scopeId:string,taskId:string,label:string,note='')=>request<{task:TaskView;readiness:ReadinessResult}>(`/scopes/${scopeId}/tasks/${taskId}/evidence`,{method:'POST',body:JSON.stringify({label,note})});
export const removeScopeEvidence=(scopeId:string,taskId:string,evidenceId:string)=>request<{task:TaskView;readiness:ReadinessResult}>(`/scopes/${scopeId}/tasks/${taskId}/evidence/${evidenceId}`,{method:'DELETE'});
